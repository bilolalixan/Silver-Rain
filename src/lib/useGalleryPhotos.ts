"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export type GalleryPhoto = { src: string; alt: string; branch: string };

const DEFAULT_GALLERY: GalleryPhoto[] = [
  { src: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=85", alt: "СПА зона",           branch: "Silver Rain" },
  { src: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=85",  alt: "Бассейн",            branch: "Silver Rain" },
  { src: "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&q=85",     alt: "Кабинет",            branch: "Silver Rain" },
  { src: "https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=800&q=85",  alt: "Зона отдыха",        branch: "Silver Rain Bali" },
  { src: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=85",  alt: "Массажный зал",      branch: "Silver Rain Bali" },
  { src: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=85",  alt: "Интерьер",           branch: "Silver Rain Bali" },
  { src: "https://images.unsplash.com/photo-1583417267826-aebc4d1542e1?w=800&q=85",  alt: "Ритуальный кабинет", branch: "Silver Rain Ayol" },
  { src: "https://images.unsplash.com/photo-1559599101-f09722fb4948?w=800&q=85",     alt: "Процедурный зал",    branch: "Silver Rain Ayol" },
  { src: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=85",  alt: "СПА кабинет",        branch: "Silver Rain Ayol" },
];

type DbPhoto = {
  id: string;
  image: string;
  alt_ru: string;
  branch: string;
  order_index: number;
  active: boolean;
};

export function useGalleryPhotos(): GalleryPhoto[] | null {
  const [photos, setPhotos] = useState<GalleryPhoto[] | null>(null);

  useEffect(() => {
    supabase
      .from("gallery_photos")
      .select("*")
      .eq("active", true)
      .order("order_index")
      .then(({ data }) => {
        if (data && data.length > 0) {
          setPhotos((data as DbPhoto[]).map((p) => ({ src: p.image, alt: p.alt_ru, branch: p.branch })));
        } else {
          setPhotos(DEFAULT_GALLERY);
        }
      });
  }, []);

  return photos;
}
