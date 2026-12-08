"use client";

import { useState } from "react";
import { Download, MapPin, Plus, Star } from "lucide-react";
import { REVIEWS } from "@/lib/data";
import { adminDb } from "@/lib/adminDb";
import { cn } from "@/lib/utils";
import {
  Avatar, Button, CardGridSkeleton, Drawer, EmptyState, Field, FormSection, PageHeader, Panel, Pill,
  LangField, SearchBox, TextInput, matches, useFeedback,
} from "../_ui/kit";
import { CardGrid, ItemCard } from "../_ui/ItemCard";
import { useCrud } from "../_ui/useCrud";

type Review = {
  id: string; name: string; city: string; rating: number; text_ru: string; text_uz: string; text_en: string; order_index: number;
  service: string; avatar: string; active: boolean; created_at: string;
};

const EMPTY: Partial<Review> = { name: "", city: "", rating: 5, text_ru: "", text_uz: "", text_en: "", service: "", avatar: "", active: true };

function Stars({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          aria-label={`${n} yulduz`}
          className={cn("disabled:cursor-default", onChange && "p-0.5")}
        >
          <Star className={cn(onChange ? "h-7 w-7" : "h-3.5 w-3.5", n <= value ? "fill-amber-400 text-amber-400" : "text-neutral-200")} />
        </button>
      ))}
    </div>
  );
}

export default function ReviewsPage() {
  const crud = useCrud<Review>("reviews", { column: "order_index" });
  const { toast } = useFeedback();
  const [editing, setEditing] = useState<Partial<Review> | null>(null);
  const [query, setQuery] = useState("");
  const [seeding, setSeeding] = useState(false);
  const set = (patch: Partial<Review>) => setEditing((e) => (e ? { ...e, ...patch } : e));
  const visible = crud.items.filter((r) => matches(query, r.name, r.city, r.service, r.text_ru));

  async function seedReviews() {
    setSeeding(true);
    const rows = REVIEWS.map((r, i) => ({
      name: r.name, city: r.city, rating: r.rating, text_ru: r.text, service: r.service, avatar: r.avatar, active: true, order_index: i,
    }));
    const { error } = await adminDb.from("reviews").insert(rows);
    toast(error ? `Yuklanmadi: ${error.message}` : "Sharhlar yuklandi", error ? "error" : "ok");
    await crud.reload();
    setSeeding(false);
  }

  async function submit() {
    if (!editing) return;
    if (!editing.name?.trim() || !editing.text_ru?.trim()) return toast("Ism va sharh matni majburiy", "error");
    const value = { ...editing, avatar: editing.avatar?.trim() || editing.name.trim()[0]?.toUpperCase() || "" };
    if (await crud.save(value, !editing.id)) setEditing(null);
  }

  return (
    <div>
      <PageHeader
        title="Sharhlar"
        subtitle="Saytda ko'rsatiladigan mijozlar sharhlari."
        actions={<>
          <SearchBox value={query} onChange={setQuery} placeholder="Ism, shahar yoki matn" className="w-full sm:w-72" />
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ ...EMPTY, order_index: crud.items.length })}>Yangi sharh</Button>
        </>}
      />

      {crud.loading ? <CardGridSkeleton /> : visible.length === 0 ? (
        <Panel>
          <EmptyState icon={<Star className="h-6 w-6" />} title={query ? "Hech narsa topilmadi" : "Sharhlar yo'q"}
            text={query ? undefined : "Saytdagi hozirgi sharhlarni bir bosishda yuklab olishingiz mumkin."}
            action={!query && <Button loading={seeding} icon={<Download className="h-4 w-4" />} onClick={seedReviews}>Saytdagi sharhlarni yuklash</Button>} />
        </Panel>
      ) : (
        <CardGrid>
          {visible.map((r) => {
            const i = crud.items.indexOf(r);
            return (
            <ItemCard
              key={r.id}
              media={
                <div className="flex items-center gap-3 rounded-[8px] bg-neutral-50 p-4">
                  <Avatar name={r.name} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{r.name}</p>
                    <p className="flex items-center gap-1 text-xs text-neutral-500"><MapPin className="h-3 w-3" />{r.city || "—"}</p>
                  </div>
                  <Stars value={r.rating} />
                </div>
              }
              title={<span className="font-normal text-neutral-700">«{r.text_ru}»</span>}
              meta={r.service ? <Pill>{r.service}</Pill> : null}
              active={r.active}
              onToggle={() => crud.toggleActive(r)}
              onEdit={() => setEditing(r)}
              onDelete={() => crud.remove(r.id, `${r.name} sharhi`)}
              onMove={!query ? (d) => crud.move(r.id, d) : undefined}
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
        title={editing?.id ? "Sharhni tahrirlash" : "Yangi sharh"}
        footer={<>
          <Button variant="secondary" onClick={() => setEditing(null)}>Bekor qilish</Button>
          <Button loading={crud.saving} onClick={submit}>Saqlash</Button>
        </>}
      >
        {editing && <>
          <FormSection title="Baho">
            <Stars value={editing.rating ?? 5} onChange={(v) => set({ rating: v })} />
          </FormSection>
          <FormSection title="Mijoz">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Ism"><TextInput value={editing.name ?? ""} placeholder="Малика Р." onChange={(e) => set({ name: e.target.value })} /></Field>
              <Field label="Shahar"><TextInput value={editing.city ?? ""} placeholder="Ташкент" onChange={(e) => set({ city: e.target.value })} /></Field>
              <Field label="Qaysi xizmat haqida"><TextInput value={editing.service ?? ""} onChange={(e) => set({ service: e.target.value })} /></Field>
              <Field label="Avatar harfi" hint="Bo'sh qolsa, ismning birinchi harfi olinadi">
                <TextInput value={editing.avatar ?? ""} maxLength={2} onChange={(e) => set({ avatar: e.target.value })} />
              </Field>
            </div>
          </FormSection>
          <FormSection title="Sharh matni" description="O'zbek va ingliz tarjimasi bo'sh qolsa, rus matni ko'rsatiladi">
            <LangField label="Matn" multiline rows={6}
              values={{ ru: editing.text_ru, uz: editing.text_uz, en: editing.text_en }}
              onChange={(l, v) => set({ [`text_${l}`]: v } as Partial<Review>)} />
          </FormSection>
        </>}
      </Drawer>
    </div>
  );
}
