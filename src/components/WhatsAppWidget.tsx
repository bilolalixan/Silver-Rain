"use client";

import { useState } from "react";
import { X, Send } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";

const TG_USERNAME = "silverrainuz";
const TG_MESSAGE = encodeURIComponent("Здравствуйте! Хочу записаться на процедуру в Silver Rain Health Center.");

export default function FloatingWidget() {
  const { lang } = useLang();
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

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
    <div className="sr-float-widget fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 transition-[bottom] duration-300">

      {/* Feedback popup */}
      {feedbackOpen && (
        <div className="w-[310px] bg-sr-bg rounded-[8px] shadow-[0_8px_40px_rgba(0,0,0,0.12)] border border-sr-border overflow-hidden">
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

      {/* Feedback button */}
      <button
        onClick={() => setFeedbackOpen((v) => !v)}
        aria-label={tr(TX.wdgFeedbackTitle, lang)}
        className="group flex items-center gap-2.5 bg-[#111111] text-white pl-4 pr-5 h-11 rounded-[8px] shadow-[0_4px_24px_rgba(0,0,0,0.22)] hover:bg-[#2A2A2A] hover:shadow-[0_6px_32px_rgba(0,0,0,0.30)] hover:-translate-y-0.5 transition-all duration-300"
      >
        <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center shrink-0">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
        </span>
        <span className="text-[13px] font-medium tracking-[0.01em] whitespace-nowrap">{tr(TX.wdgFeedbackTitle, lang)}</span>
      </button>

      {/* Telegram button */}
      <a
        href={`https://t.me/${TG_USERNAME}?text=${TG_MESSAGE}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Telegram"
        className="group relative w-14 h-14 bg-[#229ED9] rounded-full flex items-center justify-center shadow-[0_4px_20px_rgba(34,158,217,0.4)] hover:scale-105 hover:shadow-[0_6px_28px_rgba(34,158,217,0.5)] transition-all duration-300"
      >
        {/* Tooltip */}
        <span className="absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2 bg-[#0A0A0A] text-white text-[12px] px-3 py-1.5 rounded-[8px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          {tr(TX.wdgTelegram, lang)}
        </span>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="white">
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
        </svg>
      </a>

    </div>
  );
}
