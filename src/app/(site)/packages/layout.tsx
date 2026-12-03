import type { Metadata } from "next";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";

const COPY: Record<UrlLocale, { title: string; description: string; ogTitle: string; ogDescription: string }> = {
  ru: {
    title: "Пакеты услуг — комплексный уход в Silver Rain",
    description: "Готовые наборы спа-процедур: от расслабляющих программ до интенсивного ухода за телом. Выгоднее, чем по одной. Silver Rain Health Center, Ташкент.",
    ogTitle: "Пакеты услуг — Silver Rain Health Center",
    ogDescription: "Комплексные спа-программы для полного восстановления. Выберите свой пакет и сэкономьте.",
  },
  uz: {
    title: "Xizmat paketlari — Silver Rain'da kompleks parvarish",
    description: "Tayyor spa-protseduralar to'plami: dam oluvchi dasturlardan tortib intensiv tana parvarishigacha. Alohida-alohida sotib olishdan foydaliroq. Silver Rain Health Center, Toshkent.",
    ogTitle: "Xizmat paketlari — Silver Rain Health Center",
    ogDescription: "To'liq tiklanish uchun kompleks spa-dasturlar. O'z paketingizni tanlang va tejang.",
  },
  en: {
    title: "Service Packages — comprehensive care at Silver Rain",
    description: "Ready-made sets of spa treatments: from relaxing programs to intensive body care. Better value than booking separately. Silver Rain Health Center, Tashkent.",
    ogTitle: "Service Packages — Silver Rain Health Center",
    ogDescription: "Comprehensive spa programs for full recovery. Choose your package and save.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const c = COPY[locale];
  const { canonical, languages } = buildAlternates("/packages", locale);

  return {
    title: { absolute: c.title },
    description: c.description,
    keywords: [
      "пакеты спа Ташкент", "комплекс процедур", "спа программы",
      "Silver Rain пакеты", "набор массажей", "уход за телом комплекс",
    ],
    openGraph: {
      title: c.ogTitle,
      description: c.ogDescription,
      url: canonical,
      images: [{ url: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=1200&q=80", width: 1200, height: 630, alt: "Пакеты услуг Silver Rain" }],
    },
    alternates: { canonical, languages },
  };
}

export default function PackagesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
