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
import { REVIEWS } from "@/lib/data";

type Review = {
  id: string;
  name: string;
  city: string;
  rating: number;
  text_ru: string;
  service: string;
  avatar: string;
  active: boolean;
  created_at: string;
};

const EMPTY: Omit<Review, "id" | "created_at"> = {
  name: "", city: "", rating: 5, text_ru: "",
  service: "", avatar: "", active: true,
};

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Review> | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
    setReviews(data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function seedReviews() {
    setSeeding(true);
    const rows = REVIEWS.map((r) => ({
      name: r.name,
      city: r.city,
      rating: r.rating,
      text_ru: r.text,
      service: r.service,
      avatar: r.avatar,
      active: true,
    }));
    await supabase.from("reviews").insert(rows);
    await load();
    setSeeding(false);
  }

  async function save() {
    if (!editing) return;
    setSaving(true);
    if (editing.id) {
      await supabase.from("reviews").update(editing).eq("id", editing.id);
    } else {
      await supabase.from("reviews").insert(editing);
    }
    await load();
    setEditing(null);
    setSaving(false);
  }

  async function remove(id: string) {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    await supabase.from("reviews").delete().eq("id", id);
    setReviews((prev) => prev.filter((r) => r.id !== id));
  }

  async function toggleActive(r: Review) {
    await supabase.from("reviews").update({ active: !r.active }).eq("id", r.id);
    setReviews((prev) => prev.map((x) => x.id === r.id ? { ...x, active: !x.active } : x));
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Sharhlar</h1>
          <p className="text-sm text-muted-foreground">{reviews.length} ta sharh</p>
        </div>
        <div className="flex gap-2">
          {reviews.length === 0 && (
            <Button variant="outline" onClick={seedReviews} disabled={seeding}>
              {seeding ? "Yuklanmoqda..." : "🔄 data.ts dan yuklash"}
            </Button>
          )}
          <Button onClick={() => setEditing({ ...EMPTY })}>+ Yangi sharh</Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <p className="text-sm text-muted-foreground text-center py-12">Yuklanmoqda...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mijoz</TableHead>
                  <TableHead>Xizmat</TableHead>
                  <TableHead>Sharh</TableHead>
                  <TableHead>Reyting</TableHead>
                  <TableHead>Holat</TableHead>
                  <TableHead className="text-right">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reviews.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <div className="font-medium">{r.name}</div>
                      <div className="text-xs text-muted-foreground">{r.city}</div>
                    </TableCell>
                    <TableCell className="text-sm">{r.service || "—"}</TableCell>
                    <TableCell className="text-sm max-w-xs">
                      <p className="truncate text-muted-foreground">{r.text_ru}</p>
                    </TableCell>
                    <TableCell>
                      <span className="text-yellow-500">{"★".repeat(r.rating)}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={r.active ? "secondary" : "outline"} className="cursor-pointer" onClick={() => toggleActive(r)}>
                        {r.active ? "Faol" : "Yashirin"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => setEditing(r)}>Tahrirlash</Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(r.id)}>O'chirish</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {reviews.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                      Sharhlar yo'q
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Sharhni tahrirlash" : "Yangi sharh"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Ism</Label>
                  <Input value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Shahar</Label>
                  <Input value={editing.city ?? ""} onChange={(e) => setEditing({ ...editing, city: e.target.value })} placeholder="Toshkent" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Xizmat</Label>
                  <Input value={editing.service ?? ""} onChange={(e) => setEditing({ ...editing, service: e.target.value })} placeholder="Balineziya massaji" />
                </div>
                <div className="space-y-1.5">
                  <Label>Reyting (1-5)</Label>
                  <Input type="number" min={1} max={5} value={editing.rating ?? 5} onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Sharh matni</Label>
                <Textarea value={editing.text_ru ?? ""} onChange={(e) => setEditing({ ...editing, text_ru: e.target.value })} rows={4} />
              </div>
              <div className="space-y-1.5">
                <Label>Avatar (harf, masalan: "A")</Label>
                <Input value={editing.avatar ?? ""} onChange={(e) => setEditing({ ...editing, avatar: e.target.value })} placeholder="A" maxLength={2} />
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
