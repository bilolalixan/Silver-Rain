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

type Slide = {
  id: string;
  image: string;
  label_ru: string;
  title_ru: string;
  subtitle_ru: string;
  title_uz: string;
  subtitle_uz: string;
  title_en: string;
  subtitle_en: string;
  order_index: number;
  active: boolean;
  created_at: string;
};

const EMPTY: Omit<Slide, "id" | "created_at"> = {
  image: "", label_ru: "",
  title_ru: "", subtitle_ru: "",
  title_uz: "", subtitle_uz: "",
  title_en: "", subtitle_en: "",
  order_index: 0, active: true,
};

export default function HeroPage() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Slide> | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("hero_slides").select("*").order("order_index");
    setSlides(data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    setSaving(true);
    if (editing.id) {
      await supabase.from("hero_slides").update(editing).eq("id", editing.id);
    } else {
      await supabase.from("hero_slides").insert(editing);
    }
    await load();
    setEditing(null);
    setSaving(false);
  }

  async function remove(id: string) {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    await supabase.from("hero_slides").delete().eq("id", id);
    setSlides((prev) => prev.filter((s) => s.id !== id));
  }

  async function toggleActive(s: Slide) {
    await supabase.from("hero_slides").update({ active: !s.active }).eq("id", s.id);
    setSlides((prev) => prev.map((x) => x.id === s.id ? { ...x, active: !x.active } : x));
  }

  async function moveOrder(id: string, dir: -1 | 1) {
    const idx = slides.findIndex((s) => s.id === id);
    const swap = slides[idx + dir];
    if (!swap) return;
    await supabase.from("hero_slides").update({ order_index: slides[idx].order_index + dir }).eq("id", id);
    await supabase.from("hero_slides").update({ order_index: swap.order_index - dir }).eq("id", swap.id);
    load();
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Hero Slider</h1>
          <p className="text-sm text-muted-foreground">Bosh sahifadagi slayder</p>
        </div>
        <Button onClick={() => setEditing({ ...EMPTY, order_index: slides.length })}>
          + Yangi slayd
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
                  <TableHead>Sarlavha (RU)</TableHead>
                  <TableHead>Holat</TableHead>
                  <TableHead className="text-right">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {slides.map((s, i) => (
                  <TableRow key={s.id}>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => moveOrder(s.id, -1)} disabled={i === 0}>↑</Button>
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => moveOrder(s.id, 1)} disabled={i === slides.length - 1}>↓</Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      {s.image
                        ? <img src={s.image} alt="" className="w-20 h-12 object-cover rounded-md" />
                        : <div className="w-20 h-12 bg-muted rounded-md" />
                      }
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-sm">{s.title_ru || "—"}</p>
                      <p className="text-xs text-muted-foreground">{s.label_ru}</p>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={s.active ? "secondary" : "outline"}
                        className="cursor-pointer"
                        onClick={() => toggleActive(s)}
                      >
                        {s.active ? "Faol" : "Yashirin"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => setEditing(s)}>Tahrirlash</Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(s.id)}>O'chirish</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {slides.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                      Slaydlar yo'q. Yangi slayd qo'shing.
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
            <DialogTitle>{editing?.id ? "Slaydni tahrirlash" : "Yangi slayd"}</DialogTitle>
          </DialogHeader>

          {editing && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Rasm URL</Label>
                <Input
                  value={editing.image ?? ""}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                />
                {editing.image && (
                  <img src={editing.image} alt="" className="w-full h-40 object-cover rounded-md mt-2" />
                )}
              </div>

              <div className="space-y-1.5">
                <Label>Belgi (ustidagi kichik yozuv, RU)</Label>
                <Input
                  value={editing.label_ru ?? ""}
                  onChange={(e) => setEditing({ ...editing, label_ru: e.target.value })}
                  placeholder="Ташкент · Wellness & Spa"
                />
              </div>

              <Separator />
              <p className="text-sm font-medium">Sarlavha va tavsif</p>

              {(["ru", "uz", "en"] as const).map((lang) => (
                <div key={lang} className="space-y-3 p-3 border rounded-lg">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
                    {lang === "ru" ? "🇷🇺 Rus" : lang === "uz" ? "🇺🇿 O'zbek" : "🇬🇧 Ingliz"}
                  </p>
                  <div className="space-y-1.5">
                    <Label>Sarlavha (Enter — yangi qatordan boshlash)</Label>
                    <Textarea
                      value={(editing as any)[`title_${lang}`] ?? ""}
                      onChange={(e) => setEditing({ ...editing, [`title_${lang}`]: e.target.value })}
                      rows={2}
                      placeholder="Asosiy sarlavha...&#10;Ikkinchi qator"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Tavsif</Label>
                    <Textarea
                      value={(editing as any)[`subtitle_${lang}`] ?? ""}
                      onChange={(e) => setEditing({ ...editing, [`subtitle_${lang}`]: e.target.value })}
                      rows={2}
                      placeholder="Qisqacha tavsif..."
                    />
                  </div>
                </div>
              ))}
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
