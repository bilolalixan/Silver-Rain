"use client";

import { useState } from "react";
import { Calendar, Clock, Newspaper, Plus, User } from "lucide-react";
import type { BlogPost } from "@/lib/supabase";
import {
  Button, CardGridSkeleton, Drawer, EmptyState, Field, FormSection, ImageField, LangField, PageHeader, Panel,
  Pill, SearchBox, TextArea, TextInput, formatDate, matches, useFeedback,
} from "../_ui/kit";
import { CardGrid, ItemCard } from "../_ui/ItemCard";
import { useCrud } from "../_ui/useCrud";

const emptyPost = (): Partial<BlogPost> => ({
  slug: "", title_ru: "", title_en: "", title_uz: "",
  excerpt_ru: "", body_ru: "", body_uz: "", body_en: "",
  category_ru: "Спа", author: "",
  image: "", date: new Date().toISOString().split("T")[0],
  read_time: "5 min", active: true,
});

export default function BlogPage() {
  const crud = useCrud<BlogPost>("blog_posts", { column: "date", ascending: false });
  const { toast } = useFeedback();
  const [editing, setEditing] = useState<Partial<BlogPost> | null>(null);
  const [query, setQuery] = useState("");
  const set = (patch: Partial<BlogPost>) => setEditing((e) => (e ? { ...e, ...patch } : e));
  const visible = crud.items.filter((p) => matches(query, p.title_ru, p.title_uz, p.title_en, p.slug, p.author, p.category_ru));

  async function submit() {
    if (!editing) return;
    if (!editing.title_ru?.trim() || !editing.slug?.trim()) return toast("Sarlavha (RU) va slug majburiy", "error");
    if (await crud.save(editing, !editing.id)) setEditing(null);
  }

  return (
    <div>
      <PageHeader
        title="Blog"
        subtitle="Maqolalar sanasi bo'yicha — eng yangisi birinchi."
        actions={<>
          <SearchBox value={query} onChange={setQuery} placeholder="Sarlavha yoki muallif" className="w-full sm:w-72" />
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing(emptyPost())}>Yangi maqola</Button>
        </>}
      />

      {crud.loading ? <CardGridSkeleton /> : visible.length === 0 ? (
        <Panel>
          <EmptyState icon={<Newspaper className="h-6 w-6" />} title={query ? "Hech narsa topilmadi" : "Hali maqola yo'q"}
            action={!query && <Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing(emptyPost())}>Maqola yozish</Button>} />
        </Panel>
      ) : (
        <CardGrid>
          {visible.map((p) => (
            <ItemCard
              key={p.id}
              image={p.image}
              title={p.title_ru || "Sarlavhasiz"}
              subtitle={p.excerpt_ru}
              badge={p.category_ru ? <Pill className="bg-white/90 text-neutral-800 backdrop-blur">{p.category_ru}</Pill> : null}
              meta={<>
                <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(p.date)}</span>
                {p.read_time && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{p.read_time}</span>}
                {p.author && <span className="inline-flex items-center gap-1"><User className="h-3 w-3" />{p.author}</span>}
              </>}
              active={p.active}
              onToggle={() => crud.toggleActive(p)}
              onEdit={() => setEditing(p)}
              onDelete={() => crud.remove(p.id, `«${p.title_ru}» maqolasi`)}
            />
          ))}
        </CardGrid>
      )}

      <Drawer
        open={!!editing}
        onClose={() => setEditing(null)}
        wide
        title={editing?.id ? "Maqolani tahrirlash" : "Yangi maqola"}
        footer={<>
          <Button variant="secondary" onClick={() => setEditing(null)}>Bekor qilish</Button>
          <Button loading={crud.saving} onClick={submit}>Saqlash</Button>
        </>}
      >
        {editing && <>
          <FormSection title="Sarlavha va matn">
            <LangField label="Sarlavha" values={{ ru: editing.title_ru, uz: editing.title_uz, en: editing.title_en }}
              onChange={(l, v) => set({ [`title_${l}`]: v } as Partial<BlogPost>)} />
            <Field label="Qisqa tavsif (RU)" hint="Ro'yxatda sarlavha ostida chiqadi">
              <TextArea rows={2} value={editing.excerpt_ru ?? ""} onChange={(e) => set({ excerpt_ru: e.target.value })} />
            </Field>
            <LangField label="Maqola matni" multiline rows={12} hint="Bo'sh qator — yangi xatboshi"
              values={{ ru: editing.body_ru, uz: editing.body_uz, en: editing.body_en }}
              onChange={(l, v) => set({ [`body_${l}`]: v } as Partial<BlogPost>)} />
          </FormSection>

          <FormSection title="Ma'lumotlar">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Sana"><TextInput type="date" value={editing.date ?? ""} onChange={(e) => set({ date: e.target.value })} /></Field>
              <Field label="O'qish vaqti"><TextInput value={editing.read_time ?? ""} placeholder="5 min" onChange={(e) => set({ read_time: e.target.value })} /></Field>
              <Field label="Kategoriya"><TextInput value={editing.category_ru ?? ""} placeholder="Спа" onChange={(e) => set({ category_ru: e.target.value })} /></Field>
              <Field label="Muallif"><TextInput value={editing.author ?? ""} onChange={(e) => set({ author: e.target.value })} /></Field>
              <Field label="Slug (havola nomi)" hint="Lotin harflarida, masalan: spa-benefits" className="sm:col-span-2">
                <TextInput value={editing.slug ?? ""} onChange={(e) => set({ slug: e.target.value })} />
              </Field>
            </div>
          </FormSection>

          <FormSection title="Muqova rasmi">
            <ImageField value={editing.image ?? ""} onChange={(v) => set({ image: v })} />
          </FormSection>
        </>}
      </Drawer>
    </div>
  );
}
