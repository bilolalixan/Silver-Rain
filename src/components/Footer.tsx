"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Mail, MapPin, Clock, ArrowRight, Award } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { SERVICES, BRANCHES } from "@/lib/data";

const SEO_LINKS = [
  { key: "footerSeoSpaTashkent", href: "/services" },
  { key: "footerSeoMassageTashkent", href: "/services" },
  { key: "footerSeoSpaYunusabad", href: "/contact" },
  { key: "footerSeoBaliMassage", href: "/services/bali-massage" },
  { key: "footerSeoPackages", href: "/packages" },
  { key: "footerSeoBooking", href: "/booking" },
  { key: "footerSeoGiftCertificate", href: "/#gift-certificate" },
] as const;

export default function Footer() {
  const { lang } = useLang();
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/uz" || pathname === "/en") return <HomeFooter />;

  return (
    <footer className="bg-sr-bg">

      {/* ── CTA CARD ─────────────────────────────────────────── */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-12">
        <div className="bg-sr-primary rounded-[2rem] px-10 md:px-16 py-14 md:py-16 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-lg">
            <p className="text-[11px] tracking-[0.06em] text-white/40 mb-4">Silver Rain Health Center</p>
            <h2 className="text-[36px] md:text-[48px] font-semibold text-white leading-[1.08] tracking-[-0.02em]">
              {tr(TX.footerCtaTitle, lang)}
            </h2>
            <p className="text-[14px] text-white/45 mt-4 leading-[1.7] max-w-sm">
              {tr(TX.footerCtaSub, lang)}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <Link
              href="/booking"
              className="inline-flex items-center gap-2.5 bg-sr-surface text-sr-text font-medium text-[14px] px-7 h-12 rounded-full hover:bg-sr-bg transition-colors whitespace-nowrap"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-60">
                <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
              </svg>
              {tr(TX.bookOnline, lang)}
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-white/60 text-[14px] border border-white/20 px-7 h-12 rounded-full hover:bg-white/10 hover:text-white transition-all whitespace-nowrap"
            >
              {tr(TX.footerOurSvc, lang)} <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>

      {/* ── LINKS + CONTACTS ──────────────────────────────────── */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr_1.3fr] gap-10 lg:gap-12 pb-10 border-b border-sr-border">

          {/* Brand */}
          <div>
            <div className="mb-5">
              <span className="text-[18px] font-bold text-sr-text block leading-tight tracking-tight">Silver Rain</span>
              <span className="text-[10px] tracking-[0.12em] text-sr-text mt-0.5 block">Health Center</span>
            </div>
            <p className="text-[13px] text-sr-text leading-[1.8] mb-7 max-w-[230px]">
              {tr(TX.footerTagline, lang)}
            </p>
            <div className="flex flex-wrap gap-3 mb-7">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-sr-text border border-sr-primary rounded-full px-3 py-1">
                <Award size={11} />
                {tr(TX.footerLicensed, lang)}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-sr-text border border-sr-primary rounded-full px-3 py-1">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                {tr(TX.footerSince, lang)}
              </span>
            </div>
            {/* Social icons */}
            <div className="flex gap-2">
              {[
                {
                  href: "https://instagram.com/silverrain_uz",
                  label: "Instagram",
                  icon: (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="2" y="2" width="20" height="20" rx="5"/>
                      <circle cx="12" cy="12" r="4"/>
                      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
                    </svg>
                  ),
                },
                {
                  href: "https://t.me/SilverRainuz",
                  label: "Telegram",
                  icon: (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                    </svg>
                  ),
                },
                {
                  href: "https://wa.me/998555180077",
                  label: "WhatsApp",
                  icon: (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                    </svg>
                  ),
                },
              ].map((s) => (
                <a
                  key={s.href}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-9 h-9 rounded-full border border-sr-border bg-transparent flex items-center justify-center text-sr-text/40 hover:text-sr-text hover:border-sr-text/25 transition-all"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.1em] text-sr-text mb-5">{tr(TX.footerColSvc, lang)}</h3>
            <ul className="space-y-3">
              {SERVICES.slice(0, 6).map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="text-[13px] text-sr-text hover:text-sr-text transition-colors">
                    {tr(s.title, lang)}
                  </Link>
                </li>
              ))}
              {SEO_LINKS.map((l) => (
                <li key={l.key}>
                  <Link href={l.href} className="text-[13px] text-sr-text/60 hover:text-sr-primary transition-colors">
                    {tr(TX[l.key], lang)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Patients / Info */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.1em] text-sr-text mb-5">{tr(TX.footerColPat, lang)}</h3>
            <ul className="space-y-3">
              <li><Link href="/about" className="text-[13px] text-sr-text hover:text-sr-text transition-colors">{tr(TX.navAbout, lang)}</Link></li>
              <li><Link href="/packages" className="text-[13px] text-sr-text hover:text-sr-text transition-colors">{tr(TX.footerPkgLink, lang)}</Link></li>
              <li><Link href="/blog" className="text-[13px] text-sr-text hover:text-sr-text transition-colors">{tr(TX.navBlog, lang)}</Link></li>
              <li><Link href="/booking" className="text-[13px] text-sr-text hover:text-sr-text transition-colors">{tr(TX.bookNow, lang)}</Link></li>
              <li><Link href="/contact" className="text-[13px] text-sr-text hover:text-sr-text transition-colors">{tr(TX.navContact, lang)}</Link></li>
              <li><Link href="/for-kazakhstan" className="text-[13px] text-sr-text hover:text-sr-text transition-colors">{tr(TX.footerForGuests, lang)}</Link></li>
            </ul>
          </div>

          {/* Branches */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.1em] text-sr-text mb-5">{tr(TX.footerColBranches, lang)}</h3>
            <ul className="space-y-4">
              {BRANCHES.map((b) => (
                <li key={b.id} className="flex gap-3">
                  <MapPin size={14} className="text-sr-text shrink-0 mt-[3px]" />
                  <div>
                    <span className="text-[12.5px] font-medium text-sr-text block leading-tight">{b.name}</span>
                    <span className="text-[12px] text-sr-text/60 leading-[1.6]">{tr(b.address, lang)}</span>
                  </div>
                </li>
              ))}
              <li>
                <a href="/contact" className="text-[12px] text-sr-text/50 hover:text-sr-primary transition-colors underline underline-offset-2">
                  {tr(TX.footerMapLink, lang)}
                </a>
              </li>
            </ul>
          </div>

          {/* Get in touch */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.1em] text-sr-text mb-5">{tr(TX.footerColContact, lang)}</h3>
            <ul className="space-y-4">
              <li className="flex gap-3">
                <Phone size={14} className="text-sr-text shrink-0 mt-[3px]" />
                <a href="tel:+998555180077" className="text-[13px] text-sr-text hover:text-sr-text transition-colors">
                  +998 55 518 00 77
                </a>
              </li>
              <li className="flex gap-3">
                <Mail size={14} className="text-sr-text shrink-0 mt-[3px]" />
                <a href="mailto:info@silverrain.asia" className="text-[13px] text-sr-text hover:text-sr-text transition-colors">
                  info@silverrain.asia
                </a>
              </li>
              <li className="flex gap-3">
                <Clock size={14} className="text-sr-text shrink-0 mt-[3px]" />
                <div className="text-[13px] text-sr-text leading-[1.7]">
                  <p>{tr(TX.footerHours, lang)}</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[12px] text-sr-text">{tr(TX.footerCopyright, lang)}</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-[12px] text-sr-text hover:text-sr-text transition-colors">{tr(TX.footerPrivacy, lang)}</Link>
            <Link href="/terms" className="text-[12px] text-sr-text hover:text-sr-text transition-colors">{tr(TX.footerTerms, lang)}</Link>
          </div>
        </div>
      </div>

    </footer>
  );
}

// Minimal dark footer used on the home page (NEVA-style reference).
function HomeFooter() {
  const { lang } = useLang();
  const main = BRANCHES[0];
  const t = (o: { ru: string; uz: string; en: string }) => (o as Record<string, string>)[lang] ?? o.ru;
  const head = "text-[12px] text-white/45 mb-3";
  const item = "block text-[12.5px] text-white/85 leading-[1.7] hover:text-white transition-colors";
  return (
    <footer className="bg-[#1A1816] text-white overflow-hidden">
      <div className="px-4 md:px-[2vw] pt-12 md:pt-14 grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-6">
        <div>
          <p className={head}>{t({ ru: "Соцсети", uz: "Ijtimoiy tarmoqlar", en: "Social" })}</p>
          <a href="https://instagram.com/silverrain_uz" target="_blank" rel="noopener noreferrer" className={item}>Instagram</a>
          <a href="https://t.me/SilverRainuz" target="_blank" rel="noopener noreferrer" className={item}>Telegram</a>
          <a href={main.whatsapp} target="_blank" rel="noopener noreferrer" className={item}>WhatsApp</a>
        </div>
        <div>
          <p className={head}>{t({ ru: "Контакты", uz: "Kontaktlar", en: "Contact" })}</p>
          <a href={`tel:${main.phone.replace(/\s/g, "")}`} className={item}>{main.phone}</a>
          <a href="mailto:info@silverrain.asia" className={item}>info@silverrain.asia</a>
        </div>
        <div>
          <p className={head}>{t({ ru: "Адрес", uz: "Manzil", en: "Address" })}</p>
          <p className={item}>{tr(main.address, lang)}</p>
        </div>
        <div>
          <p className={head}>{t({ ru: "Каждый день", uz: "Har kuni", en: "Every day" })}</p>
          <p className={item}>11:00 — 23:00</p>
          <Link href="/contact" className={item}>{t({ ru: "Все филиалы", uz: "Barcha filiallar", en: "All branches" })}</Link>
        </div>
      </div>
      <p
        aria-hidden
        className="mt-20 md:mt-32 px-2 md:px-[1vw] whitespace-nowrap leading-[0.8] font-medium tracking-[-0.04em] text-white/[0.07] text-[22vw] -mb-[4vw] select-none"
      >
        Silver Rain
      </p>
    </footer>
  );
}
