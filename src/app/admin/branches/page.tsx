"use client";

import { useEffect, useState } from "react";
import { adminDb as supabase } from "@/lib/adminDb";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

type DbBranch = {
  id: string;
  slug: string;
  name: string;
  address_ru: string; address_uz: string; address_en: string;
  landmark_ru: string; landmark_uz: string; landmark_en: string;
  phone: string;
  hours_ru: string; hours_uz: string; hours_en: string;
  lat: number; lng: number;
  telegram: string; whatsapp: string;
  photos: string[];
  order_index: number;
  active: boolean;
  created_at: string;
};

const EMPTY: Omit<DbBranch, "id" | "created_at"> = {
  slug: "", name: "",
  address_ru: "", address_uz: "", address_en: "",
  landmark_ru: "", landmark_uz: "", landmark_en: "",
  phone: "",
  hours_ru: "Ежедневно: 11:00–23:00", hours_uz: "Har kuni: 11:00–23:00", hours_en: "Daily: 11:00–23:00",
  lat: 41.3, lng: 69.3,
  telegram: "", whatsapp: "",
  photos: [],
  order_index: 0, active: true,
};

type EditState = Partial<DbBranch> & { photosText?: string };

export default function BranchesPage() {
  const [branches, setBranches] = useState<DbBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<EditState | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("branches").select("*").order("order_index");
    setBranches(data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    setSaving(true);
    const { photosText, ...rest } = editing;
    const payload = {
      ...rest,
      photos: (photosText ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
    };
    if (payload.id) {
      await supabase.from("branches").update(payload).eq("id", payload.id);
    } else {
      await supabase.from("branches").insert(payload);
    }
    await load();
    setEditing(null);
    setSaving(false);
  }

  async function remove(id: string) {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    await supabase.from("branches").delete().eq("id", id);
    setBranches((prev) => prev.filter((b) => b.id !== id));
  }

  async function toggleActive(b: DbBranch) {
    await supabase.from("branches").update({ active: !b.active }).eq("id", b.id);
    setBranches((prev) => prev.map((x) => x.id === b.id ? { ...x, active: !x.active } : x));
  }

  async function moveOrder(id: string, dir: -1 | 1) {
    const idx = branches.findIndex((b) => b.id === id);
    const swap = branches[idx + dir];
    if (!swap) return;
    await supabase.from("branches").update({ order_index: branches[idx].order_index + dir }).eq("id", id);
    await supabase.from("branches").update({ order_index: swap.order_index - dir }).eq("id", swap.id);
    load();
  }

  function openEdit(b: Partial<DbBranch>) {
    setEditing({ ...b, photosText: (b.photos ?? []).join("\n") });
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Filiallar</h1>
          <p className="text-sm text-muted-foreground">Manzil, telefon, ish vaqti va rasmlar — "Biz haqimizda" va "Kontakt" sahifalarida</p>
        </div>
        <Button onClick={() => openEdit({ ...EMPTY, order_index: branches.length })}>
          + Yangi filial
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <p className="text-sm text-muted-foreground text-center py-12">Yuklanmoqda...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tartib</TableHead>
                  <TableHead>Rasm</TableHead>
                  <TableHead>Nomi</TableHead>
                  <TableHead>Telefon</TableHead>
                  <TableHead>Holat</TableHead>
                  <TableHead className="text-right">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {branches.map((b, i) => (
                  <TableRow key={b.id}>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => moveOrder(b.id, -1)} disabled={i === 0}>↑</Button>
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => moveOrder(b.id, 1)} disabled={i === branches.length - 1}>↓</Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      {b.photos?.[0]
                        ? <img src={b.photos[0]} alt="" className="w-20 h-12 object-cover rounded-md" />
                        : <div className="w-20 h-12 bg-muted rounded-md" />
                      }
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-sm">{b.name || "—"}</p>
                      <p className="text-xs text-muted-foreground">{b.address_ru}</p>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{b.phone}</TableCell>
                    <TableCell>
                      <Badge
                        variant={b.active ? "secondary" : "outline"}
                        className="cursor-pointer"
                        onClick={() => toggleActive(b)}
                      >
                        {b.active ? "Faol" : "Yashirin"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(b)}>Tahrirlash</Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(b.id)}>O'chirish</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {branches.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                      Filiallar yo'q. Yangi filial qo'shing.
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
            <DialogTitle>{editing?.id ? "Filialni tahrirlash" : "Yangi filial"}</DialogTitle>
          </DialogHeader>

          {editing && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Nomi</Label>
                  <Input
                    value={editing.name ?? ""}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    placeholder="Silver Rain"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Slug (id, lotin harflarda)</Label>
                  <Input
                    value={editing.slug ?? ""}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="silver-rain"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Telefon</Label>
                <Input
                  value={editing.phone ?? ""}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  placeholder="+998 71 200-11-22"
                />
              </div>

              <Separator />
              <p className="text-sm font-medium">Manzil</p>
              {(["ru", "uz", "en"] as const).map((lang) => (
                <div key={lang} className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-widest text-muted-foreground">
                    {lang === "ru" ? "🇷🇺 Rus" : lang === "uz" ? "🇺🇿 O'zbek" : "🇬🇧 Ingliz"}
                  </Label>
                  <Input
                    value={(editing as any)[`address_${lang}`] ?? ""}
                    onChange={(e) => setEditing({ ...editing, [`address_${lang}`]: e.target.value })}
                    placeholder="To'liq manzil..."
                  />
                </div>
              ))}

              <Separator />
              <p className="text-sm font-medium">Mo'ljal (orientir)</p>
              {(["ru", "uz", "en"] as const).map((lang) => (
                <div key={lang} className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-widest text-muted-foreground">
                    {lang === "ru" ? "🇷🇺 Rus" : lang === "uz" ? "🇺🇿 O'zbek" : "🇬🇧 Ingliz"}
                  </Label>
                  <Input
                    value={(editing as any)[`landmark_${lang}`] ?? ""}
                    onChange={(e) => setEditing({ ...editing, [`landmark_${lang}`]: e.target.value })}
                    placeholder="Masalan: Amerika elchixonasi yaqinida"
                  />
                </div>
              ))}

              <Separator />
              <p className="text-sm font-medium">Ish vaqti</p>
              {(["ru", "uz", "en"] as const).map((lang) => (
                <div key={lang} className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-widest text-muted-foreground">
                    {lang === "ru" ? "🇷🇺 Rus" : lang === "uz" ? "🇺🇿 O'zbek" : "🇬🇧 Ingliz"}
                  </Label>
                  <Input
                    value={(editing as any)[`hours_${lang}`] ?? ""}
                    onChange={(e) => setEditing({ ...editing, [`hours_${lang}`]: e.target.value })}
                    placeholder="Ежедневно: 11:00–23:00"
                  />
                </div>
              ))}

              <Separator />
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Telegram link</Label>
                  <Input
                    value={editing.telegram ?? ""}
                    onChange={(e) => setEditing({ ...editing, telegram: e.target.value })}
                    placeholder="https://t.me/..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>WhatsApp link</Label>
                  <Input
                    value={editing.whatsapp ?? ""}
                    onChange={(e) => setEditing({ ...editing, whatsapp: e.target.value })}
                    placeholder="https://wa.me/..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Lat (xarita kengligi)</Label>
                  <Input
                    type="number"
                    value={editing.lat ?? 0}
                    onChange={(e) => setEditing({ ...editing, lat: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Lng (xarita uzunligi)</Label>
                  <Input
                    type="number"
                    value={editing.lng ?? 0}
                    onChange={(e) => setEditing({ ...editing, lng: Number(e.target.value) })}
                  />
                </div>
              </div>

              <Separator />
              <div className="space-y-1.5">
                <Label>Rasmlar (har bir qatorga bitta URL)</Label>
                <Textarea
                  value={editing.photosText ?? ""}
                  onChange={(e) => setEditing({ ...editing, photosText: e.target.value })}
                  rows={4}
                  placeholder={"https://...jpg\nhttps://...jpg"}
                />
                <div className="flex gap-2 flex-wrap mt-2">
                  {(editing.photosText ?? "").split("\n").map((s) => s.trim()).filter(Boolean).map((url, i) => (
                    <img key={i} src={url} alt="" className="w-20 h-14 object-cover rounded-md" />
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Bekor</Button>
            <Button onClick={save} disabled={saving}>{saving ? "Saqlanmoqda..." : "Saqlash"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
