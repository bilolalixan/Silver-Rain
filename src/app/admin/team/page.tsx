"use client";

import { useState } from "react";
import { Download, Plus, Users } from "lucide-react";
import { TEAM } from "@/lib/data";
import { adminDb } from "@/lib/adminDb";
import {
  Button, CardGridSkeleton, Drawer, EmptyState, Field, FormSection, ImageField, PageHeader, Panel,
  TextArea, TextInput, useFeedback,
} from "../_ui/kit";
import { CardGrid, ItemCard } from "../_ui/ItemCard";
import { useCrud } from "../_ui/useCrud";

type Member = {
  id: string; name: string; role_ru: string; experience_ru: string; bio_ru: string;
  image: string; order_index: number; active: boolean; created_at: string;
};

const EMPTY: Partial<Member> = { name: "", role_ru: "", experience_ru: "", bio_ru: "", image: "", order_index: 0, active: true };

export default function TeamPage() {
  const crud = useCrud<Member>("team_members", { column: "order_index" });
  const { toast } = useFeedback();
  const [editing, setEditing] = useState<Partial<Member> | null>(null);
  const [seeding, setSeeding] = useState(false);
  const set = (patch: Partial<Member>) => setEditing((e) => (e ? { ...e, ...patch } : e));

  async function seedTeam() {
    setSeeding(true);
    const rows = TEAM.map((m, i) => ({
      name: m.name, role_ru: m.role.ru, experience_ru: m.experience.ru, bio_ru: m.bio.ru,
      image: m.image, order_index: i, active: true,
    }));
    const { error } = await adminDb.from("team_members").upsert(rows, { onConflict: "name" });
    toast(error ? `Yuklanmadi: ${error.message}` : "Jamoa yuklandi", error ? "error" : "ok");
    await crud.reload();
    setSeeding(false);
  }

  async function submit() {
    if (!editing) return;
    if (!editing.name?.trim()) return toast("Ism majburiy", "error");
    if (await crud.save(editing, !editing.id)) setEditing(null);
  }

  return (
    <div>
      <PageHeader
        title="Jamoa"
        subtitle="Saytdagi mutaxassislar. Tartibni strelkalar bilan o'zgartiring."
        actions={<Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ ...EMPTY, order_index: crud.items.length })}>Yangi mutaxassis</Button>}
      />

      {crud.loading ? <CardGridSkeleton count={8} /> : crud.items.length === 0 ? (
        <Panel>
          <EmptyState icon={<Users className="h-6 w-6" />} title="Jamoa ro'yxati bo'sh" text="Saytdagi hozirgi jamoani bir bosishda yuklab olishingiz mumkin."
            action={<Button loading={seeding} icon={<Download className="h-4 w-4" />} onClick={seedTeam}>Saytdagi jamoani yuklash</Button>} />
        </Panel>
      ) : (
        <CardGrid cols={4}>
          {crud.items.map((m, i) => (
            <ItemCard
              key={m.id}
              image={m.image}
              imageClass="aspect-[4/5]"
              title={m.name}
              subtitle={m.role_ru}
              meta={m.experience_ru ? <span>{m.experience_ru}</span> : null}
              active={m.active}
              onToggle={() => crud.toggleActive(m)}
              onEdit={() => setEditing(m)}
              onDelete={() => crud.remove(m.id, m.name)}
              onMove={(d) => crud.move(m.id, d)}
              isFirst={i === 0}
              isLast={i === crud.items.length - 1}
            />
          ))}
        </CardGrid>
      )}

      <Drawer
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Mutaxassisni tahrirlash" : "Yangi mutaxassis"}
        footer={<>
          <Button variant="secondary" onClick={() => setEditing(null)}>Bekor qilish</Button>
          <Button loading={crud.saving} onClick={submit}>Saqlash</Button>
        </>}
      >
        {editing && <>
          <FormSection title="Ma'lumot">
            <Field label="Ism familiya"><TextInput value={editing.name ?? ""} onChange={(e) => set({ name: e.target.value })} /></Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Lavozim (RU)"><TextInput value={editing.role_ru ?? ""} placeholder="Массажист" onChange={(e) => set({ role_ru: e.target.value })} /></Field>
              <Field label="Tajriba (RU)"><TextInput value={editing.experience_ru ?? ""} placeholder="8 лет опыта" onChange={(e) => set({ experience_ru: e.target.value })} /></Field>
            </div>
            <Field label="Qisqacha bio (RU)"><TextArea rows={4} value={editing.bio_ru ?? ""} onChange={(e) => set({ bio_ru: e.target.value })} /></Field>
          </FormSection>
          <FormSection title="Foto">
            <ImageField label="Foto" aspect="aspect-[4/5] max-w-[240px]" value={editing.image ?? ""} onChange={(v) => set({ image: v })} />
          </FormSection>
        </>}
      </Drawer>
    </div>
  );
}
