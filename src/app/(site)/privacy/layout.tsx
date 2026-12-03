import type { Metadata } from "next";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";

const COPY: Record<UrlLocale, { title: string; description: string }> = {
  ru: {
    title: "Политика конфиденциальности — Silver Rain Health Center",
    description: "Политика конфиденциальности Silver Rain Health Center: какие данные мы собираем, как их используем и защищаем.",
  },
  uz: {
    title: "Maxfiylik siyosati — Silver Rain Health Center",
    description: "Silver Rain Health Center maxfiylik siyosati: qanday ma'lumotlarni to'playmiz, ulardan qanday foydalanamiz va himoya qilamiz.",
  },
  en: {
    title: "Privacy Policy — Silver Rain Health Center",
    description: "Silver Rain Health Center privacy policy: what data we collect, how we use it and how we protect it.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const c = COPY[locale];
  const { canonical, languages } = buildAlternates("/privacy", locale);

  return {
    title: { absolute: c.title },
    description: c.description,
    robots: { index: true, follow: true },
    alternates: { canonical, languages },
  };
}

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
