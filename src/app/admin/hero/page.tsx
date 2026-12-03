"use client";

import { useState } from "react";
import { Images, Plus } from "lucide-react";
import {
  Button, CardGridSkeleton, Drawer, EmptyState, Field, FormSection, ImageField, LangField, PageHeader, Panel,
  Pill, TextInput, useFeedback,
} from "../_ui/kit";
import { CardGrid, ItemCard } from "../_ui/ItemCard";
import { useCrud } from "../_ui/useCrud";

type Slide = {
  id: string; image: string; label_ru: string;
  title_ru: string; subtitle_ru: string; title_uz: string; subtitle_uz: string; title_en: string; subtitle_en: string;
  order_index: number; active: boolean; created_at: string;
};

const EMPTY: Partial<Slide> = {
  image: "", label_ru: "", title_ru: "", subtitle_ru: "", title_uz: "", subtitle_uz: "", title_en: "", subtitle_en: "",
  order_index: 0, active: true,
};

export default function HeroPage() {
  const crud = useCrud<Slide>("hero_slides", { column: "order_index" });
  const { toast } = useFeedback();
  const [editing, setEditing] = useState<Partial<Slide> | null>(null);
  const set = (patch: Partial<Slide>) => setEditing((e) => (e ? { ...e, ...patch } : e));

  async function submit() {
    if (!editing) return;
    if (!editing.image?.trim()) return toast("Slayd uchun rasm kerak", "error");
    if (await crud.save(editing, !editing.id)) setEditing(null);
  }

  return (
    <div>
      <PageHeader
        title="Bosh slayder"
        subtitle="Saytga kirganda birinchi ko'rinadigan katta rasmlar. Birinchi kartochka — birinchi slayd."
        actions={<Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ ...EMPTY, order_index: crud.items.length })}>Yangi slayd</Button>}
      />

      {crud.loading ? <CardGridSkeleton count={3} /> : crud.items.length === 0 ? (
        <Panel>
          <EmptyState icon={<Images className="h-6 w-6" />} title="Slaydlar yo'q"
            action={<Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ ...EMPTY })}>Slayd qo&apos;shish</Button>} />
        </Panel>
      ) : (
        <CardGrid>
          {crud.items.map((s, i) => (
            <ItemCard
              key={s.id}
              media={
                <button type="button" onClick={() => setEditing(s)} className="relative block aspect-[16/10] overflow-hidden rounded-[18px] bg-neutral-200 text-left">
                  {s.image && <img src={s.image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <span className="absolute left-3 top-3"><Pill tone="dark">{i + 1}-slayd</Pill></span>
                  {!s.active && <span className="absolute right-3 top-3"><Pill className="bg-white text-neutral-800">Yashirin</Pill></span>}
                  <div className="absolute inset-x-4 bottom-4 text-white">
                    {s.label_ru && <p className="text-[10px] uppercase tracking-[0.15em] text-white/70">{s.label_ru}</p>}
                    <p className="mt-1 line-clamp-2 whitespace-pre-line text-lg font-semibold leading-tight">{s.title_ru || "Sarlavhasiz"}</p>
                  </div>
                </button>
              }
              title={s.title_ru?.split("\n")[0] || "Sarlavhasiz"}
              subtitle={s.subtitle_ru}
              active={s.active}
              onToggle={() => crud.toggleActive(s)}
              onEdit={() => setEditing(s)}
              onDelete={() => crud.remove(s.id, "Slayd")}
              onMove={(d) => crud.move(s.id, d)}
              isFirst={i === 0}
              isLast={i === crud.items.length - 1}
            />
          ))}
        </CardGrid>
      )}

      <Drawer
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Slaydni tahrirlash" : "Yangi slayd"}
        footer={<>
          <Button variant="secondary" onClick={() => setEditing(null)}>Bekor qilish</Button>
          <Button loading={crud.saving} onClick={submit}>Saqlash</Button>
        </>}
      >
        {editing && <>
          <FormSection title="Rasm">
            <ImageField hint="Gorizontal, kamida 1920px kenglikdagi rasm tavsiya etiladi" value={editing.image ?? ""} onChange={(v) => set({ image: v })} />
          </FormSection>
          <FormSection title="Matnlar">
            <Field label="Kichik yozuv (sarlavha ustida, RU)">
              <TextInput value={editing.label_ru ?? ""} placeholder="Ташкент · Wellness & Spa" onChange={(e) => set({ label_ru: e.target.value })} />
            </Field>
            <LangField label="Sarlavha" multiline rows={2} hint="Enter — yangi qatordan boshlash"
              values={{ ru: editing.title_ru, uz: editing.title_uz, en: editing.title_en }}
              onChange={(l, v) => set({ [`title_${l}`]: v } as Partial<Slide>)} />
            <LangField label="Tavsif" multiline rows={2}
              values={{ ru: editing.subtitle_ru, uz: editing.subtitle_uz, en: editing.subtitle_en }}
              onChange={(l, v) => set({ [`subtitle_${l}`]: v } as Partial<Slide>)} />
          </FormSection>
        </>}
      </Drawer>
    </div>
  );
}
