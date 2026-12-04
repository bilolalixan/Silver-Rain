import type { Metadata } from "next";
import DemoBanner from "@/components/store/DemoBanner";

// Prototype: keep the demo shop out of search results until real products are in.
export const metadata: Metadata = {
  title: "Магазин Silver Rain — масла, ароматы, халаты",
  description: "Спа-косметика, ароматы для дома и текстиль Silver Rain с доставкой по Ташкенту.",
  robots: { index: false, follow: false },
};

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pt-[68px] bg-sr-bg min-h-screen">
      <DemoBanner />
      {children}
    </div>
  );
}
