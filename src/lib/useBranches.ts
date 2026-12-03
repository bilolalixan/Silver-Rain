"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BRANCHES as DEFAULT_BRANCHES, type TR } from "@/lib/data";

function dbr(ru: string, uz: string, en: string): TR {
  const fallback = ru || uz || en || "";
  return {
    ru: ru || fallback,
    en: en || fallback,
    uz: uz || fallback,
    kz: fallback,
    ky: fallback,
    tr: en || fallback,
    az: en || fallback,
    uk: fallback,
    zh: en || fallback,
    es: en || fallback,
    tg: fallback,
  };
}

export type Branch = typeof DEFAULT_BRANCHES[number];

type DbBranch = {
  id: string;
  slug: string;
  name: string;
  address_ru: string;
  address_uz: string;
  address_en: string;
  landmark_ru: string;
  landmark_uz: string;
  landmark_en: string;
  phone: string;
  hours_ru: string;
  hours_uz: string;
  hours_en: string;
  lat: number;
  lng: number;
  telegram: string;
  whatsapp: string;
  photos: string[];
  order_index: number;
  active: boolean;
};

export function useBranches(): Branch[] {
  const [branches, setBranches] = useState<Branch[]>(DEFAULT_BRANCHES as unknown as Branch[]);

  useEffect(() => {
    supabase
      .from("branches")
      .select("*")
      .eq("active", true)
      .order("order_index")
      .then(({ data }) => {
        if (data && data.length > 0) {
          const mapped = (data as DbBranch[]).map((b) => ({
            id: b.slug,
            name: b.name,
            address: dbr(b.address_ru, b.address_uz, b.address_en),
            landmark: dbr(b.landmark_ru, b.landmark_uz, b.landmark_en),
            phone: b.phone,
            hours: dbr(b.hours_ru, b.hours_uz, b.hours_en),
            lat: b.lat,
            lng: b.lng,
            telegram: b.telegram,
            whatsapp: b.whatsapp,
            photos: b.photos?.length ? b.photos : ["https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80"],
          }));
          setBranches(mapped as unknown as Branch[]);
        }
      });
  }, []);

  return branches;
}
