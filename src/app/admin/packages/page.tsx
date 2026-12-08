"use client";

import { useState } from "react";
import { Clock, Package as PackageIcon, Plus } from "lucide-react";
import type { Package } from "@/lib/supabase";
import {
  Button, CardGridSkeleton, Drawer, EmptyState, Field, FormSection, ImageField, LangField, PageHeader, Panel,
  Pill, Segmented, TextInput, Toggle, formatPrice, useFeedback,
} from "../_ui/kit";
import { CardGrid, ItemCard } from "../_ui/ItemCard";
import { useCrud } from "../_ui/useCrud";
import { PriceOptionsEditor, TrListEditor } from "../_ui/ListEditors";
import { mapPackage, type PackageRow } from "@/lib/catalogMap";

const BRANCHES = ["Silver Rain", "Silver Rain Bali", "Silver Rain Ayol"];

/** Older rows only hold the basic fields; show the texts the site falls back to, so saving keeps them. */
function withSiteDefaults(row: Partial<Package>): Partial<Package> {
  if (!row.id) return row;
  const eff = mapPackage(row as unknown as PackageRow);
  const pick = (cur: string | null | undefined, v: string) => (cur && cur.trim() ? cur : v);
  return {
    ...row,
    subtitle: pick(row.subtitle, eff.subtitle),
    branch: pick(row.branch, eff.branch),
    duration_uz: pick(row.duration_uz, eff.duration.uz),
    duration_en: pick(row.duration_en, eff.duration.en),
    extra_ru: pick(row.extra_ru, eff.extra.ru),
    extra_uz: pick(row.extra_uz, eff.extra.uz),
    extra_en: pick(row.extra_en, eff.extra.en),
    services: row.services?.length ? row.services : eff.services,
    options: row.options?.length ? row.options : eff.options,
  };
}

const EMPTY: Partial<Package> = {
  id: "", name_ru: "", name_en: "", name_uz: "",
  description_ru: "", description_en: "", description_uz: "",
  price: 0, duration: "", duration_uz: "", duration_en: "", image: "", badge: "", active: true,
  subtitle: "", branch: "Silver Rain", popular: false, services: [], options: [],
  extra_ru: "", extra_uz: "", extra_en: "", order_index: 0, seasonal: false,
};

const SEASONAL = "seasonal";

