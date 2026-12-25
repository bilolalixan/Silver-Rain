"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Sun, Moon } from "lucide-react";
import { useTheme } from "@/lib/ThemeContext";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import FeedbackButton from "@/components/FeedbackButton";
import { useLang } from "@/lib/LanguageContext";
import { T, t } from "@/lib/i18n";
import CartButton from "@/components/store/CartButton";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();
  const { lang } = useLang();
  const { theme, toggle } = useTheme();
  const router = useRouter();
  // On the home page the header floats over the full-bleed hero until the user scrolls.
  const isHome = pathname === "/" || pathname === "/uz" || pathname === "/en";
  const overlay = isHome && !scrolled;

  const NAV_LINKS = [
    { href: "/",         label: t(T.nav.home,     lang) },
    { href: "/services", label: t(T.nav.services,  lang) },
    { href: "/packages", label: t(T.nav.packages,  lang) },
    { href: "/store",    label: t(T.nav.store,     lang) },
    { href: "/blog",     label: t(T.nav.blog,      lang) },
    { href: "/faq",      label: t(T.nav.faq,       lang) },
    { href: "/about",    label: t(T.nav.about,     lang) },
    { href: "/contact",  label: t(T.nav.contact,   lang) },
  ];

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      setHidden(y > 80 && y > lastY);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        overlay ? "bg-transparent text-white" : "bg-sr-bg",
        scrolled && "border-b border-sr-border",
        hidden && "-translate-y-full"
      )}
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 h-[68px] flex items-center">

        {/* LEFT — Logo */}
        <Link href="/" className="shrink-0">
          <img
            src={theme === "dark" || overlay ? "/logo-white.svg" : "/logo-dark.svg"}
            alt="Silver Rain"
            style={{ height: "38px", width: "auto", maxWidth: "none" }}
          />
        </Link>

        {/* CENTER — Desktop Nav */}
        <nav className="hidden lg:flex items-center xl:gap-1 absolute left-1/2 -translate-x-1/2">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || (link.href === "/store" && pathname.startsWith("/store"));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-2.5 xl:px-4 py-2 text-[13.5px] rounded-[8px] transition-all duration-200 tracking-wide whitespace-nowrap",
                  // The logo already links home; drop "Home" where seven links would crowd the bar.
                  (link.href === "/" || link.href === "/faq" || link.href === "/blog") && "hidden xl:inline-block",
                  overlay
                    ? active ? "text-white font-medium" : "text-white/70 hover:text-white"
                    : active
                      ? "text-sr-text font-medium"
                      : "text-sr-text/50 hover:text-sr-text"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* RIGHT — Language + Theme + CTA */}
        <div className="hidden lg:flex items-center gap-2 ml-auto">
          <button
            onClick={toggle}
            aria-label="Toggle theme"
            className={cn("flex items-center justify-center w-9 h-9 rounded-full transition-all", overlay ? "text-white/70 hover:text-white" : "text-sr-text/50 hover:text-sr-text")}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <span className={cn("contents", overlay && "[&>div>button]:text-white!")}><LanguageSwitcher /></span>
          <CartButton overlay={overlay} />
          <FeedbackButton className={overlay ? "text-white/70 hover:text-white" : "text-sr-text/50 hover:text-sr-text"} />
          <Link
            href="/booking"
            className={cn("inline-flex items-center gap-2 text-[13px] font-medium px-5 h-9 rounded-[8px] transition-colors", overlay ? "bg-white text-[#111111] hover:bg-white/90" : "bg-sr-primary text-white hover:bg-[#333333]")}
          >
            {t(T.cta.book, lang)}
          </Link>
        </div>

        {/* RIGHT — Mobile */}
        <div className="lg:hidden ml-auto flex items-center gap-1">
          <button
            onClick={toggle}
            aria-label="Toggle theme"
            className={cn("flex items-center justify-center w-9 h-9 rounded-full transition-all", overlay ? "text-white/70 hover:text-white" : "text-sr-text/50 hover:text-sr-text")}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <span className={cn("contents", overlay && "[&>div>button]:text-white!")}><LanguageSwitcher /></span>
          <CartButton overlay={overlay} />
          <FeedbackButton className={overlay ? "text-white/70 hover:text-white" : "text-sr-text/50 hover:text-sr-text"} />
          <Sheet>
            <SheetTrigger
              className={cn("flex items-center justify-center w-9 h-9 rounded-full transition-colors", overlay ? "text-white/80 hover:text-white" : "text-sr-text/60 hover:text-sr-text")}
              aria-label="Меню"
            >
              <Menu size={19} />
            </SheetTrigger>
            <SheetContent side="right" className="bg-sr-bg border-l-0 w-[320px] p-0 flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between px-7 pt-7 pb-6">
                <img src={theme === "dark" ? "/logo-white.svg" : "/logo-dark.svg"} alt="Silver Rain" style={{ height: "30px", width: "auto" }} />
              </div>

              {/* Nav links */}
              <nav className="flex flex-col flex-1 px-7 gap-0">
                {NAV_LINKS.map((link, i) => {
                  const active = pathname === link.href;
                  return (
                    <SheetClose
                      key={link.href}
                      onClick={() => router.push(link.href)}
                      style={{ animationDelay: `${i * 55}ms` }}
                      className={cn(
                        "group flex items-center justify-between py-4 border-b border-sr-border/60 transition-all duration-200 animate-[slideInUp_0.3s_ease_both] w-full text-left",
                        active ? "opacity-100" : "opacity-40 hover:opacity-100"
                      )}
                    >
                      <span className={cn(
                        "text-[22px] tracking-[-0.02em] transition-all duration-200",
                        active ? "font-semibold text-sr-text" : "font-medium text-sr-text"
                      )}>
                        {link.label}
                      </span>
                      <span className="text-[11px] text-sr-text/30 tabular-nums font-medium">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </SheetClose>
                  );
                })}
              </nav>

              {/* Bottom CTA */}
              <div className="px-7 py-7">
                <SheetClose
                  onClick={() => router.push("/booking")}
                  className="flex items-center justify-center w-full h-12 bg-sr-primary text-white text-[14px] font-medium rounded-[8px] hover:bg-[#333333] transition-colors"
                >
                  {t(T.cta.bookOnline, lang)}
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>

      </div>
    </header>
  );
}
