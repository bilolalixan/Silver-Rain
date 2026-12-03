"use client";

import { useCallback, useEffect, useState } from "react";
import { adminDb } from "@/lib/adminDb";
import { useFeedback } from "./kit";

type Row = { id: string; order_index?: number; active?: boolean };

/**
 * Shared load / save / delete / toggle / reorder logic for an admin table.
 * Every write reports success or the database error in a toast.
 */
export function useCrud<T extends Row>(table: string, order: { column: string; ascending?: boolean }) {
  const { toast, confirm } = useFeedback();
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    const { data, error } = await adminDb.from(table).select("*").order(order.column, { ascending: order.ascending ?? true });
    if (error) toast(`Yuklab bo'lmadi: ${error.message}`, "error");
    setItems((data as T[]) ?? []);
    setLoading(false);
  }, [table, order.column, order.ascending, toast]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch; state is set after the request resolves
  useEffect(() => { reload(); }, [reload]);

  /** Insert when isNew, otherwise update by id. Returns true on success. */
  async function save(values: Partial<T>, isNew: boolean): Promise<boolean> {
    setSaving(true);
    const { id, ...fields } = values as Partial<T> & { created_at?: string };
    delete (fields as { created_at?: string }).created_at;
    const res = isNew
      ? await adminDb.from(table).insert(id ? { id, ...fields } : fields)
      : await adminDb.from(table).update(fields).eq("id", id);
    setSaving(false);
    if (res.error) {
      toast(`Saqlanmadi: ${res.error.message}`, "error");
      return false;
    }
    toast(isNew ? "Qo'shildi" : "Saqlandi");
    await reload();
    return true;
  }

  async function remove(id: string, what = "Bu yozuv") {
    const ok = await confirm({
      title: `${what} o'chirilsinmi?`,
      text: "Bu amalni ortga qaytarib bo'lmaydi. Saytdan ham butunlay yo'qoladi.",
      confirmLabel: "Ha, o'chirish",
      danger: true,
    });
    if (!ok) return;
    const { error } = await adminDb.from(table).delete().eq("id", id);
    if (error) return toast(`O'chirilmadi: ${error.message}`, "error");
    setItems((prev) => prev.filter((x) => x.id !== id));
    toast("O'chirildi");
  }

  async function patch(id: string, fields: Partial<T>, message?: string) {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, ...fields } : x)));
    const { error } = await adminDb.from(table).update(fields).eq("id", id);
    if (error) {
      toast(`Saqlanmadi: ${error.message}`, "error");
      reload();
      return;
    }
    if (message) toast(message);
  }

  async function toggleActive(item: T) {
    await patch(item.id, { active: !item.active } as Partial<T>, !item.active ? "Saytda ko'rinadi" : "Saytdan yashirildi");
  }

  /** Move an item up or down by renumbering the whole list, so gaps or duplicates in order_index never break it. */
  async function move(id: string, dir: -1 | 1) {
    const idx = items.findIndex((x) => x.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    setItems(next.map((x, i) => ({ ...x, order_index: i })));
    const changed = next.map((x, i) => ({ x, i })).filter(({ x, i }) => x.order_index !== i);
    const results = await Promise.all(changed.map(({ x, i }) => adminDb.from(table).update({ order_index: i }).eq("id", x.id)));
    if (results.some((r) => r.error)) {
      toast("Tartib saqlanmadi", "error");
      reload();
    }
  }

  return { items, setItems, loading, saving, reload, save, remove, patch, toggleActive, move };
}
