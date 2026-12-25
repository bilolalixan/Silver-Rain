import { ApiError, GoogleGenAI, ThinkingLevel, type Content } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { getAssistantSystemPrompt } from "@/lib/assistantPrompt";

// AI assistant chat for site visitors, answered by Google Gemini. The browser
// sends the conversation so far; the reply streams back as plain text.
// GEMINI_API_KEY lives only in the Vercel environment.

export const maxDuration = 60;

// Pin a model with ASSISTANT_MODEL. Otherwise the newest Flash model this key
// can use is looked up once per server instance and reused.
const PINNED_MODEL = process.env.ASSISTANT_MODEL || "";
const DEFAULT_MODEL = "gemini-flash-latest";
let discovered: string | null = null;
let discoveredUntil = 0; // a model picked because the first one was busy is kept for 10 minutes

/** Version numbers inside a model name, for sorting: "gemini-3.5-flash" -> [3, 5]. */
const versionOf = (name: string) => (name.match(/\d+(?:\.\d+)*/)?.[0] ?? "0").split(".").map(Number);
const newer = (a: number[], b: number[]) => {
  for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return false;
};

/** Stable Flash and Flash-Lite models this key can use, newest first (Flash before Lite). */
let flashModels: string[] | null = null;
async function listFlashModels(ai: GoogleGenAI): Promise<string[]> {
  if (flashModels) return flashModels;
  const found: { name: string; v: number[]; lite: boolean }[] = [];
  for await (const m of await ai.models.list()) {
    const name = (m.name ?? "").replace(/^models\//, "");
    const match = name.match(/^gemini-[\d.]+-flash(-lite)?$/); // no preview, image, tts
    if (!match) continue;
    if (m.supportedActions && !m.supportedActions.includes("generateContent")) continue;
    found.push({ name, v: versionOf(name), lite: !!match[1] });
  }
  found.sort((x, y) => (x.lite !== y.lite ? (x.lite ? 1 : -1) : newer(x.v, y.v) ? -1 : newer(y.v, x.v) ? 1 : 0));
  flashModels = found.map((f) => f.name);
  return flashModels;
}

/** Errors worth trying another model for: not found, overloaded, rate limited, server error. */
const retryable = (err: unknown) => err instanceof ApiError && [404, 429, 500, 503].includes(err.status);
const MAX_ATTEMPTS = 4;

const MAX_TURNS = 20;        // messages kept from the conversation
const MAX_CHARS = 1500;      // per visitor message
const LIMIT = 30;            // messages per visitor per window
const WINDOW_MS = 60 * 60 * 1000;

const LANG_NAMES: Record<string, string> = {
  ru: "Russian", en: "English", uz: "Uzbek (Latin script)", kz: "Kazakh", ky: "Kyrgyz", tr: "Turkish",
  az: "Azerbaijani", uk: "Ukrainian", zh: "Chinese", es: "Spanish", tg: "Tajik",
};

// Best effort: each serverless instance keeps its own counts.
const hits = new Map<string, { n: number; reset: number }>();
function allowed(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || h.reset < now) {
    hits.set(ip, { n: 1, reset: now + WINDOW_MS });
    if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
    return true;
  }
  h.n += 1;
  return h.n <= LIMIT;
}

type InMsg = { role?: unknown; content?: unknown };

type Msg = { role: "user" | "assistant"; content: string };

function clean(raw: unknown): Msg[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const msgs = (raw as InMsg[])
    .slice(-MAX_TURNS)
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role as "user" | "assistant", content: (m.content as string).trim().slice(0, MAX_CHARS) }));
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return null;
  return msgs;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (!allowed(ip)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  let body: { messages?: unknown; lang?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const messages = clean(body.messages);
  if (!messages) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const lang = LANG_NAMES[String(body.lang)] ?? "Russian";

  const system = await getAssistantSystemPrompt();
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      apiVersion: "v1beta",
      ...(process.env.GEMINI_API_BASE ? { baseUrl: process.env.GEMINI_API_BASE } : {}),
    },
  });
  const last = messages[messages.length - 1];
  const contents: Content[] = [
    ...messages.slice(0, -1).map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    { role: "user", parts: [{ text: `[Site language: ${lang}]\n\n${last.content}` }] },
  ];
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      try {
        const ask = (model: string) => ai.models.generateContentStream({
          model,
          contents,
          config: {
            systemInstruction: system,
            maxOutputTokens: 2048,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
        // Try the preferred model, then other Flash models when it is missing or busy.
        if (discovered && Date.now() > discoveredUntil) discovered = null;
        const first = PINNED_MODEL || discovered || DEFAULT_MODEL;
        let res;
        let lastErr: unknown;
        const tried = new Set<string>();
        let queue = [first];
        for (let attempt = 0; attempt < MAX_ATTEMPTS && !res; attempt++) {
          const model = queue.shift();
          if (!model) break;
          tried.add(model);
          try {
            res = await ask(model);
            if (model !== first && !PINNED_MODEL) {
              discovered = model;
              discoveredUntil = Date.now() + 10 * 60 * 1000;
            }
          } catch (err) {
            lastErr = err;
            if (!retryable(err)) throw err;
            console.warn(`Assistant: ${model} failed (${(err as ApiError).status}), trying another model`);
            if (!queue.length) {
              try {
                queue = (await listFlashModels(ai)).filter((m) => !tried.has(m));
              } catch {
                queue = [];
              }
            }
          }
        }
        if (!res) throw lastErr;
        for await (const chunk of res) {
          const text = chunk.text;
          if (text) {
            sent = true;
            controller.enqueue(encoder.encode(text));
          }
        }
        // The browser swaps this marker for a "call us / write on Telegram" note.
        if (!sent) controller.enqueue(encoder.encode("\u0000fallback"));
      } catch (err) {
        console.error("Assistant failed:", err instanceof Error ? err.message : err);
        controller.enqueue(encoder.encode("\u0000fallback"));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
