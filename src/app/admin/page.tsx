export const dynamic = "force-dynamic";

import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import AdminSeedButton from "./AdminSeedButton";

export default async function AdminDashboard() {
  const supabase = getSupabaseAdmin();
  const [bookingsRes, servicesRes, blogRes, packagesRes] = await Promise.all([
    supabase.from("bookings").select("id, status, name, phone, service, created_at").order("created_at", { ascending: false }),
    supabase.from("services").select("id"),
    supabase.from("blog_posts").select("id"),
    supabase.from("packages").select("id"),
  ]);

  const bookings = bookingsRes.data ?? [];
  const newBookings = bookings.filter((b) => b.status === "new").length;
  const recent = bookings.slice(0, 8);

  const stats = [
    { label: "Yangi bronlar", value: newBookings, description: "Kutilayotgan" },
    { label: "Jami bronlar", value: bookings.length, description: "Barcha vaqt" },
    { label: "Xizmatlar", value: servicesRes.data?.length ?? 0, description: "Faol xizmatlar" },
    { label: "Blog postlar", value: blogRes.data?.length ?? 0, description: "Nashr etilgan" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Silver Rain Admin Panel</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader className="pb-2">
              <CardDescription>{s.label}</CardDescription>
              <CardTitle className="text-3xl">{s.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{s.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>So'ngi bronlar</CardTitle>
              <CardDescription>Oxirgi kelgan arizalar</CardDescription>
            </div>
            <a href="/admin/bookings" className="text-sm text-primary hover:underline">
              Barchasini ko'rish →
            </a>
          </div>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Hali bronlar yo'q</p>
          ) : (
            <div>
              {recent.map((b: any, i) => (
                <div key={b.id}>
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                        {b.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{b.name}</p>
                        <p className="text-xs text-muted-foreground">{b.phone}</p>
                      </div>
                      {b.service && <p className="text-sm text-muted-foreground hidden md:block">{b.service}</p>}
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={b.status === "new" ? "default" : b.status === "confirmed" ? "secondary" : "destructive"}>
                        {b.status === "new" ? "Yangi" : b.status === "confirmed" ? "Tasdiqlangan" : "Bekor"}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(b.created_at).toLocaleDateString("ru-RU")}
                      </span>
                    </div>
                  </div>
                  {i < recent.length - 1 && <Separator />}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="text-base">Ma'lumotlarni yuklash (bir marta)</CardTitle>
          <CardDescription>
            Saytdagi barcha xizmatlar, blog postlar va paketlarni Supabase ga yuklash
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AdminSeedButton />
        </CardContent>
      </Card>
    </div>
  );
}
