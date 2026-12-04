import type { Metadata } from "next";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";
import { FAQ_FULL } from "@/lib/faqFull";
import { ft } from "@/lib/faq";

const COPY: Record<UrlLocale, { title: string; description: string }> = {
  ru: {
    title: "Вопросы и ответы — массаж и СПА в Ташкенте | Silver Rain",
    description: "Ответы на частые вопросы о Silver Rain: где сделать балийский массаж в Ташкенте, цены, СПА-ритуалы для пары, женский СПА, подарочные сертификаты, запись и адреса 3 филиалов.",
  },
  uz: {
    title: "Savol va javoblar — Toshkentda massaj va SPA | Silver Rain",
    description: "Silver Rain haqida ko'p beriladigan savollarga javoblar: Toshkentda bali massaji, narxlar, juftliklar uchun SPA-rituallar, ayollar SPA'si, sovg'a sertifikatlari, yozilish va 3 ta filial manzili.",
  },
  en: {
    title: "FAQ — massage and spa in Tashkent | Silver Rain",
    description: "Answers to common questions about Silver Rain: Balinese massage in Tashkent, prices, couples' spa rituals, a women-only spa, gift certificates, booking and the addresses of 3 branches.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const c = COPY[locale];
  const { canonical, languages } = buildAlternates("/faq", locale);
  return {
    title: { absolute: c.title },
    description: c.description,
    keywords: [
      "массаж Ташкент", "СПА Ташкент", "балийский массаж Ташкент", "СПА для двоих Ташкент",
      "женский СПА Ташкент", "сертификат на массаж Ташкент", "Silver Rain вопросы",
    ],
    openGraph: { title: c.title, description: c.description, url: canonical },
    alternates: { canonical, languages },
  };
}

export default async function FaqLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: FAQ_FULL.map((item) => ({
      "@type": "Question",
      name: ft(item.q, locale),
      acceptedAnswer: { "@type": "Answer", text: ft(item.a, locale) },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      {children}
    </>
  );
}
