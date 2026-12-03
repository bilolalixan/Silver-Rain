"use client";

import { useState } from "react";
import { Clock, Package as PackageIcon, Plus } from "lucide-react";
import type { Package } from "@/lib/supabase";
import {
  Button, CardGridSkeleton, Drawer, EmptyState, Field, FormSection, ImageField, LangField, PageHeader, Panel,
  Pill, TextInput, formatPrice, useFeedback,
} from "../_ui/kit";
import { CardGrid, ItemCard } from "../_ui/ItemCard";
import { useCrud } from "../_ui/useCrud";

const EMPTY: Partial<Package> = {
  id: "", name_ru: "", name_en: "", name_uz: "",
  description_ru: "", description_en: "", description_uz: "",
  price: 0, duration: "", image: "", badge: "", active: true,
};

export default function PackagesPage() {
  const crud = useCrud<Package>("packages", { column: "price" });
  const { toast } = useFeedback();
  const [editing, setEditing] = useState<{ value: Partial<Package>; isNew: boolean } | null>(null);
  const set = (patch: Partial<Package>) => setEditing((e) => (e ? { ...e, value: { ...e.value, ...patch } } : e));

  async function submit() {
    if (!editing) return;
    const v = editing.value;
    if (!v.id?.trim() || !v.name_ru?.trim()) return toast("ID va nomi (RU) majburiy", "error");
    if (editing.isNew && crud.items.some((p) => p.id === v.id)) return toast("Bu ID band — boshqasini yozing", "error");
    if (await crud.save(v, editing.isNew)) setEditing(null);
  }

  return (
    <div>
      <PageHeader
        title="Paketlar"
        subtitle="SPA dasturlari va sovg'a paketlari. Narx bo'yicha tartiblangan."
        actions={<Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ value: { ...EMPTY }, isNew: true })}>Yangi paket</Button>}
      />

      {crud.loading ? <CardGridSkeleton /> : crud.items.length === 0 ? (
        <Panel>
          <EmptyState icon={<PackageIcon className="h-6 w-6" />} title="Hali paket qo'shilmagan"
            action={<Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ value: { ...EMPTY }, isNew: true })}>Paket qo&apos;shish</Button>} />
        </Panel>
      ) : (
        <CardGrid>
          {crud.items.map((p) => (
            <ItemCard
              key={p.id}
              image={p.image}
              title={p.name_ru || p.id}
              subtitle={p.description_ru}
              badge={p.badge ? <Pill tone="dark">{p.badge}</Pill> : null}
              meta={<>
                <span className="font-semibold text-neutral-900">{formatPrice(p.price)}</span>
                {p.duration && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{p.duration}</span>}
              </>}
              active={p.active}
              onToggle={() => crud.toggleActive(p)}
              onEdit={() => setEditing({ value: p, isNew: false })}
              onDelete={() => crud.remove(p.id, `«${p.name_ru}» paketi`)}
            />
          ))}
        </CardGrid>
      )}

      <Drawer
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.isNew ? "Yangi paket" : "Paketni tahrirlash"}
        footer={<>
          <Button variant="secondary" onClick={() => setEditing(null)}>Bekor qilish</Button>
          <Button loading={crud.saving} onClick={submit}>Saqlash</Button>
        </>}
      >
        {editing && <>
          <FormSection title="Asosiy">
            <LangField label="Paket nomi" values={{ ru: editing.value.name_ru, uz: editing.value.name_uz, en: editing.value.name_en }}
              onChange={(l, v) => set({ [`name_${l}`]: v } as Partial<Package>)} />
            <LangField label="Tavsif" multiline values={{ ru: editing.value.description_ru, uz: editing.value.description_uz, en: editing.value.description_en }}
              onChange={(l, v) => set({ [`description_${l}`]: v } as Partial<Package>)} />
          </FormSection>
          <FormSection title="Narx va belgilar">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Narx (so'm)">
                <TextInput type="number" inputMode="numeric" value={editing.value.price ?? 0} onChange={(e) => set({ price: Number(e.target.value) })} />
              </Field>
              <Field label="Davomiyligi">
                <TextInput value={editing.value.duration ?? ""} placeholder="3 soat" onChange={(e) => set({ duration: e.target.value })} />
              </Field>
              <Field label="Belgi (badge)" hint="Masalan: Хит, Новинка">
                <TextInput value={editing.value.badge ?? ""} onChange={(e) => set({ badge: e.target.value })} />
              </Field>
              <Field label="ID" hint={editing.isNew ? "Lotin harflarida, masalan: gold" : "ID ni o'zgartirib bo'lmaydi"}>
                <TextInput value={editing.value.id ?? ""} disabled={!editing.isNew} onChange={(e) => set({ id: e.target.value })} />
              </Field>
            </div>
          </FormSection>
          <FormSection title="Rasm">
            <ImageField value={editing.value.image ?? ""} onChange={(v) => set({ image: v })} />
          </FormSection>
        </>}
      </Drawer>
    </div>
  );
}
