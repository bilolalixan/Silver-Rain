import type { Metadata } from "next";
import GeoLanding from "@/components/GeoLanding";
import { geoMetadata } from "@/lib/geoMetadata";

export const metadata: Metadata = geoMetadata(
  "Silver Rain для гостей из Кыргызстана — SPA-туризм в Ташкенте",
  "Массаж и СПА-программы в Ташкенте. Приезжайте из Бишкека — без визы, прямой рейс 1 час.",
  "for-kyrgyzstan"
);

export default function KyrgyzstanPage() {
  return (
    <GeoLanding
      country="Кыргызстан"
      countryCode="KG"
      title="Silver Rain для гостей из Кыргызстана"
      subtitle="Современные процедуры в Ташкенте — близко, доступно, качественно"
      description="Для гостей из Бишкека и других городов Кыргызстана Silver Rain Health Center предлагает более 30 видов массажа и СПА-программ. Без виз, прямой перелёт."
      heroImage="https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=1920&q=85"
      benefits={[
        "Без визы для граждан Кыргызстана",
        "Прямой рейс Бишкек–Ташкент (1 час)",
        "Цены значительно ниже, чем в Бишкеке",
        "Русскоязычный персонал",
        "Онлайн-запись и консультация",
        "Помощь с логистикой",
      ]}
      faq={[
        {
          q: "Нужна ли виза для граждан Кыргызстана?",
          a: "Нет, граждане Кыргызстана въезжают в Узбекистан без визы по загранпаспорту.",
        },
        {
          q: "Как добраться из Бишкека в Ташкент?",
          a: "Прямые рейсы Avia Traffic Company и Uzbekistan Airways. Время в пути около 1 часа.",
        },
        {
          q: "Есть ли трансфер из аэропорта?",
          a: "Да, организуем трансфер из аэропорта Ташкента до нашего центра. Уточните при записи.",
        },
      ]}
    />
  );
}
