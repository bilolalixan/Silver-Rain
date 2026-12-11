import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Booking = {
  id: string;
  name: string;
  phone: string;
  service: string | null;
  date: string | null;
  time: string | null;
  message: string | null;
  branch: string | null;
  status: "new" | "confirmed" | "cancelled";
  created_at: string;
  status_by?: string | null;
  status_at?: string | null;
  tg_message_id?: number | null;
};

/** A status change or a comment on a booking (from Telegram or the admin panel). */
export type BookingEvent = {
  id: string;
  booking_id: string;
  kind: "status" | "comment";
  status: Booking["status"] | null;
  body: string | null;
  author: string | null;
  source: "telegram" | "admin";
  created_at: string;
};

export type Service = {
  id: string;
  slug: string;
  name_ru: string;
  name_en: string;
  name_uz: string;
  description_ru: string;
  description_en: string;
  description_uz: string;
  price: number;
  duration: string;
  category_ru: string;
  category_uz: string;
  category_en: string;
  duration_uz: string;
  duration_en: string;
  long_description_ru: string;
  long_description_uz: string;
  long_description_en: string;
  benefits: Partial<Record<string, string>>[];
  areas: Partial<Record<string, string>>[];
  pricing: { label: Partial<Record<string, string>>; price: number }[];
  branch: string;
  image: string;
  active: boolean;
  order_index: number;
  created_at: string;
};

export type BlogPost = {
  id: string;
  slug: string;
  title_ru: string;
  title_en: string;
  title_uz: string;
  excerpt_ru: string;
  body_ru?: string;
  body_uz?: string;
  body_en?: string;
  category_ru?: string;
  author?: string;
  image: string;
  date: string;
  read_time: string;
  active: boolean;
  created_at: string;
};

export type Package = {
  id: string;
  name_ru: string;
  name_en: string;
  name_uz: string;
  description_ru: string;
  description_en: string;
  description_uz: string;
  price: number;
  duration: string;
  image: string;
  badge: string;
  subtitle: string;
  branch: string;
  popular: boolean;
  services: Partial<Record<string, string>>[];
  options: { label: Partial<Record<string, string>>; price: number; extra?: number }[];
  duration_uz: string;
  duration_en: string;
  extra_ru: string;
  extra_uz: string;
  extra_en: string;
  order_index: number;
  active: boolean;
  seasonal: boolean;
  created_at: string;
};
