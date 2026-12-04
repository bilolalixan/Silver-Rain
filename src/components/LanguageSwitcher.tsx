"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Globe } from "lucide-react";
import { LANGUAGES, type LangCode } from "@/lib/i18n";
import { useLang } from "@/lib/LanguageContext";
import { URL_LOCALES, localizePath, type UrlLocale } from "@/lib/locale";

function isUrlLocale(code: LangCode): code is UrlLocale {
  return code === "ru" || (URL_LOCALES as readonly string[]).includes(code);
}

export default function LanguageSwitcher() {
  const { lang, setLang } = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  function selectLanguage(code: LangCode) {
    // Always update the visible language immediately. If we only relied on
    // router.push() below to trigger the pathname-driven effect in
    // LanguageContext, selecting "ru" while already on a bare (ru) path —
    // e.g. after switching to a client-only language like "kz" — would
    // navigate to the same URL, never re-firing that effect, leaving the
    // page stuck on the old language.
    setLang(code);
    // ru/uz/en are also real, server-rendered URLs — keep the URL in sync.
    if (isUrlLocale(code)) {
      router.push(localizePath(pathname, code));
    }
    setOpen(false);
  }

  const current = LANGUAGES.find((l) => l.code === lang)!;

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 h-9 px-3 rounded-[8px] text-sr-text hover:text-sr-text hover:bg-sr-primary/5 transition-all duration-200"
        aria-label="Выбрать язык"
      >
        <Globe size={15} />
        <span className="text-[13px] font-medium hidden sm:block">{current.code.charAt(0).toUpperCase() + current.code.slice(1)}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+8px)] w-[210px] bg-sr-bg rounded-[8px] shadow-[0_8px_24px_rgba(0,0,0,0.10)] border border-sr-border overflow-hidden z-50 py-1.5">
          {LANGUAGES.map((l) => {
            const active = l.code === lang;
            return (
              <button
                key={l.code}
                onClick={() => selectLanguage(l.code)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                  active
                    ? "bg-sr-border/50 text-sr-text"
                    : "text-sr-text/70 hover:bg-sr-border/40 hover:text-sr-text"
                }`}
              >
                <span className="text-[18px] leading-none">{l.flag}</span>
                <span className="text-[13.5px] font-medium flex-1">{l.label}</span>
                {active && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-sr-text/50 shrink-0"><path d="M20 6L9 17l-5-5"/></svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
