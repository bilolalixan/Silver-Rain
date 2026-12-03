"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { LangCode } from "./i18n";
import { detectLocaleFromPath } from "./locale";

interface LangCtx {
  lang: LangCode;
  setLang: (l: LangCode) => void;
}

const Ctx = createContext<LangCtx>({ lang: "ru", setLang: () => {} });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const urlLocale = detectLocaleFromPath(pathname);
  const [lang, setLangState] = useState<LangCode>(urlLocale);

  useEffect(() => {
    // /uz and /en are URL-authoritative — the language must match the page
    // that was actually server-rendered. Only the unprefixed (ru) URL falls
    // back to a remembered preference among the other display-only languages.
    if (urlLocale !== "ru") {
      setLangState(urlLocale);
      return;
    }
    const saved = localStorage.getItem("sr-lang") as LangCode | null;
    setLangState(saved || "ru");
  }, [urlLocale]);

  function setLang(l: LangCode) {
    setLangState(l);
    localStorage.setItem("sr-lang", l);
  }

  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx);
}
