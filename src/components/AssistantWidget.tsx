"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { X, Send, Sparkles, RotateCcw } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { localizePath } from "@/lib/locale";
import { cn } from "@/lib/utils";

const TG_USERNAME = "silverrainuz";
const TG_MESSAGE = encodeURIComponent("Здравствуйте! Хочу записаться на процедуру в Silver Rain Health Center.");
const STORE = "sr-ai-chat";
const SEEN = "sr-ai-greeting-closed";
const FALLBACK = "\u0000fallback";

type Msg = { role: "user" | "assistant"; content: string };

const read = <T,>(k: string, d: T): T => {
  try { const v = sessionStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; }
};
const write = (k: string, v: unknown) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

/** Bold, internal links and "- " lists; everything else stays plain text. */
function Rich({ text, lang }: { text: string; lang: string }) {
  const inline = (line: string, key: string): ReactNode[] => {
    const out: ReactNode[] = [];
    const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\((\/[^)\s]*)\)/g;
    let last = 0, m: RegExpExecArray | null, i = 0;
    while ((m = re.exec(line))) {
      if (m.index > last) out.push(line.slice(last, m.index));
      if (m[1]) out.push(<strong key={`${key}b${i++}`} className="font-semibold">{m[1]}</strong>);
      else {
        const href = lang === "uz" || lang === "en" ? localizePath(m[3], lang) : m[3];
        out.push(<a key={`${key}a${i++}`} href={href} className="underline underline-offset-2 font-medium">{m[2]}</a>);
      }
      last = m.index + m[0].length;
    }
    if (last < line.length) out.push(line.slice(last));
    return out;
  };
  const lines = text.split("\n");
  return (
    <>
      {lines.map((l, i) => {
        const item = /^\s*[-•]\s+/.test(l);
        const body = inline(l.replace(/^\s*[-•]\s+/, ""), String(i));
        if (item) return <span key={i} className="flex gap-2 pl-0.5"><span aria-hidden>·</span><span>{body}</span></span>;
        return <Fragment key={i}>{body}{i < lines.length - 1 && <br />}</Fragment>;
      })}
    </>
  );
}

