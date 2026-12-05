// Turns database rows for services, packages and reviews into the shape the
// site components use. The database wins field by field; the static data in
// lib/data.ts fills in what the database does not have yet (extra languages,
// benefits, price options). A static translation is only reused while its
// Russian text still matches the database, so an admin edit never shows a
// stale translation.

import type { LangCode } from "./i18n";
import { SERVICES, PACKAGES, REVIEWS } from "./data";

export type TR = Record<LangCode, string>;
type Loose = Partial<Record<LangCode, string>>;

export type ServiceItem = {
  slug: string;
  title: TR;
  category: TR;
  description: TR;
  longDescription: TR;
  price: number;
  duration: TR;
  image: string;
  benefits: TR[];
  areas: TR[];
  pricing: { label: TR; price: number }[];
  branch?: string;
};

export type PackageItem = {
  id: string;
  name: string;
  subtitle: string;
  branch: string;
  price: number;
  popular: boolean;
  services: TR[];
  duration: TR;
  extra: TR;
  options: { label: TR; price: number; extra: number }[];
  /** Seasonal offer (New Year packages): shown under its own tab, switched off from the admin panel. */
  seasonal: boolean;
  description: TR;
};

export type ReviewItem = {
  name: string;
  city: string;
  rating: number;
  text: TR;
  service: string;
  avatar: string;
};

/** Build a full translation from ru/uz/en, reusing `base` for other languages while it still matches. */
export function tri(ru?: string | null, uz?: string | null, en?: string | null, base?: Loose | null): TR {
  const b = base && base.ru === (ru || "") ? base : undefined;
  const r = ru || "";
  const fb = r || uz || en || "";
  const e = en || b?.en || "";
  return {
    ru: r || fb,
    uz: uz || b?.uz || fb,
    en: e || fb,
    kz: b?.kz || fb,
    ky: b?.ky || fb,
    tr: b?.tr || e || fb,
    az: b?.az || e || fb,
    uk: b?.uk || fb,
    zh: b?.zh || e || fb,
    es: b?.es || e || fb,
    tg: b?.tg || fb,
  };
}

const asTR = (o: Loose | null | undefined): TR => tri(o?.ru, o?.uz, o?.en, o ?? undefined);
const list = (v: unknown): Loose[] => (Array.isArray(v) ? (v as Loose[]) : []);

// ── Static data, typed ──────────────────────────────────────────────
export const STATIC_SERVICES = SERVICES as unknown as ServiceItem[];
export const STATIC_PACKAGES: PackageItem[] = (PACKAGES as unknown as Omit<PackageItem, "seasonal" | "description">[])
  .map((p) => ({ ...p, seasonal: false, description: tri("") }));
export const STATIC_REVIEWS: ReviewItem[] = REVIEWS.map((r) => ({
  name: r.name,
  city: r.city,
  rating: r.rating,
  text: tri(r.text, "", ""),
  service: r.service,
  avatar: r.avatar,
}));

// ── Rows ────────────────────────────────────────────────────────────
export type ServiceRow = {
  slug: string;
  name_ru: string; name_uz: string | null; name_en: string | null;
  description_ru: string | null; description_uz: string | null; description_en: string | null;
  long_description_ru: string | null; long_description_uz: string | null; long_description_en: string | null;
  category_ru: string | null; category_uz: string | null; category_en: string | null;
  duration: string | null; duration_uz: string | null; duration_en: string | null;
  price: number | null;
  image: string | null;
  benefits: unknown; areas: unknown; pricing: unknown;
  branch: string | null;
};

export type PackageRow = {
  id: string;
  name_ru: string;
  subtitle: string | null;
  branch: string | null;
  price: number | null;
  popular: boolean | null;
  duration: string | null; duration_uz: string | null; duration_en: string | null;
  extra_ru: string | null; extra_uz: string | null; extra_en: string | null;
  services: unknown; options: unknown;
  seasonal?: boolean | null;
  description_ru?: string | null; description_uz?: string | null; description_en?: string | null;
};

export type ReviewRow = {
  name: string;
  city: string | null;
  rating: number | null;
  text_ru: string | null; text_uz: string | null; text_en: string | null;
  service: string | null;
  avatar: string | null;
};

export function mapService(row: ServiceRow): ServiceItem {
  const code = STATIC_SERVICES.find((s) => s.slug === row.slug);
  const description = tri(row.description_ru, row.description_uz, row.description_en, code?.description);
  const benefits = list(row.benefits);
  const areas = list(row.areas);
  const pricing = Array.isArray(row.pricing) ? (row.pricing as { label: Loose; price: number }[]) : [];
  return {
    slug: row.slug,
    title: tri(row.name_ru, row.name_uz, row.name_en, code?.title),
    category: tri(row.category_ru, row.category_uz, row.category_en, code?.category),
    description,
    longDescription: row.long_description_ru
      ? tri(row.long_description_ru, row.long_description_uz, row.long_description_en, code?.longDescription)
      : code?.longDescription ?? description,
    price: row.price ?? 0,
    duration: tri(row.duration, row.duration_uz, row.duration_en, code?.duration),
    image: row.image || code?.image || "",
    benefits: benefits.length ? benefits.map(asTR) : code?.benefits ?? [],
    areas: areas.length ? areas.map(asTR) : code?.areas ?? [],
    pricing: pricing.length
      ? pricing.map((p) => ({ label: asTR(p.label), price: Number(p.price) || 0 }))
      : code?.pricing ?? [],
    branch: row.branch ?? code?.branch ?? "",
  };
}

export function mapPackage(row: PackageRow): PackageItem {
  const code = STATIC_PACKAGES.find((p) => p.id === row.id);
  const services = list(row.services);
  const options = Array.isArray(row.options) ? (row.options as { label: Loose; price: number; extra?: number }[]) : [];
  const duration = tri(row.duration, row.duration_uz, row.duration_en, code?.duration);
  return {
    id: row.id,
    name: row.name_ru,
    subtitle: row.subtitle || code?.subtitle || "",
    branch: row.branch || code?.branch || "",
    price: row.price ?? 0,
    popular: !!row.popular,
    services: services.length ? services.map(asTR) : code?.services ?? [],
    duration,
    extra: row.extra_ru ? tri(row.extra_ru, row.extra_uz, row.extra_en, code?.extra) : code?.extra ?? tri(""),
    options: options.length
      ? options.map((o) => ({ label: asTR(o.label), price: Number(o.price) || 0, extra: Number(o.extra) || 0 }))
      : code?.options ?? [{ label: duration, price: row.price ?? 0, extra: 0 }],
    seasonal: !!row.seasonal,
    description: tri(row.description_ru, row.description_uz, row.description_en),
  };
}

export function mapReview(row: ReviewRow): ReviewItem {
  return {
    name: row.name,
    city: row.city ?? "",
    rating: row.rating ?? 5,
    text: tri(row.text_ru, row.text_uz, row.text_en),
    service: row.service ?? "",
    avatar: row.avatar || row.name.charAt(0),
  };
}
