"use client";

import { useEffect, useState } from "react";
import { adminDb as supabase } from "@/lib/adminDb";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Row = { key: string; value_ru: string; value_uz: string; value_en: string };

const FIELDS: { section: string; items: { key: string; label: string; type?: "image" | "text"; multilang?: boolean }[] }[] = [
  {
    section: "🌐 Sayt sozlamalari (SEO & Branding)",
    items: [
      { key: "favicon_url", label: "Favicon URL (.ico yoki .png, 32x32)", type: "image" },
      { key: "site_name", label: "Sayt nomi (brauzer tabida)", multilang: false },
      { key: "meta_title", label: "Sahifa sarlavhasi (Google da ko'rinadigan)", multilang: false },
      { key: "meta_description", label: "Tavsif (Google qidiruvda ko'rinadigan)", multilang: false },
      { key: "og_image", label: "OG Banner — link ulashganda chiqadigan rasm (1200×630)", type: "image" },
    ],
  },
  {
    section: "Karta 1 — Asosiy rasm (baland)",
    items: [
      { key: "bento_image_1", label: "Rasm URL", type: "image" },
      { key: "bento_caption", label: "Sarlavha matni" },
      { key: "bento_duration", label: "Davomiylik (masalan: 60–120 мин)" },
      { key: "bento_badge", label: "Nishon (masalan: Премиум массаж)" },
    ],
  },
  {
    section: "Karta 2 — Atmosfera",
    items: [
      { key: "bento_image_2", label: "Rasm URL", type: "image" },
      { key: "bento_atmosphere", label: "Sarlavha matni" },
    ],
  },
  {
    section: "Karta 3 — Statistika",
    items: [
      { key: "bento_stat_number", label: "Raqam (masalan: 30)" },
      { key: "bento_stat_suffix", label: "Qo'shimcha (masalan: +)" },
      { key: "bento_spa_types", label: "Tavsif matni" },
      { key: "bento_sessions", label: "Chip 1 (masalan: 5 000+ сеансов)" },
      { key: "bento_masters", label: "Chip 2 (masalan: 12 мастеров)" },
      { key: "bento_since", label: "Yil (masalan: с 2011)" },
    ],
  },
  {
    section: "Karta 4 — Dastur",
    items: [
      { key: "bento_tailored", label: "Sarlavha matni" },
      { key: "bento_tailored_desc", label: "Tavsif matni" },
    ],
  },
  {
    section: "Karta 5 — Mijozlar mamnuniyati",
    items: [
      { key: "bento_satisfaction_number", label: "Raqam (masalan: 99)" },
      { key: "bento_satisfaction_suffix", label: "Qo'shimcha (masalan: %)" },
      { key: "bento_satisfaction_desc", label: "Tavsif matni" },
    ],
  },
  {
    section: "Karta 6 — Bepul sinov",
    items: [
      { key: "bento_free_badge", label: "Nishon matni (masalan: FREE)" },
      { key: "bento_free_title", label: "Sarlavha" },
      { key: "bento_free_desc", label: "Tavsif" },
      { key: "bento_free_btn", label: "Tugma matni" },
    ],
  },
  {
    section: "Karta 7 — Pastki rasmlar",
    items: [
      { key: "bento_image_3", label: "Chap rasm URL", type: "image" },
      { key: "bento_image_4", label: "O'ng rasm URL", type: "image" },
    ],
  },
  {
    section: "📄 'O nas' sahifasi — Hero qism",
    items: [
      { key: "about_hero_image", label: "Fon rasmi URL", type: "image" },
      { key: "about_hero_label", label: "Kichik yorliq (masalan: О НАС)", multilang: true },
      { key: "about_hero_title", label: "Sarlavha (masalan: История Silver Rain)", multilang: true },
      { key: "about_hero_desc", label: "Tavsif matni", multilang: true },
      { key: "about_hero_btn", label: "Tugma matni (masalan: Записаться)", multilang: true },
    ],
  },
  {
    section: "❓ Ko'p so'raladigan savollar (FAQ)",
    items: [
      { key: "faq_image", label: "Chapдagi rasm URL", type: "image" },
      { key: "faq1_q", label: "Savol 1", multilang: true },
      { key: "faq1_a", label: "Javob 1", multilang: true },
      { key: "faq2_q", label: "Savol 2", multilang: true },
      { key: "faq2_a", label: "Javob 2", multilang: true },
      { key: "faq3_q", label: "Savol 3", multilang: true },
      { key: "faq3_a", label: "Javob 3", multilang: true },
      { key: "faq4_q", label: "Savol 4", multilang: true },
      { key: "faq4_a", label: "Javob 4", multilang: true },
      { key: "faq5_q", label: "Savol 5", multilang: true },
      { key: "faq5_a", label: "Javob 5", multilang: true },
    ],
  },
];

