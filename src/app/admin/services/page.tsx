"use client";

import { useState } from "react";
import { Clock, Plus, Sparkles } from "lucide-react";
import type { Service } from "@/lib/supabase";
import {
  Button, CardGridSkeleton, Drawer, EmptyState, Field, FormSection, ImageField, LangField, PageHeader, Panel,
  Pill, SearchBox, Segmented, TextInput, formatPrice, matches, useFeedback,
} from "../_ui/kit";
import { CardGrid, ItemCard } from "../_ui/ItemCard";
import { useCrud } from "../_ui/useCrud";
import { PriceOptionsEditor, TrListEditor } from "../_ui/ListEditors";
import { mapService, type ServiceRow } from "@/lib/catalogMap";

const BRANCH_OPTIONS = [
  { value: "", label: "Silver Rain va Silver Rain Bali" },
  { value: "Silver Rain", label: "Faqat Silver Rain" },
  { value: "Silver Rain Bali", label: "Faqat Silver Rain Bali" },
  { value: "Silver Rain Ayol", label: "Faqat Silver Rain Ayol" },
];

/**
 * Older rows only hold the basic fields; the site fills the rest from the
 * built-in texts. Show those same texts in the form so saving keeps them.
 */
function withSiteDefaults(row: Partial<Service>): Partial<Service> {
  if (!row.slug) return row;
  const eff = mapService(row as unknown as ServiceRow);
  const pick = (cur: string | null | undefined, v: string) => (cur && cur.trim() ? cur : v);
  const hasLong = eff.longDescription !== eff.description;
  return {
    ...row,
    category_uz: pick(row.category_uz, eff.category.uz),
    category_en: pick(row.category_en, eff.category.en),
    duration_uz: pick(row.duration_uz, eff.duration.uz),
    duration_en: pick(row.duration_en, eff.duration.en),
    long_description_ru: pick(row.long_description_ru, hasLong ? eff.longDescription.ru : ""),
    long_description_uz: pick(row.long_description_uz, hasLong ? eff.longDescription.uz : ""),
    long_description_en: pick(row.long_description_en, hasLong ? eff.longDescription.en : ""),
    benefits: row.benefits?.length ? row.benefits : eff.benefits,
    areas: row.areas?.length ? row.areas : eff.areas,
    pricing: row.pricing?.length ? row.pricing : eff.pricing,
    branch: row.branch ?? eff.branch ?? "",
  };
}

const EMPTY: Partial<Service> = {
  slug: "", name_ru: "", name_en: "", name_uz: "",
  description_ru: "", description_en: "", description_uz: "",
  price: 0, duration: "60 / 90 мин", duration_uz: "60 / 90 daq", duration_en: "60 / 90 min",
  category_ru: "", category_uz: "", category_en: "",
  long_description_ru: "", long_description_uz: "", long_description_en: "",
  benefits: [], areas: [], pricing: [], branch: "",
  image: "", active: true, order_index: 0,
};

