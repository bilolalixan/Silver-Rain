"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button, IconButton, LANGS, LangField, TextInput, type Lang } from "./kit";

/** A translated text as stored in the database: ru/uz/en (older rows may carry more languages). */
export type TrValue = Partial<Record<string, string>>;
export type PriceOption = { label: TrValue; price: number; extra?: number };

/** Editing a text keeps only ru/uz/en, so a stale extra-language translation is dropped. */
function setLang(value: TrValue, lang: Lang, text: string): TrValue {
  const next: TrValue = {};
  for (const l of LANGS) next[l.code] = value[l.code] ?? "";
  next[lang] = text;
  return next;
}

function move<T>(items: T[], i: number, d: -1 | 1): T[] {
  const j = i + d;
  if (j < 0 || j >= items.length) return items;
  const copy = [...items];
  [copy[i], copy[j]] = [copy[j], copy[i]];
  return copy;
}

function RowTools({ index, count, onMove, onRemove }: {
  index: number; count: number; onMove: (d: -1 | 1) => void; onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <IconButton label="Yuqoriga" disabled={index === 0} onClick={() => onMove(-1)}><ArrowUp className="h-4 w-4" /></IconButton>
      <IconButton label="Pastga" disabled={index === count - 1} onClick={() => onMove(1)}><ArrowDown className="h-4 w-4" /></IconButton>
      <IconButton label="O'chirish" onClick={onRemove}><Trash2 className="h-4 w-4" /></IconButton>
    </div>
  );
}

/** A list of translated lines, e.g. a service's benefits or a package's contents. */
export function TrListEditor({ label, items, onChange, addLabel = "Qator qo'shish" }: {
  label: string; items: TrValue[]; onChange: (items: TrValue[]) => void; addLabel?: string;
}) {
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="rounded-[8px] border border-[#E4E4E4] p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">{label} {i + 1}</span>
            <RowTools index={i} count={items.length}
              onMove={(d) => onChange(move(items, i, d))}
              onRemove={() => onChange(items.filter((_, k) => k !== i))} />
          </div>
          <LangField label="" values={item} onChange={(l, v) => onChange(items.map((x, k) => (k === i ? setLang(x, l, v) : x)))} />
        </div>
      ))}
      <Button variant="secondary" size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => onChange([...items, { ru: "", uz: "", en: "" }])}>
        {addLabel}
      </Button>
    </div>
  );
}

/** Price options: a translated label, a price and (for packages) a price per extra guest. */
export function PriceOptionsEditor({ items, onChange, withExtra }: {
  items: PriceOption[]; onChange: (items: PriceOption[]) => void; withExtra?: boolean;
}) {
  const update = (i: number, patch: Partial<PriceOption>) => onChange(items.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="space-y-3 rounded-[8px] border border-[#E4E4E4] p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">Variant {i + 1}</span>
            <RowTools index={i} count={items.length}
              onMove={(d) => onChange(move(items, i, d))}
              onRemove={() => onChange(items.filter((_, k) => k !== i))} />
          </div>
          <LangField label="Nomi" placeholder="60 минут" values={item.label} onChange={(l, v) => update(i, { label: setLang(item.label, l, v) })} />
          <div className={withExtra ? "grid grid-cols-1 gap-3 sm:grid-cols-2" : ""}>
            <label className="block space-y-1.5">
              <span className="block text-[13px] font-medium text-neutral-800">Narx (so&apos;m)</span>
              <TextInput type="number" inputMode="numeric" value={item.price ?? 0} onChange={(e) => update(i, { price: Number(e.target.value) })} />
            </label>
            {withExtra && (
              <label className="block space-y-1.5">
                <span className="block text-[13px] font-medium text-neutral-800">Qo&apos;shimcha mehmon (so&apos;m)</span>
                <TextInput type="number" inputMode="numeric" value={item.extra ?? 0} onChange={(e) => update(i, { extra: Number(e.target.value) })} />
              </label>
            )}
          </div>
        </div>
      ))}
      <Button variant="secondary" size="sm" icon={<Plus className="h-4 w-4" />}
        onClick={() => onChange([...items, { label: { ru: "", uz: "", en: "" }, price: 0, ...(withExtra ? { extra: 0 } : {}) }])}>
        Variant qo&apos;shish
      </Button>
    </div>
  );
}