export default function PackagesPage() {
  const crud = useCrud<Package>("packages", { column: "order_index" });
  const [branch, setBranch] = useState("all");
  const visible = crud.items.filter((p) =>
    branch === "all" || (branch === SEASONAL ? p.seasonal : p.branch === branch));
  const seasonal = crud.items.filter((p) => p.seasonal);
  const seasonOn = seasonal.some((p) => p.active);

  /** Show or hide every New Year package at once. */
  async function setSeason(on: boolean) {
    for (const p of seasonal) if (p.active !== on) await crud.patch(p.id, { active: on });
    toast(on ? "Yangi yil paketlari saytda ko'rinadi" : "Yangi yil paketlari saytdan yashirildi");
  }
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
        subtitle="SPA paketlari filiallar bo'yicha. Strelkalar bilan saytdagi tartibni o'zgartiring."
        actions={<Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ value: { ...EMPTY, order_index: crud.items.length }, isNew: true })}>Yangi paket</Button>}
      />

      <div className="mb-5">
        <Segmented value={branch} onChange={setBranch}
          options={[
            { value: "all", label: "Hammasi" },
            ...BRANCHES.map((b) => ({ value: b, label: b })),
            ...(seasonal.length ? [{ value: SEASONAL, label: "Yangi yil" }] : []),
          ]} />
      </div>

      {seasonal.length > 0 && (
        <Panel className="mb-5">
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-neutral-900">Yangi yil paketlari</p>
              <p className="text-sm text-neutral-500">
                {seasonOn
                  ? "Saytda ko'rinadi: bron sahifasida «Новогодние» bo'limi va sertifikat tavsiyalarida."
                  : "Saytdan yashirilgan. Bayram mavsumida qayta yoqing."}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Toggle checked={seasonOn} onChange={setSeason} label="Yangi yil paketlari" />
              <span className="text-sm text-neutral-700">{seasonOn ? "Yoqilgan" : "O'chirilgan"}</span>
            </div>
          </div>
        </Panel>
      )}

      {crud.loading ? <CardGridSkeleton /> : crud.items.length === 0 ? (
        <Panel>
          <EmptyState icon={<PackageIcon className="h-6 w-6" />} title="Hali paket qo'shilmagan"
            action={<Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ value: { ...EMPTY }, isNew: true })}>Paket qo&apos;shish</Button>} />
        </Panel>
      ) : (
        <CardGrid>
          {visible.map((p) => {
            const i = crud.items.indexOf(p);
            return (
            <ItemCard
              key={p.id}
              image={p.image}
              title={p.name_ru || p.id}
              subtitle={[p.branch, p.subtitle].filter(Boolean).join(" · ")}
              badge={p.seasonal ? <Pill tone="dark">Yangi yil</Pill> : p.popular ? <Pill tone="dark">Mashhur</Pill> : null}
              meta={<>
                <span className="font-semibold text-neutral-900">{formatPrice(p.price)}</span>
                {p.duration && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{p.duration}</span>}
              </>}
              active={p.active}
              onToggle={() => crud.toggleActive(p)}
              onEdit={() => setEditing({ value: withSiteDefaults(p), isNew: false })}
              onDelete={() => crud.remove(p.id, `«${p.name_ru}» paketi`)}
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
        title={editing?.isNew ? "Yangi paket" : "Paketni tahrirlash"}
        footer={<>
          <Button variant="secondary" onClick={() => setEditing(null)}>Bekor qilish</Button>
          <Button loading={crud.saving} onClick={submit}>Saqlash</Button>
        </>}
      >
        {editing && <>
          <FormSection title="Asosiy">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Paket nomi" hint="Barcha tillarda bir xil ko'rinadi">
                <TextInput value={editing.value.name_ru ?? ""} placeholder="Gold Package"
                  onChange={(e) => set({ name_ru: e.target.value, name_uz: e.target.value, name_en: e.target.value })} />
              </Field>
              <Field label="Qisqa izoh" hint="Masalan: VIP Zone">
                <TextInput value={editing.value.subtitle ?? ""} onChange={(e) => set({ subtitle: e.target.value })} />
              </Field>
              <Field label="Filial">
                <select className="h-11 w-full rounded-[8px] border border-[#E4E4E4] bg-white px-3 text-sm"
                  value={editing.value.branch ?? "Silver Rain"} onChange={(e) => set({ branch: e.target.value })}>
                  {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </Field>
              <Field label="ID" hint={editing.isNew ? "Lotin harflarida, masalan: gold" : "ID ni o'zgartirib bo'lmaydi"}>
                <TextInput value={editing.value.id ?? ""} disabled={!editing.isNew} onChange={(e) => set({ id: e.target.value })} />
              </Field>
            </div>
            <div className="flex items-center gap-3">
              <Toggle checked={!!editing.value.popular} onChange={(v) => set({ popular: v })} label="Mashhur paket" />
              <span className="text-sm text-neutral-700">Mashhur paket — saytda ajratib ko&apos;rsatiladi</span>
            </div>
            <div className="flex items-center gap-3">
              <Toggle checked={!!editing.value.seasonal} onChange={(v) => set({ seasonal: v })} label="Yangi yil paketi" />
              <span className="text-sm text-neutral-700">Yangi yil paketi — bron sahifasida «Новогодние» bo&apos;limida chiqadi</span>
            </div>
            <LangField label="Kimlar uchun" placeholder="Для пары, мамы с дочкой или двух подруг."
              values={{ ru: editing.value.description_ru, uz: editing.value.description_uz, en: editing.value.description_en }}
              onChange={(l, v) => set({ [`description_${l}`]: v } as Partial<Package>)} />
          </FormSection>

          <FormSection title="Paketga nimalar kiradi">
            <TrListEditor label="Xizmat" items={editing.value.services ?? []} onChange={(services) => set({ services })} addLabel="Xizmat qo'shish" />
          </FormSection>

          <FormSection title="Narx">
            <Field label="Boshlang'ich narx (so'm)" hint="Kartochkada «dan» bilan ko'rsatiladi">
              <TextInput type="number" inputMode="numeric" value={editing.value.price ?? 0} onChange={(e) => set({ price: Number(e.target.value) })} />
            </Field>
            <LangField label="Davomiyligi" placeholder="3 часа (3 гостя)"
              values={{ ru: editing.value.duration, uz: editing.value.duration_uz, en: editing.value.duration_en }}
              onChange={(l, v) => set(l === "ru" ? { duration: v } : ({ [`duration_${l}`]: v } as Partial<Package>))} />
            <LangField label="Qo'shimcha mehmon matni" placeholder="Доп. гость: +650 000 сум"
              values={{ ru: editing.value.extra_ru, uz: editing.value.extra_uz, en: editing.value.extra_en }}
              onChange={(l, v) => set({ [`extra_${l}`]: v } as Partial<Package>)} />
          </FormSection>

          <FormSection title="Narx variantlari" description="Masalan: 3 soat — 2 200 000, 4 soat — 2 700 000">
            <PriceOptionsEditor withExtra items={editing.value.options ?? []} onChange={(options) => set({ options })} />
          </FormSection>

          <FormSection title="Rasm">
            <ImageField value={editing.value.image ?? ""} onChange={(v) => set({ image: v })} />
          </FormSection>
        </>}
      </Drawer>
    </div>
  );
}
