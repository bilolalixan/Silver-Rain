"use client";

import Link from "next/link";
import { Phone, Mail, MapPin, Clock, ArrowRight, Award } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { BRANCHES } from "@/lib/data";
import { useServices } from "@/lib/CatalogContext";
import { serviceSlug } from "@/lib/slugMap";

const SEO_LINKS = [
  { key: "footerSeoSpaTashkent", href: "/services" },
  { key: "footerSeoMassageTashkent", href: "/services" },
  { key: "footerSeoSpaYunusabad", href: "/contact" },
  { key: "footerSeoBaliMassage", href: "/services/balinese-massage" },
  { key: "footerSeoPackages", href: "/packages" },
  { key: "footerSeoBooking", href: "/booking" },
  { key: "footerSeoGiftCertificate", href: "/#gift-certificate" },
] as const;

export default function Footer() {
  const SERVICES = useServices();
  const { lang } = useLang();

  return (
    <footer className="bg-sr-bg">

      {/* ── CTA CARD ─────────────────────────────────────────── */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-12">
        <div className="bg-sr-primary rounded-[8px] px-10 md:px-16 py-14 md:py-16 flex flex-col md:flex-row items-center justify-between gap-8">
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
              className="inline-flex items-center gap-2.5 bg-sr-surface text-sr-text font-medium text-[14px] px-7 h-12 rounded-[8px] hover:bg-sr-bg transition-colors whitespace-nowrap"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-60">
                <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
              </svg>
              {tr(TX.bookOnline, lang)}
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-white/60 text-[14px] border border-white/20 px-7 h-12 rounded-[8px] hover:bg-white/10 hover:text-white transition-all whitespace-nowrap"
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
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-sr-text border border-sr-primary rounded-[8px] px-3 py-1">
                <Award size={11} />
                {tr(TX.footerLicensed, lang)}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-sr-text border border-sr-primary rounded-[8px] px-3 py-1">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                {tr(TX.footerSince, lang)}
              </span>
            </div>
            {/* Social icons */}
            <div className="flex gap-2">
              {[
                {
                  href: "https://www.instagram.com/silverrain.uz",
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
                  href: "https://t.me/silverrainuz",
                  label: "Telegram",
                  icon: (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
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
                  <Link href={`/services/${serviceSlug(s.slug)}`} className="text-[13px] text-sr-text hover:text-sr-text transition-colors">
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