export default function AssistantWidget() {
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  const [greet, setGreet] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  // Restore this tab's conversation; greet the visitor a moment after the page opens.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore after mount */
    setMsgs(read<Msg[]>(STORE, []));
    /* eslint-enable react-hooks/set-state-in-effect */
    if (read(SEEN, false)) return;
    const t = setTimeout(() => setGreet(true), 1800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }); }, [msgs, open]);
  useEffect(() => { if (open) field.current?.focus(); }, [open]);

  const show = () => { setOpen(true); setGreet(false); write(SEEN, true); };
  const closeGreet = () => { setGreet(false); write(SEEN, true); };
  const reset = () => { setMsgs([]); write(STORE, []); };

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: q.slice(0, 1500) }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    let answer = "";
    const put = (s: string) => setMsgs([...history, { role: "assistant", content: s }]);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, lang }),
      });
      if (!res.ok || !res.body) {
        answer = tr(res.status === 429 ? TX.aiLimit : TX.aiError, lang);
      } else {
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          answer += dec.decode(value, { stream: true });
          put(answer.replace(FALLBACK, ""));
        }
        if (answer.includes(FALLBACK)) {
          const head = answer.replace(FALLBACK, "").trim();
          answer = head ? `${head}\n\n${tr(TX.aiError, lang)}` : tr(TX.aiError, lang);
        }
      }
    } catch {
      answer = answer || tr(TX.aiError, lang);
    }
    const done: Msg[] = [...history, { role: "assistant", content: answer.trim() || tr(TX.aiError, lang) }];
    setMsgs(done);
    write(STORE, done.slice(-20));
    setBusy(false);
  }

  const suggestions = [TX.aiSuggest1, TX.aiSuggest2, TX.aiSuggest3].map((s) => tr(s, lang));

  return (
    <>
      {/* Chat panel */}
      {open && (
        <div
          role="dialog"
          aria-label={tr(TX.aiTitle, lang)}
          className="fixed z-[70] inset-x-3 bottom-3 top-16 sm:inset-auto sm:right-6 sm:bottom-6 sm:w-[390px] sm:h-[600px] sm:max-h-[calc(100dvh-48px)] flex flex-col bg-sr-bg rounded-[8px] border border-sr-border shadow-[0_12px_48px_rgba(0,0,0,0.18)] overflow-hidden"
        >
          <div className="flex items-center gap-3 px-4 h-14 border-b border-sr-border shrink-0">
            <span className="w-8 h-8 rounded-full bg-sr-primary text-white flex items-center justify-center shrink-0">
              <Sparkles size={15} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-sr-text leading-tight">{tr(TX.aiTitle, lang)}</p>
              <p className="text-[11.5px] text-sr-text/50 leading-tight">Silver Rain Health Center</p>
            </div>
            {msgs.length > 0 && (
              <button onClick={reset} disabled={busy} aria-label={tr(TX.aiClear, lang)} title={tr(TX.aiClear, lang)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-sr-text/45 hover:text-sr-text disabled:opacity-30 transition-colors">
                <RotateCcw size={15} />
              </button>
            )}
            <button onClick={() => setOpen(false)} aria-label="Close"
              className="w-8 h-8 rounded-full flex items-center justify-center text-sr-text/45 hover:text-sr-text transition-colors">
              <X size={17} />
            </button>
          </div>

          <div ref={list} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 text-[13.5px] leading-[1.6]">
            <div className="max-w-[88%] rounded-[8px] bg-sr-text/[0.05] text-sr-text px-3.5 py-2.5">{tr(TX.aiIntro, lang)}</div>
            {msgs.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => send(s)}
                    className="text-[12.5px] px-3 h-8 rounded-[8px] border border-sr-border text-sr-text/80 hover:border-sr-text/30 hover:text-sr-text transition-colors">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={cn("flex", m.role === "user" && "justify-end")}>
                <div className={cn(
                  "max-w-[88%] rounded-[8px] px-3.5 py-2.5 break-words",
                  m.role === "user" ? "bg-sr-primary text-white whitespace-pre-wrap" : "bg-sr-text/[0.05] text-sr-text",
                )}>
                  {m.role === "user" ? m.content : m.content
                    ? <Rich text={m.content} lang={lang} />
                    : <span className="inline-flex gap-1 py-1" aria-label="…">
                        {[0, 1, 2].map((d) => <span key={d} className="w-1.5 h-1.5 rounded-full bg-sr-text/40 animate-pulse" style={{ animationDelay: `${d * 160}ms` }} />)}
                      </span>}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-sr-border px-3 pt-3 pb-2 shrink-0">
            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-end gap-2">
              <textarea
                ref={field}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                placeholder={tr(TX.aiPlaceholder, lang)}
                rows={1}
                maxLength={1500}
                className="flex-1 resize-none max-h-28 rounded-[8px] border border-sr-border bg-transparent px-3.5 py-2.5 text-[13.5px] text-sr-text placeholder:text-sr-text/35 outline-none focus:border-sr-text/25 transition-colors"
              />
              <button type="submit" disabled={!input.trim() || busy} aria-label="Send"
                className="w-10 h-10 shrink-0 rounded-full bg-sr-primary text-white flex items-center justify-center hover:bg-[#333333] disabled:opacity-30 transition-colors">
                <Send size={15} />
              </button>
            </form>
            <p className="text-[10.5px] text-sr-text/40 mt-1.5 px-1 leading-[1.4]">{tr(TX.aiDisclaimer, lang)}</p>
          </div>
        </div>
      )}

      {/* Floating buttons */}
      <div className={cn("sr-float-widget fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 transition-[bottom] duration-300", open && "max-sm:hidden")}>
        <div className="relative">
          {greet && !open && (
            <div className="absolute right-[calc(100%+12px)] bottom-1 w-max max-w-[230px] animate-[slideInUp_0.35s_ease_both]">
              <button onClick={show}
                className="block text-left bg-sr-bg border border-sr-border rounded-[8px] shadow-[0_8px_32px_rgba(0,0,0,0.14)] pl-4 pr-8 py-3 text-[13.5px] font-medium text-sr-text hover:border-sr-text/25 transition-colors">
                {tr(TX.aiGreeting, lang)}
              </button>
              <button onClick={closeGreet} aria-label="Close"
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full flex items-center justify-center text-sr-text/40 hover:text-sr-text transition-colors">
                <X size={13} />
              </button>
            </div>
          )}
          <button
            onClick={() => (open ? setOpen(false) : show())}
            aria-label={tr(TX.aiTitle, lang)}
            title={tr(TX.aiTitle, lang)}
            className="w-14 h-14 rounded-full bg-[#111111] text-white flex items-center justify-center shadow-[0_4px_24px_rgba(0,0,0,0.28)] hover:bg-[#2A2A2A] hover:scale-105 transition-all duration-300"
          >
            {open ? <X size={22} /> : <Sparkles size={22} />}
          </button>
        </div>

        <a
          href={`https://t.me/${TG_USERNAME}?text=${TG_MESSAGE}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Telegram"
          className="group relative w-14 h-14 bg-[#229ED9] rounded-full flex items-center justify-center shadow-[0_4px_20px_rgba(34,158,217,0.4)] hover:scale-105 hover:shadow-[0_6px_28px_rgba(34,158,217,0.5)] transition-all duration-300"
        >
          <span className="absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2 bg-[#0A0A0A] text-white text-[12px] px-3 py-1.5 rounded-[8px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            {tr(TX.wdgTelegram, lang)}
          </span>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="white">
            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
          </svg>
        </a>
      </div>
    </>
  );
}
