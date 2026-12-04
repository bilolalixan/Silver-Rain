import type { Metadata } from "next";
import GeoLanding from "@/components/GeoLanding";
import { geoMetadata } from "@/lib/geoMetadata";
import { GEO_BENEFITS, geoFaq } from "@/lib/geoContent";

export const metadata: Metadata = geoMetadata(
  "Silver Rain для гостей из Казахстана — СПА №1 в Ташкенте",
  "Массаж и СПА в Ташкенте для гостей из Алматы и Астаны: балийский, тайский и классический массаж, пилинги, СПА-ритуалы. Рейтинг 5.0, каждый день 11:00–23:00.",
  "for-kazakhstan"
);

export default function KazakhstanPage() {
  return (
    <GeoLanding
      country="Казахстан"
      countryCode="KZ"
      title="Silver Rain для гостей из Казахстана"
      subtitle="СПА №1 в Ташкенте: массаж, пилинги и СПА-ритуалы"
      description="Приезжаете в Ташкент из Алматы и Астаны? Подарите себе время для отдыха в Silver Rain. Более 30 видов массажа и СПА-программ, более 20 мастеров и 3 филиала в городе. Массаж снимает усталость после дороги, пилинг обновляет кожу, а СПА-ритуал объединяет всё это в одну программу."
      heroImage="https://images.unsplash.com/photo-1534430480872-3498386e7856?w=1920&q=85"
      benefits={GEO_BENEFITS}
      faq={geoFaq("Казахстана")}
    />
  );
}
