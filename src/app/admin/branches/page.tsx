"use client";

import { useState } from "react";
import { Clock, ExternalLink, MapPin, Phone, Plus, Trash2 } from "lucide-react";
import {
  Button, CardGridSkeleton, Drawer, EmptyState, Field, FormSection, IconButton, LangField, PageHeader, Panel,
  TextInput, Thumb, UploadButton, useFeedback,
} from "../_ui/kit";
import { CardGrid, ItemCard } from "../_ui/ItemCard";
import { useCrud } from "../_ui/useCrud";

type DbBranch = {
  id: string; slug: string; name: string;
  address_ru: string; address_uz: string; address_en: string;
  landmark_ru: string; landmark_uz: string; landmark_en: string;
  phone: string;
  hours_ru: string; hours_uz: string; hours_en: string;
  lat: number; lng: number;
  telegram: string; whatsapp: string;
  photos: string[];
  order_index: number; active: boolean; created_at: string;
};

const EMPTY: Partial<DbBranch> = {
  slug: "", name: "",
  address_ru: "", address_uz: "", address_en: "",
  landmark_ru: "", landmark_uz: "", landmark_en: "",
  phone: "",
  hours_ru: "Ежедневно: 11:00–23:00", hours_uz: "Har kuni: 11:00–23:00", hours_en: "Daily: 11:00–23:00",
  lat: 41.3, lng: 69.3, telegram: "", whatsapp: "", photos: [], order_index: 0, active: true,
};

