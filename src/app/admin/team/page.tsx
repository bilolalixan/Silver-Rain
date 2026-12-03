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
import { TEAM } from "@/lib/data";

type Member = {
  id: string;
  name: string;
  role_ru: string;
  experience_ru: string;
  bio_ru: string;
  image: string;
  order_index: number;
  active: boolean;
  created_at: string;
};

const EMPTY: Omit<Member, "id" | "created_at"> = {
  name: "", role_ru: "", experience_ru: "", bio_ru: "",
  image: "", order_index: 0, active: true,
};

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Member> | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("team_members").select("*").order("order_index");
    setMembers(data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function seedTeam() {
    setSeeding(true);
    const rows = TEAM.map((m, i) => ({
      name: m.name,
      role_ru: m.role.ru,
      experience_ru: m.experience.ru,
      bio_ru: m.bio.ru,
      image: m.image,
      order_index: i,
      active: true,
    }));
    await supabase.from("team_members").upsert(rows, { onConflict: "name" });
    await load();
    setSeeding(false);
  }

  async function save() {
    if (!editing) return;
    setSaving(true);
    if (editing.id) {
      await supabase.from("team_members").update(editing).eq("id", editing.id);
    } else {
      await supabase.from("team_members").insert(editing);
    }
    await load();
    setEditing(null);
    setSaving(false);
  }

  async function remove(id: string) {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    await supabase.from("team_members").delete().eq("id", id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
  }

  async function toggleActive(m: Member) {
    await supabase.from("team_members").update({ active: !m.active }).eq("id", m.id);
    setMembers((prev) => prev.map((x) => x.id === m.id ? { ...x, active: !x.active } : x));
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Jamoa</h1>
          <p className="text-sm text-muted-foreground">{members.length} ta xodim</p>
        </div>
        <div className="flex gap-2">
          {members.length === 0 && (
            <Button variant="outline" onClick={seedTeam} disabled={seeding}>
              {seeding ? "Yuklanmoqda..." : "🔄 data.ts dan yuklash"}
            </Button>
          )}
          <Button onClick={() => setEditing({ ...EMPTY, order_index: members.length })}>
            + Yangi xodim
          </Button>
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
                  <TableHead>Rasm</TableHead>
                  <TableHead>Ism</TableHead>
                  <TableHead>Lavozim</TableHead>
                  <TableHead>Tajriba</TableHead>
                  <TableHead>Holat</TableHead>
                  <TableHead className="text-right">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>
                      {m.image
                        ? <img src={m.image} alt="" className="w-10 h-10 object-cover rounded-full" />
                        : <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center text-sm font-medium">{m.name[0]}</div>
                      }
                    </TableCell>
                    <TableCell className="font-medium">{m.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{m.role_ru}</TableCell>
                    <TableCell className="text-sm">{m.experience_ru}</TableCell>
                    <TableCell>
                      <Badge variant={m.active ? "secondary" : "outline"} className="cursor-pointer" onClick={() => toggleActive(m)}>
                        {m.active ? "Faol" : "Yashirin"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => setEditing(m)}>Tahrirlash</Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(m.id)}>O'chirish</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {members.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                      Xodimlar yo'q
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
            <DialogTitle>{editing?.id ? "Xodimni tahrirlash" : "Yangi xodim"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Ism Familiya</Label>
                <Input value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Lavozim (RU)</Label>
                  <Input value={editing.role_ru ?? ""} onChange={(e) => setEditing({ ...editing, role_ru: e.target.value })} placeholder="Масажист" />
                </div>
                <div className="space-y-1.5">
                  <Label>Tajriba (RU)</Label>
                  <Input value={editing.experience_ru ?? ""} onChange={(e) => setEditing({ ...editing, experience_ru: e.target.value })} placeholder="8 лет опыта" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Foto URL</Label>
                <Input value={editing.image ?? ""} onChange={(e) => setEditing({ ...editing, image: e.target.value })} />
                {editing.image && <img src={editing.image} alt="" className="w-20 h-20 object-cover rounded-full mt-2" />}
              </div>
              <div className="space-y-1.5">
                <Label>Bio (RU)</Label>
                <Textarea value={editing.bio_ru ?? ""} onChange={(e) => setEditing({ ...editing, bio_ru: e.target.value })} rows={4} />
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