export default function ContentPage() {
  const [data, setData] = useState<Record<string, Row>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function load() {
    setLoading(true);
    const { data: rows } = await supabase.from("site_content").select("*");
    const map: Record<string, Row> = {};
    for (const r of rows ?? []) map[r.key] = r;
    setData(map);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function get(key: string): Row {
    return data[key] ?? { key, value_ru: "", value_uz: "", value_en: "" };
  }

  function set(key: string, field: "value_ru" | "value_uz" | "value_en", val: string) {
    setData((prev) => ({
      ...prev,
      [key]: { ...get(key), [field]: val },
    }));
  }

  async function saveAll() {
    setSaving(true);
    const rows = Object.values(data);
    if (rows.length > 0) {
      await supabase.from("site_content").upsert(rows, { onConflict: "key" });
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function seedDefaults() {
    const defaults: Row[] = [
      { key: "favicon_url", value_ru: "/favicon.ico", value_uz: "", value_en: "" },
      { key: "site_name", value_ru: "Silver Rain Health Center", value_uz: "", value_en: "" },
      { key: "meta_title", value_ru: "Silver Rain Health Center — Премиальный спа в Ташкенте", value_uz: "", value_en: "" },
      { key: "meta_description", value_ru: "Премиальный спа-центр в Ташкенте. Лазерная эпиляция, мезотерапия, криотерапия, IV-терапия, массаж.", value_uz: "", value_en: "" },
      { key: "og_image", value_ru: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80", value_uz: "", value_en: "" },
      { key: "bento_image_1", value_ru: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=800&q=80", value_uz: "", value_en: "" },
      { key: "bento_caption", value_ru: "Тело отдыхает, разум восстанавливается", value_uz: "Tana dam oladi, aql tiklanadi", value_en: "Body rests, mind restores" },
      { key: "bento_duration", value_ru: "60–120 мин", value_uz: "60–120 daq", value_en: "60–120 min" },
      { key: "bento_badge", value_ru: "Премиум массаж", value_uz: "Premium massaj", value_en: "Premium massage" },
      { key: "bento_image_2", value_ru: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80", value_uz: "", value_en: "" },
      { key: "bento_atmosphere", value_ru: "Атмосфера полного покоя", value_uz: "To'liq tinchlik atmosferasi", value_en: "Atmosphere of complete peace" },
      { key: "bento_stat_number", value_ru: "30", value_uz: "30", value_en: "30" },
      { key: "bento_stat_suffix", value_ru: "+", value_uz: "+", value_en: "+" },
      { key: "bento_spa_types", value_ru: "Видов массажа и СПА", value_uz: "Massaj va SPA turlari", value_en: "Types of massage & SPA" },
      { key: "bento_sessions", value_ru: "5 000+ сеансов", value_uz: "5 000+ seans", value_en: "5,000+ sessions" },
      { key: "bento_masters", value_ru: "12 мастеров", value_uz: "12 usta", value_en: "12 masters" },
      { key: "bento_since", value_ru: "с 2011", value_uz: "2011 dan", value_en: "since 2011" },
      { key: "bento_tailored", value_ru: "Программа под вас", value_uz: "Siz uchun dastur", value_en: "Your Personal Program" },
      { key: "bento_tailored_desc", value_ru: "Подберём массаж и ритуалы под ваш запрос и состояние", value_uz: "So'rovingizga mos massaj va rituallarni tanlaymiz", value_en: "We'll select massages and rituals tailored to your needs" },
      { key: "bento_satisfaction_number", value_ru: "99", value_uz: "99", value_en: "99" },
      { key: "bento_satisfaction_suffix", value_ru: "%", value_uz: "%", value_en: "%" },
      { key: "bento_satisfaction_desc", value_ru: "довольных клиентов", value_uz: "mamnun mijozlar", value_en: "satisfied clients" },
      { key: "bento_free_badge", value_ru: "FREE", value_uz: "BEPUL", value_en: "FREE" },
      { key: "bento_free_title", value_ru: "Пробный сеанс", value_uz: "Sinov seansi", value_en: "Trial Session" },
      { key: "bento_free_desc", value_ru: "Первый визит — консультация мастера бесплатно", value_uz: "Birinchi tashrif — usta maslahati bepul", value_en: "First visit — master's consultation is free" },
      { key: "bento_free_btn", value_ru: "Записаться", value_uz: "Yozilish", value_en: "Book Now" },
      { key: "bento_image_3", value_ru: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80", value_uz: "", value_en: "" },
      { key: "bento_image_4", value_ru: "https://images.unsplash.com/photo-1552693673-1bf958298935?w=800&q=80", value_uz: "", value_en: "" },
    ];
    await supabase.from("site_content").upsert(defaults, { onConflict: "key" });
    await load();
  }

  if (loading) return <div className="p-6 text-sm text-muted-foreground">Yuklanmoqda...</div>;

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Bosh sahifa kontent</h1>
          <p className="text-sm text-muted-foreground">Bento qismidagi matnlar va rasmlarni tahrirlash</p>
        </div>
        <div className="flex gap-2">
          {Object.keys(data).length === 0 && (
            <Button variant="outline" onClick={seedDefaults}>Jadval yaratish</Button>
          )}
          <Button onClick={saveAll} disabled={saving}>
            {saving ? "Saqlanmoqda..." : saved ? "✓ Saqlandi" : "Saqlash"}
          </Button>
        </div>
      </div>

      {FIELDS.map((section) => (
        <Card key={section.section}>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{section.section}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {section.items.map((item) => {
              const row = get(item.key);
              const isImage = item.type === "image";
              return (
                <div key={item.key} className="space-y-2">
                  <Label className="text-sm font-medium">{item.label}</Label>
                  {isImage ? (
                    <div className="space-y-2">
                      <Input
                        value={row.value_ru}
                        onChange={(e) => set(item.key, "value_ru", e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                      />
                      {row.value_ru && (
                        <img src={row.value_ru} alt="" className="w-32 h-20 object-cover rounded-lg" />
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <p className="text-[11px] text-muted-foreground">RU</p>
                        <Input value={row.value_ru} onChange={(e) => set(item.key, "value_ru", e.target.value)} placeholder="Русский" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] text-muted-foreground">UZ</p>
                        <Input value={row.value_uz} onChange={(e) => set(item.key, "value_uz", e.target.value)} placeholder="O'zbek" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] text-muted-foreground">EN</p>
                        <Input value={row.value_en} onChange={(e) => set(item.key, "value_en", e.target.value)} placeholder="English" />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      ))}

      <div className="pb-10">
        <Button onClick={saveAll} disabled={saving} className="w-full">
          {saving ? "Saqlanmoqda..." : saved ? "✓ Saqlandi" : "Hammasini saqlash"}
        </Button>
      </div>
    </div>
  );
}
