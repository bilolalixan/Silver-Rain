import type { Metadata } from "next";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";

const COPY: Record<UrlLocale, { title: string; description: string; ogTitle: string; ogDescription: string }> = {
  ru: {
    title: "Контакты — адреса и телефоны Silver Rain в Ташкенте",
    description: "Три филиала Silver Rain Health Center в Ташкенте. Адреса, номера телефонов, часы работы и маршруты. Запишитесь онлайн или позвоните нам.",
    ogTitle: "Контакты — Silver Rain Health Center",
    ogDescription: "Три филиала в Ташкенте. Найдите ближайший и запишитесь на процедуру.",
  },
  uz: {
    title: "Kontaktlar — Silver Rain manzillari va telefonlari, Toshkent",
    description: "Silver Rain Health Center'ning Toshkentdagi uchta filiali. Manzillar, telefon raqamlari, ish vaqti va yo'nalishlar. Onlayn yoziling yoki qo'ng'iroq qiling.",
    ogTitle: "Kontaktlar — Silver Rain Health Center",
    ogDescription: "Toshkentda uchta filial. Eng yaqinini toping va protsedura uchun yoziling.",
  },
  en: {
    title: "Contact — Silver Rain addresses and phone numbers in Tashkent",
    description: "Three branches of Silver Rain Health Center in Tashkent. Addresses, phone numbers, opening hours and directions. Book online or call us.",
    ogTitle: "Contact — Silver Rain Health Center",
    ogDescription: "Three branches in Tashkent. Find the nearest one and book a treatment.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const c = COPY[locale];
  const { canonical, languages } = buildAlternates("/contact", locale);

  return {
    title: { absolute: c.title },
    description: c.description,
    keywords: [
      "контакты Silver Rain", "адрес спа Ташкент", "телефон Silver Rain",
      "Silver Rain Ташкент адрес", "как добраться Silver Rain",
    ],
    openGraph: {
      title: c.ogTitle,
      description: c.ogDescription,
      url: canonical,
      images: [{ url: "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=1200&q=85", width: 1200, height: 630, alt: "Silver Rain Health Center" }],
    },
    alternates: { canonical, languages },
  };
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