export default function BranchesPage() {
  const crud = useCrud<DbBranch>("branches", { column: "order_index" });
  const { toast } = useFeedback();
  const [editing, setEditing] = useState<Partial<DbBranch> | null>(null);
  const [newPhoto, setNewPhoto] = useState("");
  const set = (patch: Partial<DbBranch>) => setEditing((e) => (e ? { ...e, ...patch } : e));
  const photos = editing?.photos ?? [];

  function addPhoto() {
    const url = newPhoto.trim();
    if (!url) return;
    set({ photos: [...photos, url] });
    setNewPhoto("");
  }

  async function submit() {
    if (!editing) return;
    if (!editing.name?.trim() || !editing.slug?.trim()) return toast("Nomi va slug majburiy", "error");
    const extra = newPhoto.trim();
    const value = { ...editing, photos: extra ? [...photos, extra] : photos };
    if (await crud.save(value, !editing.id)) {
      setEditing(null);
      setNewPhoto("");
    }
  }

  return (
    <div>
      <PageHeader
        title="Filiallar"
        subtitle="Manzil, telefon, ish vaqti va rasmlar. «Biz haqimizda» va «Kontaktlar» sahifalarida ko'rinadi."
        actions={<Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ ...EMPTY, order_index: crud.items.length })}>Yangi filial</Button>}
      />

      {crud.loading ? <CardGridSkeleton count={3} /> : crud.items.length === 0 ? (
        <Panel>
          <EmptyState icon={<MapPin className="h-6 w-6" />} title="Filiallar yo'q"
            action={<Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ ...EMPTY })}>Filial qo&apos;shish</Button>} />
        </Panel>
      ) : (
        <CardGrid>
          {crud.items.map((b, i) => (
            <ItemCard
              key={b.id}
              image={b.photos?.[0] ?? ""}
              title={b.name || "Nomsiz filial"}
              subtitle={b.address_ru}
              meta={<>
                {b.phone && <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" />{b.phone}</span>}
                {b.hours_ru && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{b.hours_ru}</span>}
                <span>{b.photos?.length ?? 0} ta rasm</span>
              </>}
              active={b.active}
              onToggle={() => crud.toggleActive(b)}
              onEdit={() => { setEditing(b); setNewPhoto(""); }}
              onDelete={() => crud.remove(b.id, `«${b.name}» filiali`)}
              onMove={(d) => crud.move(b.id, d)}
              isFirst={i === 0}
              isLast={i === crud.items.length - 1}
            />
          ))}
        </CardGrid>
      )}

      <Drawer
        open={!!editing}
        onClose={() => setEditing(null)}
        wide
        title={editing?.id ? "Filialni tahrirlash" : "Yangi filial"}
        footer={<>
          <Button variant="secondary" onClick={() => setEditing(null)}>Bekor qilish</Button>
          <Button loading={crud.saving} onClick={submit}>Saqlash</Button>
        </>}
      >
        {editing && <>
          <FormSection title="Asosiy">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nomi"><TextInput value={editing.name ?? ""} placeholder="Silver Rain" onChange={(e) => set({ name: e.target.value })} /></Field>
              <Field label="Slug" hint="Lotin harflarida, masalan: silver-rain"><TextInput value={editing.slug ?? ""} onChange={(e) => set({ slug: e.target.value })} /></Field>
            </div>
          </FormSection>

          <FormSection title="Aloqa">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Telefon"><TextInput value={editing.phone ?? ""} placeholder="+998 71 200-11-22" onChange={(e) => set({ phone: e.target.value })} /></Field>
              <Field label="Telegram havolasi"><TextInput value={editing.telegram ?? ""} placeholder="https://t.me/..." onChange={(e) => set({ telegram: e.target.value })} /></Field>
              <Field label="WhatsApp havolasi"><TextInput value={editing.whatsapp ?? ""} placeholder="https://wa.me/..." onChange={(e) => set({ whatsapp: e.target.value })} /></Field>
            </div>
          </FormSection>

          <FormSection title="Manzil va ish vaqti">
            <LangField label="Manzil" values={{ ru: editing.address_ru, uz: editing.address_uz, en: editing.address_en }}
              onChange={(l, v) => set({ [`address_${l}`]: v } as Partial<DbBranch>)} />
            <LangField label="Mo'ljal" placeholder="Masalan: AQSh elchixonasi yaqinida" values={{ ru: editing.landmark_ru, uz: editing.landmark_uz, en: editing.landmark_en }}
              onChange={(l, v) => set({ [`landmark_${l}`]: v } as Partial<DbBranch>)} />
            <LangField label="Ish vaqti" values={{ ru: editing.hours_ru, uz: editing.hours_uz, en: editing.hours_en }}
              onChange={(l, v) => set({ [`hours_${l}`]: v } as Partial<DbBranch>)} />
          </FormSection>

          <FormSection title="Xaritadagi joylashuv" description="Google Maps'da joyni o'ng tugma bilan bosing — koordinatalar chiqadi">
            <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <Field label="Kenglik (lat)"><TextInput type="number" step="any" value={editing.lat ?? 0} onChange={(e) => set({ lat: Number(e.target.value) })} /></Field>
              <Field label="Uzunlik (lng)"><TextInput type="number" step="any" value={editing.lng ?? 0} onChange={(e) => set({ lng: Number(e.target.value) })} /></Field>
              <a
                href={`https://www.google.com/maps?q=${editing.lat},${editing.lng}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-black/[0.08] px-4 text-sm font-medium hover:bg-neutral-50"
              >
                <ExternalLink className="h-4 w-4" /> Xaritada tekshirish
              </a>
            </div>
          </FormSection>

          <FormSection title={`Rasmlar (${photos.length})`} description="Birinchi rasm — asosiy rasm">
            {photos.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((url, i) => (
                  <div key={`${url}-${i}`} className="group relative">
                    <Thumb src={url} className="aspect-[4/3] w-full rounded-2xl" />
                    {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] font-medium text-white">Asosiy</span>}
                    <div className="absolute right-2 top-2 flex gap-1">
                      {i > 0 && (
                        <button type="button" onClick={() => set({ photos: [url, ...photos.filter((_, j) => j !== i)] })}
                          className="rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium shadow-sm">Asosiy qilish</button>
                      )}
                      <IconButton label="Olib tashlash" className="h-7 w-7" onClick={() => set({ photos: photos.filter((_, j) => j !== i) })}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </IconButton>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <UploadButton multiple onUploaded={(urls) => set({ photos: [...photos, ...urls] })}>
              Kompyuterdan rasm yuklash
            </UploadButton>
            <div className="flex gap-2">
              <TextInput value={newPhoto} placeholder="Yoki rasm havolasi (https://...)" onChange={(e) => setNewPhoto(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addPhoto(); } }} />
              <Button variant="secondary" icon={<Plus className="h-4 w-4" />} onClick={addPhoto} className="h-11">Qo&apos;shish</Button>
            </div>
          </FormSection>
        </>}
      </Drawer>
    </div>
  );
}
