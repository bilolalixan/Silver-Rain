import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";
import {
  STATIC_SERVICES, STATIC_PACKAGES, STATIC_REVIEWS,
  mapService, mapPackage, mapReview,
  type ServiceItem, type PackageItem, type ReviewItem,
  type ServiceRow, type PackageRow, type ReviewRow,
} from "@/lib/catalogMap";

// Server-side loaders for the catalogue. Each falls back to the static data
// in lib/data.ts if the database is unreachable or the table is empty.

export const getServices = unstable_cache(
  async (): Promise<ServiceItem[]> => {
    const { data, error } = await supabase
      .from("services").select("*").eq("active", true).order("order_index");
    if (error || !data?.length) return STATIC_SERVICES;
    return (data as ServiceRow[]).map(mapService);
  },
  ["catalog-services"],
  { revalidate: 30 },
);

export const getPackages = unstable_cache(
  async (): Promise<PackageItem[]> => {
    const { data, error } = await supabase
      .from("packages").select("*").eq("active", true).order("order_index");
    if (error || !data?.length) return STATIC_PACKAGES;
    return (data as PackageRow[]).map(mapPackage);
  },
  ["catalog-packages"],
  { revalidate: 30 },
);

export const getReviews = unstable_cache(
  async (): Promise<ReviewItem[]> => {
    const { data, error } = await supabase
      .from("reviews").select("*").eq("active", true).order("order_index");
    if (error || !data?.length) return STATIC_REVIEWS;
    return (data as ReviewRow[]).map(mapReview);
  },
  ["catalog-reviews"],
  { revalidate: 30 },
);

export async function getCatalog() {
  const [services, packages, reviews] = await Promise.all([getServices(), getPackages(), getReviews()]);
  return { services, packages, reviews };
}