export default function ServicesPage() {
  const crud = useCrud<Service>("services", { column: "order_index" });
  const { toast } = useFeedback();
  const [editing, setEditing] = useState<Partial<Service> | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const categories = Array.from(new Set(crud.items.map((s) => s.category_ru).filter(Boolean)));
  const visible = crud.items.filter((s) =>
    (category === "all" || s.category_ru === category) && matches(query, s.name_ru, s.name_uz, s.name_en, s.slug, s.category_ru));
  const set = (patch: Partial<Service>) => setEditing((e) => (e ? { ...e, ...patch } : e));

  async function submit() {
    if (!editing) return;
    if (!editing.name_ru?.trim() || !editing.slug?.trim()) return toast("Nomi (RU) va slug majburiy", "error");
    if (await crud.save(editing, !editing.id)) setEditing(null);
  }

  return (
    <div>
      <PageHeader
        title="Xizmatlar"
        subtitle={`${crud.items.length} ta xizmat. Kartochkani bosing — tahrirlash oynasi ochiladi. Kalit bilan saytda ko'rsatish yoki yashirish mumkin.`}
        actions={<Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ ...EMPTY, order_index: crud.items.length })}>Yangi xizmat</Button>}
      />

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {categories.length > 1 ? (
          <Segmented
            value={category}
            onChange={setCategory}
            options={[{ value: "all", label: "Hammasi" }, ...categories.map((c) => ({ value: c, label: c }))]}
          />
        ) : <span />}
        <SearchBox value={query} onChange={setQuery} placeholder="Xizmat nomi bo'yicha" className="md:w-72" />
      </div>

      {crud.loading ? <CardGridSkeleton /> : visible.length === 0 ? (
        <Panel>
          <EmptyState
            icon={<Sparkles className="h-6 w-6" />}
            title={query ? "Hech narsa topilmadi" : "Hali xizmat qo'shilmagan"}
            action={!query && <Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ ...EMPTY })}>Birinchi xizmatni qo&apos;shish</Button>}
          />
        </Panel>
      ) : (
        <CardGrid>
          {visible.map((s) => {
            const i = crud.items.indexOf(s);
            const reorder = !query && category === "all";
            return (
              <ItemCard
                key={s.id}
                image={s.image}
                title={s.name_ru || "Nomsiz xizmat"}
                subtitle={s.description_ru}
                badge={s.category_ru ? <Pill className="bg-white/90 text-neutral-800 backdrop-blur">{s.category_ru}</Pill> : null}
                meta={<>
                  <span className="font-semibold text-neutral-900">{formatPrice(s.price)}</span>
                  {s.duration && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{s.duration}</span>}
                </>}
                active={s.active}
                onToggle={() => crud.toggleActive(s)}
                onEdit={() => setEditing(withSiteDefaults(s))}
                onDelete={() => crud.remove(s.id, `«${s.name_ru}» xizmati`)}
                onMove={reorder ? (d) => crud.move(s.id, d) : undefined}
                isFirst={i === 0}
                isLast={i === crud.items.length - 1}
              />
            );
          })}
        </CardGrid>
      )}

      <Drawer
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Xizmatni tahrirlash" : "Yangi xizmat"}
        subtitle="Saqlangandan so'ng saytda ~30 soniyada yangilanadi"
        footer={<>
          <Button variant="secondary" onClick={() => setEditing(null)}>Bekor qilish</Button>
          <Button loading={crud.saving} onClick={submit}>Saqlash</Button>
        </>}
      >
        {editing && <>
          <FormSection title="Asosiy">
            <LangField
              label="Xizmat nomi"
              values={{ ru: editing.name_ru, uz: editing.name_uz, en: editing.name_en }}
              onChange={(l, v) => set({ [`name_${l}`]: v } as Partial<Service>)}
            />
            <LangField
              label="Qisqa tavsif"
              hint="Kartochkalarda va ro'yxatlarda ko'rinadi"
              multiline
              values={{ ru: editing.description_ru, uz: editing.description_uz, en: editing.description_en }}
              onChange={(l, v) => set({ [`description_${l}`]: v } as Partial<Service>)}
            />
            <LangField
              label="To'liq tavsif"
              hint="Xizmat sahifasidagi «Xizmat haqida» bo'limi"
              multiline
              rows={6}
              values={{ ru: editing.long_description_ru, uz: editing.long_description_uz, en: editing.long_description_en }}
              onChange={(l, v) => set({ [`long_description_${l}`]: v } as Partial<Service>)}
            />
            <Field label="Filial">
              <select
                className="h-11 w-full rounded-[8px] border border-[#E4E4E4] bg-white px-3 text-sm"
                value={editing.branch ?? ""}
                onChange={(e) => set({ branch: e.target.value })}
              >
                {BRANCH_OPTIONS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
              </select>
            </Field>
          </FormSection>

          <FormSection title="Narx va davomiylik">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Narx (so'm)">
                <TextInput type="number" inputMode="numeric" value={editing.price ?? 0} onChange={(e) => set({ price: Number(e.target.value) })} />
              </Field>
              <Field label="Kategoriya (RU)" hint="Saytdagi bo'limlar shu nom bo'yicha guruhlanadi">
                <TextInput value={editing.category_ru ?? ""} list="service-categories" onChange={(e) => set({ category_ru: e.target.value })} />
                <datalist id="service-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
              </Field>
              <Field label="Slug (havola nomi)" hint="Lotin harflarida, masalan: thai-massage">
                <TextInput value={editing.slug ?? ""} onChange={(e) => set({ slug: e.target.value })} />
              </Field>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Kategoriya (UZ)"><TextInput value={editing.category_uz ?? ""} onChange={(e) => set({ category_uz: e.target.value })} /></Field>
              <Field label="Kategoriya (EN)"><TextInput value={editing.category_en ?? ""} onChange={(e) => set({ category_en: e.target.value })} /></Field>
            </div>
            <LangField
              label="Davomiyligi"
              placeholder="60 / 90 мин"
              values={{ ru: editing.duration, uz: editing.duration_uz, en: editing.duration_en }}
              onChange={(l, v) => set(l === "ru" ? { duration: v } : ({ [`duration_${l}`]: v } as Partial<Service>))}
            />
          </FormSection>

          <FormSection title="Narx variantlari" description="Masalan: 60 daqiqa — 750 000, 90 daqiqa — 1 000 000. Bo'sh qolsa, faqat asosiy narx ko'rsatiladi.">
            <PriceOptionsEditor items={editing.pricing ?? []} onChange={(pricing) => set({ pricing: pricing as Service["pricing"] })} />
          </FormSection>

          <FormSection title="Foydalari" description="Xizmat sahifasidagi ✓ ro'yxat">
            <TrListEditor label="Foyda" items={editing.benefits ?? []} onChange={(benefits) => set({ benefits })} addLabel="Foyda qo'shish" />
          </FormSection>

          <FormSection title="Zonalar" description="Masalan: butun tana, yelka, oyoqlar">
            <TrListEditor label="Zona" items={editing.areas ?? []} onChange={(areas) => set({ areas })} addLabel="Zona qo'shish" />
          </FormSection>

          <FormSection title="Rasm">
            <ImageField value={editing.image ?? ""} onChange={(v) => set({ image: v })} />
          </FormSection>
        </>}
      </Drawer>
    </div>
  );
}
