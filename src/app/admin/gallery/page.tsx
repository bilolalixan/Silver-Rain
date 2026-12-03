"use client";

import { useEffect, useState } from "react";
import { adminDb as supabase } from "@/lib/adminDb";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

type Photo = {
  id: string;
  image: string;
  alt_ru: string;
  branch: string;
  order_index: number;
  active: boolean;
  created_at: string;
};

const EMPTY: Omit<Photo, "id" | "created_at"> = {
  image: "", alt_ru: "", branch: "Silver Rain", order_index: 0, active: true,
};

export default function GalleryPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Photo> | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("gallery_photos").select("*").order("order_index");
    setPhotos(data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    setSaving(true);
    if (editing.id) {
      await supabase.from("gallery_photos").update(editing).eq("id", editing.id);
    } else {
      await supabase.from("gallery_photos").insert(editing);
    }
    await load();
    setEditing(null);
    setSaving(false);
  }

  async function remove(id: string) {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    await supabase.from("gallery_photos").delete().eq("id", id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  }

  async function toggleActive(p: Photo) {
    await supabase.from("gallery_photos").update({ active: !p.active }).eq("id", p.id);
    setPhotos((prev) => prev.map((x) => x.id === p.id ? { ...x, active: !x.active } : x));
  }

  async function moveOrder(id: string, dir: -1 | 1) {
    const idx = photos.findIndex((p) => p.id === id);
    const swap = photos[idx + dir];
    if (!swap) return;
    await supabase.from("gallery_photos").update({ order_index: photos[idx].order_index + dir }).eq("id", id);
    await supabase.from("gallery_photos").update({ order_index: swap.order_index - dir }).eq("id", swap.id);
    load();
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Galereya</h1>
          <p className="text-sm text-muted-foreground">"Biz haqimizda" sahifasidagi "Bizning makonimiz" albomi</p>
        </div>
        <Button onClick={() => setEditing({ ...EMPTY, order_index: photos.length })}>
          + Yangi rasm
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
                  <TableHead>Tasvir</TableHead>
                  <TableHead>Filial</TableHead>
                  <TableHead>Holat</TableHead>
                  <TableHead className="text-right">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {photos.map((p, i) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => moveOrder(p.id, -1)} disabled={i === 0}>↑</Button>
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => moveOrder(p.id, 1)} disabled={i === photos.length - 1}>↓</Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      {p.image
                        ? <img src={p.image} alt="" className="w-20 h-12 object-cover rounded-md" />
                        : <div className="w-20 h-12 bg-muted rounded-md" />
                      }
                    </TableCell>
                    <TableCell className="text-sm">{p.alt_ru || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{p.branch}</TableCell>
                    <TableCell>
                      <Badge
                        variant={p.active ? "secondary" : "outline"}
                        className="cursor-pointer"
                        onClick={() => toggleActive(p)}
                      >
                        {p.active ? "Faol" : "Yashirin"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => setEditing(p)}>Tahrirlash</Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(p.id)}>O'chirish</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {photos.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                      Rasmlar yo'q. Yangi rasm qo'shing.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Rasmni tahrirlash" : "Yangi rasm"}</DialogTitle>
          </DialogHeader>

          {editing && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Rasm URL</Label>
                <Input
                  value={editing.image ?? ""}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  placeholder="https://..."
                />
                {editing.image && (
                  <img src={editing.image} alt="" className="w-full h-40 object-cover rounded-md mt-2" />
                )}
              </div>

              <div className="space-y-1.5">
                <Label>Tasvir (rasm ustiga chiqadigan yozuv)</Label>
                <Input
                  value={editing.alt_ru ?? ""}
                  onChange={(e) => setEditing({ ...editing, alt_ru: e.target.value })}
                  placeholder="СПА зона"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Filial nomi (filtr uchun)</Label>
                <Input
                  value={editing.branch ?? ""}
                  onChange={(e) => setEditing({ ...editing, branch: e.target.value })}
                  placeholder="Silver Rain"
                />
                <p className="text-xs text-muted-foreground">Filiallar bo'limidagi nom bilan bir xil yozing — masalan: Silver Rain, Silver Rain Bali, Silver Rain Ayol</p>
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
