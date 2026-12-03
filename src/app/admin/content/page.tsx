"use client";

import { useEffect, useMemo, useState } from "react";
import { Save, Type } from "lucide-react";
import { adminDb as supabase } from "@/lib/adminDb";
import { cn } from "@/lib/utils";
import {
  Button, EmptyState, Field, ImageField, LangField, PageHeader, Panel, PanelHeader, Skeleton, TextInput, useFeedback,
} from "../_ui/kit";

type Row = { key: string; value_ru: string; value_uz: string; value_en: string };

const FIELDS: { section: string; items: { key: string; label: string; type?: "image" | "text"; multilang?: boolean }[] }[] = [
  {
    section: "Sayt sozlamalari (SEO & Branding)",
    items: [
      { key: "favicon_url", label: "Favicon URL (.ico yoki .png, 32x32)", type: "image" },
      { key: "site_name", label: "Sayt nomi (brauzer tabida)" },
      { key: "meta_title", label: "Sahifa sarlavhasi (Google da ko'rinadigan)" },
      { key: "meta_description", label: "Tavsif (Google qidiruvda ko'rinadigan)" },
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
    section: "'O nas' sahifasi — Hero qism",
    items: [
      { key: "about_hero_image", label: "Fon rasmi URL", type: "image" },
      { key: "about_hero_label", label: "Kichik yorliq (masalan: О НАС)", multilang: true },
      { key: "about_hero_title", label: "Sarlavha (masalan: История Silver Rain)", multilang: true },
      { key: "about_hero_desc", label: "Tavsif matni", multilang: true },
      { key: "about_hero_btn", label: "Tugma matni (masalan: Записаться)", multilang: true },
    ],
  },
  {
    section: "Ko'p so'raladigan savollar (FAQ)",
    items: [
      { key: "faq_image", label: "Chapdagi rasm URL", type: "image" },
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

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function ContentPage() {
  const { toast } = useFeedback();
  const [data, setData] = useState<Record<string, Row>>({});
  const [saved, setSavedData] = useState<Record<string, Row>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState(slug(FIELDS[0].section));

  async function load() {
    setLoading(true);
    const { data: rows, error } = await supabase.from("site_content").select("*");
    if (error) toast(`Yuklab bo'lmadi: ${error.message}`, "error");
    const map: Record<string, Row> = {};
    for (const r of (rows as Row[]) ?? []) map[r.key] = r;
    setData(map);
    setSavedData(map);
    setLoading(false);
  }

  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps -- initial fetch
  useEffect(() => { load(); }, []);

  const dirtyKeys = useMemo(
    () => Object.keys(data).filter((k) => JSON.stringify(data[k]) !== JSON.stringify(saved[k])),
    [data, saved],
  );

  // Warn before leaving the page with unsaved edits.
  useEffect(() => {
    if (!dirtyKeys.length) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirtyKeys.length]);

  function get(key: string): Row {
    return data[key] ?? { key, value_ru: "", value_uz: "", value_en: "" };
  }

  function set(key: string, field: "value_ru" | "value_uz" | "value_en", val: string) {
    setData((prev) => ({ ...prev, [key]: { ...(prev[key] ?? { key, value_ru: "", value_uz: "", value_en: "" }), [field]: val } }));
  }

  async function saveAll() {
    const rows = dirtyKeys.map((k) => data[k]);
    if (!rows.length) return;
    setSaving(true);
    const { error } = await supabase.from("site_content").upsert(rows, { onConflict: "key" });
    setSaving(false);
    if (error) return toast(`Saqlanmadi: ${error.message}`, "error");
    setSavedData(data);
    toast(`${rows.length} ta o'zgarish saqlandi`);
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
    const { error } = await supabase.from("site_content").upsert(defaults, { onConflict: "key" });
    if (error) return toast(`Yaratilmadi: ${error.message}`, "error");
    toast("Boshlang'ich matnlar yaratildi");
    await load();
  }

  function scrollTo(section: string) {
    setActiveSection(slug(section));
    document.getElementById(slug(section))?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="pb-28">
      <PageHeader
        title="Matnlar va SEO"
        subtitle="Bosh sahifa bloklari, «Biz haqimizda», FAQ va Google'da ko'rinadigan ma'lumotlar. Har bir matn RU / UZ / EN tillarida."
        actions={Object.keys(data).length === 0 && !loading
          ? <Button variant="secondary" onClick={seedDefaults}>Boshlang&apos;ich matnlarni yaratish</Button>
          : undefined}
      />

      {loading ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-[24px]" />)}</div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          <nav className="hidden lg:block">
            <div className="sticky top-8 space-y-0.5">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-400">Bo&apos;limlar</p>
              {FIELDS.map((s) => {
                const dirty = s.items.some((i) => dirtyKeys.includes(i.key));
                return (
                  <button
                    key={s.section}
                    type="button"
                    onClick={() => scrollTo(s.section)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[13px] transition-colors",
                      activeSection === slug(s.section) ? "bg-white font-medium text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-900",
                    )}
                  >
                    <span className="flex-1">{s.section}</span>
                    {dirty && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />}
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="space-y-4">
            {Object.keys(data).length === 0 && (
              <Panel><EmptyState icon={<Type className="h-6 w-6" />} title="Matnlar hali yaratilmagan" text="Tepadagi tugma orqali boshlang'ich matnlarni yarating." /></Panel>
            )}
            {FIELDS.map((section) => (
              <Panel key={section.section} id={slug(section.section)} className="scroll-mt-8">
                <PanelHeader title={section.section} />
                <div className="space-y-5 px-5 pb-6">
                  {section.items.map((item) => {
                    const row = get(item.key);
                    if (item.type === "image") {
                      return (
                        <ImageField key={item.key} label={item.label} compact
                          value={row.value_ru} onChange={(v) => set(item.key, "value_ru", v)} />
                      );
                    }
                    if (item.multilang === false) {
                      return (
                        <Field key={item.key} label={item.label}>
                          <TextInput value={row.value_ru} onChange={(e) => set(item.key, "value_ru", e.target.value)} />
                        </Field>
                      );
                    }
                    const long = /_a$|desc/.test(item.key);
                    return (
                      <LangField
                        key={item.key}
                        label={item.label}
                        multiline={long}
                        rows={long ? 3 : undefined}
                        values={{ ru: row.value_ru, uz: row.value_uz, en: row.value_en }}
                        onChange={(l, v) => set(item.key, `value_${l}` as "value_ru", v)}
                      />
                    );
                  })}
                </div>
              </Panel>
            ))}
          </div>
        </div>
      )}

      <div className={cn(
        "fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 transition-all duration-300 lg:pl-[264px]",
        dirtyKeys.length ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}>
        <div className="flex items-center gap-3 rounded-full bg-neutral-900 py-2 pl-5 pr-2 text-white shadow-2xl">
          <span className="text-sm">{dirtyKeys.length} ta saqlanmagan o&apos;zgarish</span>
          <button type="button" onClick={() => setData(saved)} className="h-9 rounded-full px-3 text-sm text-white/70 hover:text-white">Bekor</button>
          <Button loading={saving} onClick={saveAll} icon={<Save className="h-4 w-4" />} className="bg-white text-neutral-900 hover:bg-neutral-100">
            Saqlash
          </Button>
        </div>
      </div>
    </div>
  );
}
