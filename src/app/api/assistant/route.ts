import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { getAssistantSystemPrompt } from "@/lib/assistantPrompt";

// AI assistant chat for site visitors. The browser sends the conversation so
// far; the reply streams back as plain text. ANTHROPIC_API_KEY lives only in
// the Vercel environment.

export const maxDuration = 60;

const MODEL = process.env.ASSISTANT_MODEL || "claude-opus-5-6";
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

function clean(raw: unknown): Anthropic.Beta.BetaMessageParam[] | null {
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
  if (!process.env.ANTHROPIC_API_KEY) {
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
  const client = new Anthropic();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      try {
        const s = client.beta.messages.stream({
          model: MODEL,
          max_tokens: 2048,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          output_config: { effort: "low" },
          // The catalogue prompt is the same for everyone: cache it.
          system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
          messages: [
            ...messages.slice(0, -1),
            { role: "user", content: `[Site language: ${lang}]\n\n${messages[messages.length - 1].content}` },
          ],
        });
        for await (const ev of s) {
          if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
            sent = true;
            controller.enqueue(encoder.encode(ev.delta.text));
          }
        }
        const final = await s.finalMessage();
        // The browser swaps this marker for a "call us / write on Telegram" note.
        if (!sent || final.stop_reason === "refusal") controller.enqueue(encoder.encode("\u0000fallback"));
      } catch (err) {
        console.error("Assistant failed:", err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err);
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
