"use client";

import { useEffect, useState } from "react";
import { adminDb as supabase } from "@/lib/adminDb";
import type { Service } from "@/lib/supabase";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

const EMPTY: Omit<Service, "id" | "created_at"> = {
  slug: "", name_ru: "", name_en: "", name_uz: "",
  description_ru: "", description_en: "", description_uz: "",
  price: 0, duration: "60 / 90 min", category_ru: "",
  image: "", active: true, order_index: 0,
};

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Service> | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("services").select("*").order("order_index");
    setServices(data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    setSaving(true);
    if (editing.id) {
      await supabase.from("services").update(editing).eq("id", editing.id);
    } else {
      await supabase.from("services").insert(editing);
    }
    await load();
    setEditing(null);
    setSaving(false);
  }

  async function remove(id: string) {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    await supabase.from("services").delete().eq("id", id);
    setServices((prev) => prev.filter((s) => s.id !== id));
  }

  async function toggleActive(s: Service) {
    await supabase.from("services").update({ active: !s.active }).eq("id", s.id);
    setServices((prev) => prev.map((x) => x.id === s.id ? { ...x, active: !x.active } : x));
  }

  function Field({ label, value, onChange, type = "text", placeholder }: {
    label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string;
  }) {
    return (
      <div className="space-y-1.5">
        <Label>{label}</Label>
        <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Xizmatlar</h1>
          <p className="text-sm text-muted-foreground">{services.length} ta xizmat</p>
        </div>
        <Button onClick={() => setEditing({ ...EMPTY })}>+ Yangi xizmat</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <p className="text-sm text-muted-foreground text-center py-12">Yuklanmoqda...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rasm</TableHead>
                  <TableHead>Nomi</TableHead>
                  <TableHead>Kategoriya</TableHead>
                  <TableHead>Narx</TableHead>
                  <TableHead>Holat</TableHead>
                  <TableHead className="text-right">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {services.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>
                      {s.image ? (
                        <img src={s.image} alt="" className="w-10 h-10 object-cover rounded-md" />
                      ) : (
                        <div className="w-10 h-10 rounded-md bg-muted" />
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{s.name_ru}</div>
                      <div className="text-xs text-muted-foreground">{s.slug}</div>
                    </TableCell>
                    <TableCell className="text-sm">{s.category_ru}</TableCell>
                    <TableCell className="text-sm">{s.price?.toLocaleString()} UZS</TableCell>
                    <TableCell>
                      <Badge
                        variant={s.active ? "secondary" : "outline"}
                        className="cursor-pointer"
                        onClick={() => toggleActive(s)}
                      >
                        {s.active ? "Faol" : "Nofaol"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => setEditing(s)}>
                          Tahrirlash
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(s.id)}>
                          O'chirish
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {services.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                      Xizmatlar yo'q
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Xizmatni tahrirlash" : "Yangi xizmat"}</DialogTitle>
          </DialogHeader>

          {editing && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Slug" value={editing.slug ?? ""} onChange={(v) => setEditing({ ...editing, slug: v })} />
                <Field label="Narx (UZS)" value={String(editing.price ?? 0)} onChange={(v) => setEditing({ ...editing, price: Number(v) })} type="number" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Davomiyligi" value={editing.duration ?? ""} onChange={(v) => setEditing({ ...editing, duration: v })} placeholder="60 / 90 min" />
                <Field label="Kategoriya" value={editing.category_ru ?? ""} onChange={(v) => setEditing({ ...editing, category_ru: v })} />
              </div>
              <Field label="Rasm URL" value={editing.image ?? ""} onChange={(v) => setEditing({ ...editing, image: v })} />

              <Separator />
              <p className="text-sm font-medium">Nomi</p>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Rus" value={editing.name_ru ?? ""} onChange={(v) => setEditing({ ...editing, name_ru: v })} />
                <Field label="Ingliz" value={editing.name_en ?? ""} onChange={(v) => setEditing({ ...editing, name_en: v })} />
                <Field label="O'zbek" value={editing.name_uz ?? ""} onChange={(v) => setEditing({ ...editing, name_uz: v })} />
              </div>

              <Separator />
              <p className="text-sm font-medium">Tavsif</p>
              <div className="space-y-3">
                {(["ru", "en", "uz"] as const).map((lang) => (
                  <div key={lang} className="space-y-1.5">
                    <Label>{lang === "ru" ? "Rus" : lang === "en" ? "Ingliz" : "O'zbek"}</Label>
                    <Textarea
                      value={(editing as any)[`description_${lang}`] ?? ""}
                      onChange={(e) => setEditing({ ...editing, [`description_${lang}`]: e.target.value })}
                      rows={2}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Bekor</Button>
            <Button onClick={save} disabled={saving}>
              {saving ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
