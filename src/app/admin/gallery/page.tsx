"use client";

import { useState } from "react";
import { GalleryHorizontalEnd, Plus } from "lucide-react";
import {
  Button, CardGridSkeleton, Drawer, EmptyState, Field, FormSection, ImageField, PageHeader, Panel, Pill,
  Segmented, TextInput, UploadButton, useFeedback,
} from "../_ui/kit";
import { adminDb } from "@/lib/adminDb";
import { CardGrid, ItemCard } from "../_ui/ItemCard";
import { useCrud } from "../_ui/useCrud";

type Photo = { id: string; image: string; alt_ru: string; branch: string; order_index: number; active: boolean; created_at: string };

const EMPTY: Partial<Photo> = { image: "", alt_ru: "", branch: "Silver Rain", order_index: 0, active: true };

export default function GalleryPage() {
  const crud = useCrud<Photo>("gallery_photos", { column: "order_index" });
  const { toast } = useFeedback();
  const [editing, setEditing] = useState<Partial<Photo> | null>(null);
  const [branch, setBranch] = useState("all");
  const set = (patch: Partial<Photo>) => setEditing((e) => (e ? { ...e, ...patch } : e));

  const branches = Array.from(new Set(crud.items.map((p) => p.branch).filter(Boolean)));
  const visible = crud.items.filter((p) => branch === "all" || p.branch === branch);

  /** Bulk upload: every chosen photo becomes a visible gallery item at the end of the list. */
  async function addUploaded(urls: string[]) {
    const target = branch === "all" ? (EMPTY.branch as string) : branch;
    const rows = urls.map((image, i) => ({ image, alt_ru: "", branch: target, active: true, order_index: crud.items.length + i }));
    const { error } = await adminDb.from("gallery_photos").insert(rows);
    if (error) return toast(`Saqlanmadi: ${error.message}`, "error");
    await crud.reload();
  }

  async function submit() {
    if (!editing) return;
    if (!editing.image?.trim()) return toast("Avval rasm yuklang", "error");
    if (await crud.save(editing, !editing.id)) setEditing(null);
  }

  return (
    <div>
      <PageHeader
        title="Galereya"
        subtitle="Interyer va muhit rasmlari. Filial bo'yicha saralanadi."
        actions={<>
          <UploadButton multiple onUploaded={addUploaded}>Bir nechta rasm yuklash</UploadButton>
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ ...EMPTY, order_index: crud.items.length })}>Rasm qo&apos;shish</Button>
        </>}
      />

      {branches.length > 1 && (
        <div className="mb-5">
          <Segmented
            value={branch}
            onChange={setBranch}
            options={[{ value: "all", label: "Hammasi", count: crud.items.length },
              ...branches.map((b) => ({ value: b, label: b, count: crud.items.filter((p) => p.branch === b).length }))]}
          />
        </div>
      )}

      {crud.loading ? <CardGridSkeleton count={8} /> : visible.length === 0 ? (
        <Panel>
          <EmptyState icon={<GalleryHorizontalEnd className="h-6 w-6" />} title="Rasmlar yo'q"
            action={<Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ ...EMPTY })}>Rasm qo&apos;shish</Button>} />
        </Panel>
      ) : (
        <CardGrid cols={4}>
          {visible.map((p) => {
            const i = crud.items.indexOf(p);
            return (
              <ItemCard
                key={p.id}
                image={p.image}
                imageClass="aspect-square"
                title={p.alt_ru || <span className="text-neutral-400">Tavsifsiz rasm</span>}
                badge={p.branch ? <Pill className="bg-white/90 text-neutral-800 backdrop-blur">{p.branch}</Pill> : null}
                active={p.active}
                onToggle={() => crud.toggleActive(p)}
                onEdit={() => setEditing(p)}
                onDelete={() => crud.remove(p.id, "Rasm")}
                onMove={branch === "all" ? (d) => crud.move(p.id, d) : undefined}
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
        title={editing?.id ? "Rasmni tahrirlash" : "Yangi rasm"}
        footer={<>
          <Button variant="secondary" onClick={() => setEditing(null)}>Bekor qilish</Button>
          <Button loading={crud.saving} onClick={submit}>Saqlash</Button>
        </>}
      >
        {editing && <>
          <FormSection title="Rasm">
            <ImageField aspect="aspect-[4/3]" value={editing.image ?? ""} onChange={(v) => set({ image: v })} />
          </FormSection>
          <FormSection title="Ma'lumot">
            <Field label="Tasvir (rasm ustida chiqadigan yozuv)"><TextInput value={editing.alt_ru ?? ""} onChange={(e) => set({ alt_ru: e.target.value })} /></Field>
            <Field label="Filial" hint="Saytdagi filtr shu nom bo'yicha ishlaydi">
              <TextInput value={editing.branch ?? ""} list="gallery-branches" onChange={(e) => set({ branch: e.target.value })} />
              <datalist id="gallery-branches">{branches.map((b) => <option key={b} value={b} />)}</datalist>
            </Field>
          </FormSection>
        </>}
      </Drawer>
    </div>
  );
}
