"use client";

import { useEffect, useRef, useState } from "react";
import { X, Send, MessageSquareText } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { cn } from "@/lib/utils";

/** "Оставить отзыв": an icon in the header that opens the review form under it. */
export default function FeedbackButton({ className }: { className?: string }) {
  const { lang } = useLang();
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Close on a click outside or Escape.
  useEffect(() => {
    if (!feedbackOpen) return;
    const onDown = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setFeedbackOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setFeedbackOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [feedbackOpen]);

  const canSend = name.trim() && phone.trim() && !sending;

  async function handleSend() {
    if (!canSend) return;
    setSending(true);
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim(), message: text.trim() }),
      });
      setSent(true);
      setTimeout(() => {
        setSent(false);
        setName("");
        setPhone("");
        setText("");
        setFeedbackOpen(false);
      }, 2200);
    } finally {
      setSending(false);
    }
  }

  return (
    <div ref={box} className="relative">
      <button
        onClick={() => setFeedbackOpen((v) => !v)}
        aria-label={tr(TX.wdgFeedbackTitle, lang)}
        title={tr(TX.wdgFeedbackTitle, lang)}
        aria-expanded={feedbackOpen}
        className={cn("flex items-center justify-center w-9 h-9 rounded-full transition-all", className)}
      >
        <MessageSquareText size={16} />
      </button>

      {/* Feedback popup */}
      {feedbackOpen && (
        <div role="dialog" className="absolute right-0 top-[calc(100%+10px)] z-[60] w-[310px] max-w-[calc(100vw-32px)] bg-sr-bg rounded-[8px] shadow-[0_8px_40px_rgba(0,0,0,0.12)] border border-sr-border overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-5 pt-5 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-sr-primary/8 flex items-center justify-center shrink-0">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-sr-primary">
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
                </svg>
              </div>
              <p className="text-[14px] font-semibold text-sr-text">{tr(TX.wdgFeedbackTitle, lang)}</p>
            </div>
            <button onClick={() => setFeedbackOpen(false)} aria-label="Close" className="text-sr-text/40 hover:text-sr-text transition-colors p-1 -m-1">
              <X size={15} />
            </button>
          </div>
          <div className="h-px bg-sr-border mx-5" />
          {sent ? (
            <div className="px-5 py-8 text-center">
              <div className="w-11 h-11 rounded-full bg-sr-primary/8 flex items-center justify-center mx-auto mb-3">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-sr-primary">
                  <path d="M20 6L9 17l-5-5"/>
                </svg>
              </div>
              <p className="text-[13.5px] font-semibold text-sr-text">{tr(TX.wdgThankYou, lang)}</p>
              <p className="text-[12px] text-sr-text/60 mt-1 leading-[1.5]">{tr(TX.wdgThankYouDesc, lang)}</p>
            </div>
          ) : (
            <div className="px-5 py-4">
              <p className="text-[12.5px] text-sr-text/60 mb-3 leading-[1.65]">
                {tr(TX.wdgFeedbackHint, lang)}
              </p>
              <div className="space-y-2.5">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={tr(TX.wdgNamePlaceholder, lang)}
                  className="w-full rounded-[8px] border border-sr-border bg-transparent px-3.5 py-2.5 text-[13px] text-sr-text placeholder:text-sr-text/35 outline-none focus:border-sr-text/25 transition-colors"
                />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={tr(TX.wdgPhonePlaceholder, lang)}
                  type="tel"
                  className="w-full rounded-[8px] border border-sr-border bg-transparent px-3.5 py-2.5 text-[13px] text-sr-text placeholder:text-sr-text/35 outline-none focus:border-sr-text/25 transition-colors"
                />
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={tr(TX.wdgPlaceholder, lang)}
                  rows={3}
                  className="w-full rounded-[8px] border border-sr-border bg-transparent px-3.5 py-3 text-[13px] text-sr-text placeholder:text-sr-text/35 outline-none focus:border-sr-text/25 resize-none transition-colors"
                />
              </div>
              <button
                onClick={handleSend}
                disabled={!canSend}
                className="mt-3 w-full h-10 bg-sr-primary text-white text-[13px] font-medium rounded-[8px] hover:bg-[#333333] disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                <Send size={12} /> {sending ? tr(TX.sending, lang) : tr(TX.send, lang)}
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
