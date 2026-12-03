"use client";

import { useEffect, useState } from "react";
import { adminDb as supabase } from "@/lib/adminDb";
import type { Package } from "@/lib/supabase";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

const EMPTY: Omit<Package, "created_at"> = {
  id: "", name_ru: "", name_en: "", name_uz: "",
  description_ru: "", description_en: "", description_uz: "",
  price: 0, duration: "", image: "", badge: "", active: true,
};

export default function PackagesPage() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Package> | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("packages").select("*").order("price");
    setPackages(data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    setSaving(true);
    const { created_at, ...rest } = editing as Package;
    const exists = packages.find((p) => p.id === rest.id);
    if (exists) {
      const { id, ...fields } = rest;
      await supabase.from("packages").update(fields).eq("id", id);
    } else {
      await supabase.from("packages").insert(rest);
    }
    await load();
    setEditing(null);
    setSaving(false);
  }

  async function remove(id: string) {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    await supabase.from("packages").delete().eq("id", id);
    setPackages((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Paketlar</h1>
          <p className="text-sm text-muted-foreground">{packages.length} ta paket</p>
        </div>
        <Button onClick={() => setEditing({ ...EMPTY })}>+ Yangi paket</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <p className="text-sm text-muted-foreground text-center py-12">Yuklanmoqda...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Nomi</TableHead>
                  <TableHead>Narx</TableHead>
                  <TableHead>Davomiyligi</TableHead>
                  <TableHead>Badge</TableHead>
                  <TableHead className="text-right">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {packages.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-sm">{p.id}</TableCell>
                    <TableCell>
                      <div className="font-medium">{p.name_ru}</div>
                    </TableCell>
                    <TableCell className="text-sm">{p.price?.toLocaleString()} UZS</TableCell>
                    <TableCell className="text-sm">{p.duration}</TableCell>
                    <TableCell>
                      {p.badge && <Badge variant="secondary">{p.badge}</Badge>}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => setEditing(p)}>Tahrirlash</Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(p.id)}>O'chirish</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {packages.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                      Paketlar yo'q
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
            <DialogTitle>{packages.find((p) => p.id === editing?.id) ? "Paketni tahrirlash" : "Yangi paket"}</DialogTitle>
          </DialogHeader>

          {editing && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>ID (masalan: gold)</Label>
                  <Input value={editing.id ?? ""} onChange={(e) => setEditing({ ...editing, id: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Badge</Label>
                  <Input value={editing.badge ?? ""} onChange={(e) => setEditing({ ...editing, badge: e.target.value })} placeholder="TOP" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Narx (UZS)</Label>
                  <Input type="number" value={String(editing.price ?? 0)} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Davomiyligi</Label>
                  <Input value={editing.duration ?? ""} onChange={(e) => setEditing({ ...editing, duration: e.target.value })} placeholder="3 soat" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Rasm URL</Label>
                <Input value={editing.image ?? ""} onChange={(e) => setEditing({ ...editing, image: e.target.value })} />
              </div>

              <Separator />
              <p className="text-sm font-medium">Nomi</p>
              <div className="grid grid-cols-3 gap-3">
                {(["ru", "en", "uz"] as const).map((lang) => (
                  <div key={lang} className="space-y-1.5">
                    <Label>{lang === "ru" ? "Rus" : lang === "en" ? "Ingliz" : "O'zbek"}</Label>
                    <Input
                      value={(editing as any)[`name_${lang}`] ?? ""}
                      onChange={(e) => setEditing({ ...editing, [`name_${lang}`]: e.target.value })}
                    />
                  </div>
                ))}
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
            <Button onClick={save} disabled={saving}>{saving ? "Saqlanmoqda..." : "Saqlash"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
