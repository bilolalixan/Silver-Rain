"use client";

import { useEffect, useState } from "react";
import { adminDb as supabase } from "@/lib/adminDb";
import type { Booking } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("bookings").select("*").order("created_at", { ascending: false });
    setBookings(data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function updateStatus(id: string, status: string) {
    await supabase.from("bookings").update({ status }).eq("id", id);
    setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status: status as Booking["status"] } : b));
  }

  const filtered = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);
  const counts = {
    all: bookings.length,
    new: bookings.filter((b) => b.status === "new").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Bronlar</h1>
          <p className="text-sm text-muted-foreground">Barcha mijozlarning bronlari</p>
        </div>
        <Button variant="outline" size="sm" onClick={load}>↻ Yangilash</Button>
      </div>

      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList>
          <TabsTrigger value="all">Hammasi ({counts.all})</TabsTrigger>
          <TabsTrigger value="new">Yangi ({counts.new})</TabsTrigger>
          <TabsTrigger value="confirmed">Tasdiqlangan ({counts.confirmed})</TabsTrigger>
          <TabsTrigger value="cancelled">Bekor ({counts.cancelled})</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <p className="text-sm text-muted-foreground text-center py-12">Yuklanmoqda...</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-12">Bronlar topilmadi</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mijoz</TableHead>
                  <TableHead>Filial</TableHead>
                  <TableHead>Xizmat</TableHead>
                  <TableHead>Vaqt</TableHead>
                  <TableHead>Sana</TableHead>
                  <TableHead>Holat</TableHead>
                  <TableHead className="text-right">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell>
                      <div className="font-medium">{b.name}</div>
                      <div className="text-sm text-muted-foreground">{b.phone}</div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{b.branch ?? "—"}</TableCell>
                    <TableCell className="text-sm">{b.service ?? "—"}</TableCell>
                    <TableCell className="text-sm">
                      {b.date ? `${b.date}${b.time ? `, ${b.time}` : ""}` : "—"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(b.created_at).toLocaleDateString("ru-RU")}
                    </TableCell>
                    <TableCell>
                      <Badge variant={b.status === "new" ? "default" : b.status === "confirmed" ? "secondary" : "destructive"}>
                        {b.status === "new" ? "Yangi" : b.status === "confirmed" ? "Tasdiqlangan" : "Bekor"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {b.status !== "confirmed" && (
                          <Button size="sm" variant="outline" onClick={() => updateStatus(b.id, "confirmed")}>
                            ✓ Tasdiqlash
                          </Button>
                        )}
                        {b.status !== "cancelled" && (
                          <Button size="sm" variant="ghost" onClick={() => updateStatus(b.id, "cancelled")}>
                            Bekor
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
