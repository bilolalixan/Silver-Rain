import type { Metadata } from "next";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";

const COPY: Record<UrlLocale, { title: string; description: string }> = {
  ru: {
    title: "Условия использования — Silver Rain Health Center",
    description: "Условия использования сайта и услуг Silver Rain Health Center: запись, оплата, отмена и перенос визита.",
  },
  uz: {
    title: "Foydalanish shartlari — Silver Rain Health Center",
    description: "Silver Rain Health Center sayti va xizmatlaridan foydalanish shartlari: yozilish, to'lov, tashrifni bekor qilish va ko'chirish.",
  },
  en: {
    title: "Terms of Use — Silver Rain Health Center",
    description: "Terms of use for the Silver Rain Health Center website and services: booking, payment, cancellation and rescheduling.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const c = COPY[locale];
  const { canonical, languages } = buildAlternates("/terms", locale);

  return {
    title: { absolute: c.title },
    description: c.description,
    robots: { index: true, follow: true },
    alternates: { canonical, languages },
  };
}

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
