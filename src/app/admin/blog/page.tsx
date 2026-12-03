"use client";

import { useEffect, useState } from "react";
import { adminDb as supabase } from "@/lib/adminDb";
import type { BlogPost } from "@/lib/supabase";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

const EMPTY: Omit<BlogPost, "id" | "created_at"> = {
  slug: "", title_ru: "", title_en: "", title_uz: "",
  excerpt_ru: "", body_ru: "", body_uz: "", body_en: "",
  category_ru: "Спа", author: "",
  image: "", date: new Date().toISOString().split("T")[0],
  read_time: "5 min", active: true,
};

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<BlogPost> | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("blog_posts").select("*").order("date", { ascending: false });
    setPosts(data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    setSaving(true);
    if (editing.id) {
      await supabase.from("blog_posts").update(editing).eq("id", editing.id);
    } else {
      await supabase.from("blog_posts").insert(editing);
    }
    await load();
    setEditing(null);
    setSaving(false);
  }

  async function remove(id: string) {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    await supabase.from("blog_posts").delete().eq("id", id);
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Blog</h1>
          <p className="text-sm text-muted-foreground">{posts.length} ta post</p>
        </div>
        <Button onClick={() => setEditing({ ...EMPTY })}>+ Yangi post</Button>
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
                  <TableHead>Sarlavha</TableHead>
                  <TableHead>Sana</TableHead>
                  <TableHead>O'qish</TableHead>
                  <TableHead className="text-right">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {posts.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      {p.image ? (
                        <img src={p.image} alt="" className="w-10 h-10 object-cover rounded-md" />
                      ) : (
                        <div className="w-10 h-10 rounded-md bg-muted" />
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{p.title_ru}</div>
                      <div className="text-xs text-muted-foreground">{p.slug}</div>
                    </TableCell>
                    <TableCell className="text-sm">{p.date}</TableCell>
                    <TableCell className="text-sm">{p.read_time}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => setEditing(p)}>Tahrirlash</Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(p.id)}>O'chirish</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {posts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                      Blog postlar yo'q
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-4xl w-[95vw] max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">{editing?.id ? "Postni tahrirlash" : "Yangi post"}</DialogTitle>
          </DialogHeader>

          {editing && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Slug</Label>
                  <Input value={editing.slug ?? ""} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>O'qish vaqti</Label>
                  <Input value={editing.read_time ?? ""} onChange={(e) => setEditing({ ...editing, read_time: e.target.value })} placeholder="5 min" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Sana</Label>
                  <Input type="date" value={editing.date ?? ""} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Rasm URL</Label>
                  <Input value={editing.image ?? ""} onChange={(e) => setEditing({ ...editing, image: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Kategoriya</Label>
                  <Input value={editing.category_ru ?? ""} onChange={(e) => setEditing({ ...editing, category_ru: e.target.value })} placeholder="Спа" />
                </div>
                <div className="space-y-1.5">
                  <Label>Muallif</Label>
                  <Input value={editing.author ?? ""} onChange={(e) => setEditing({ ...editing, author: e.target.value })} placeholder="Нилуфар Каримова" />
                </div>
              </div>

              <Separator />
              <p className="text-sm font-semibold">Sarlavha</p>
              <div className="grid grid-cols-3 gap-3">
                {(["ru", "en", "uz"] as const).map((lang) => (
                  <div key={lang} className="space-y-1.5">
                    <Label>{lang === "ru" ? "Rus" : lang === "en" ? "Ingliz" : "O'zbek"}</Label>
                    <Input
                      value={(editing as any)[`title_${lang}`] ?? ""}
                      onChange={(e) => setEditing({ ...editing, [`title_${lang}`]: e.target.value })}
                    />
                  </div>
                ))}
              </div>

              <Separator />
              <p className="text-sm font-semibold">Qisqacha matn (kartochkada ko'rinadi)</p>
              <div className="space-y-1.5">
                <Label>Rus</Label>
                <Textarea
                  value={editing.excerpt_ru ?? ""}
                  onChange={(e) => setEditing({ ...editing, excerpt_ru: e.target.value })}
                  rows={3}
                  className="text-[14px]"
                />
              </div>

              <Separator />
              <p className="text-sm font-semibold">To'liq maqola matni (har bir abzasni bo'sh qatordan ajratib yozing)</p>
              <div className="space-y-4">
                {(["ru", "uz", "en"] as const).map((lang) => (
                  <div key={lang} className="space-y-1.5">
                    <Label>{lang === "ru" ? "🇷🇺 Rus" : lang === "uz" ? "🇺🇿 O'zbek" : "🇬🇧 Ingliz"}</Label>
                    <Textarea
                      value={(editing as any)[`body_${lang}`] ?? ""}
                      onChange={(e) => setEditing({ ...editing, [`body_${lang}`]: e.target.value })}
                      rows={12}
                      className="text-[14px] leading-relaxed font-mono"
                      placeholder="Birinchi abzas...&#10;&#10;Ikkinchi abzas..."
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
