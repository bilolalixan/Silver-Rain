import { GoogleGenAI, ThinkingLevel, type Content } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { getAssistantSystemPrompt } from "@/lib/assistantPrompt";

// AI assistant chat for site visitors, answered by Google Gemini. The browser
// sends the conversation so far; the reply streams back as plain text.
// GEMINI_API_KEY lives only in the Vercel environment.

export const maxDuration = 60;

// "gemini-flash-latest" follows Google's newest Flash model; pin another with ASSISTANT_MODEL.
const MODEL = process.env.ASSISTANT_MODEL || "gemini-flash-latest";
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
    ...(process.env.GEMINI_API_BASE ? { httpOptions: { baseUrl: process.env.GEMINI_API_BASE } } : {}),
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
        const res = await ai.models.generateContentStream({
          model: MODEL,
          contents,
          config: {
            systemInstruction: system,
            maxOutputTokens: 2048,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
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
