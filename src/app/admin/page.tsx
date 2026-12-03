export const dynamic = "force-dynamic";

import Link from "next/link";
import {
  ArrowUpRight, CalendarCheck, CalendarClock, Inbox, MessageSquareText, Images, Type,
  Sparkles, Package, Newspaper, MapPin, Users, Star, GalleryHorizontalEnd, ShieldAlert,
} from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { Avatar, Panel, PanelHeader, StatusPill } from "./_ui/kit";
import { timeAgo } from "./_ui/format";
import AdminSeedButton from "./AdminSeedButton";

type BookingRow = { id: string; status: string; name: string; phone: string; service: string | null; date: string | null; time: string | null; created_at: string };
type FeedbackRow = { id: string; name: string; message: string | null; created_at: string };

function daysAgo(n: number) {
  return Date.now() - n * 86400_000;
}

function greeting() {
  const h = Number(new Date().toLocaleString("en-US", { hour: "numeric", hour12: false, timeZone: "Asia/Tashkent" }));
  if (h < 5) return "Xayrli tun";
  if (h < 12) return "Xayrli tong";
  if (h < 18) return "Xayrli kun";
  return "Xayrli kech";
}

export default async function AdminDashboard() {
  const db = getSupabaseAdmin();
  const count = (table: string) => db.from(table).select("id", { count: "exact", head: true });
  const [bookingsRes, feedbackRes, services, packages, blog, slides, branches, team, reviews, gallery] = await Promise.all([
    db.from("bookings").select("id, status, name, phone, service, date, time, created_at").order("created_at", { ascending: false }),
    db.from("feedback").select("id, name, message, created_at").order("created_at", { ascending: false }).limit(4),
    count("services"), count("packages"), count("blog_posts"), count("hero_slides"),
    count("branches"), count("team_members"), count("reviews"), count("gallery_photos"),
  ]);

  const bookings = (bookingsRes.data ?? []) as BookingRow[];
  const feedback = (feedbackRes.data ?? []) as FeedbackRow[];
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Tashkent" });
  const weekAgo = daysAgo(7);

  const newCount = bookings.filter((b) => b.status === "new").length;
  const todayCount = bookings.filter((b) => new Date(b.created_at).toLocaleDateString("en-CA", { timeZone: "Asia/Tashkent" }) === today).length;
  const weekCount = bookings.filter((b) => new Date(b.created_at).getTime() >= weekAgo).length;
  const confirmed = bookings.filter((b) => b.status === "confirmed").length;
  const cancelled = bookings.filter((b) => b.status === "cancelled").length;
  const pending = bookings.filter((b) => b.status === "new").slice(0, 6);

  const stats = [
    { label: "Javob kutayotgan", value: newCount, hint: "yangi bronlar", icon: Inbox, href: "/admin/bookings?status=new", dark: true },
    { label: "Bugun kelgan", value: todayCount, hint: "bron", icon: CalendarClock, href: "/admin/bookings" },
    { label: "Oxirgi 7 kun", value: weekCount, hint: "bron", icon: CalendarCheck, href: "/admin/bookings" },
    { label: "Jami bronlar", value: bookings.length, hint: `${confirmed} tasdiqlangan · ${cancelled} bekor`, icon: CalendarCheck, href: "/admin/bookings" },
  ];

  const sections = [
    { href: "/admin/hero", label: "Bosh slayder", desc: "Bosh sahifadagi katta rasmlar", icon: Images, n: slides.count },
    { href: "/admin/content", label: "Matnlar va SEO", desc: "Bloklar, FAQ, Google sarlavhasi", icon: Type, n: null },
    { href: "/admin/services", label: "Xizmatlar", desc: "Narx, tavsif, rasm", icon: Sparkles, n: services.count },
    { href: "/admin/packages", label: "Paketlar", desc: "SPA dasturlari", icon: Package, n: packages.count },
    { href: "/admin/blog", label: "Blog", desc: "Maqolalar", icon: Newspaper, n: blog.count },
    { href: "/admin/branches", label: "Filiallar", desc: "Manzil, telefon, ish vaqti", icon: MapPin, n: branches.count },
    { href: "/admin/team", label: "Jamoa", desc: "Mutaxassislar", icon: Users, n: team.count },
    { href: "/admin/reviews", label: "Sharhlar", desc: "Mijozlar sharhlari", icon: Star, n: reviews.count },
    { href: "/admin/gallery", label: "Galereya", desc: "Interyer rasmlari", icon: GalleryHorizontalEnd, n: gallery.count },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight">{greeting()} 👋</h1>
        <p className="text-sm text-neutral-500">
          {newCount > 0
            ? <>Sizni <b className="text-neutral-900">{newCount} ta yangi bron</b> kutmoqda. Mijozlarga tezroq qo&apos;ng&apos;iroq qiling.</>
            : "Barcha bronlar ko'rib chiqilgan. Ajoyib!"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className={
              "group rounded-[24px] p-5 transition-transform hover:-translate-y-0.5 " +
              (s.dark ? "bg-neutral-900 text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,0.5)]" : "bg-white border border-black/[0.04] shadow-[0_1px_2px_rgba(0,0,0,0.04)]")
            }
          >
            <div className="flex items-center justify-between">
              <span className={"flex h-9 w-9 items-center justify-center rounded-full " + (s.dark ? "bg-white/10" : "bg-neutral-100 text-neutral-600")}>
                <s.icon className="h-4 w-4" />
              </span>
              <ArrowUpRight className={"h-4 w-4 opacity-40 group-hover:opacity-100 " + (s.dark ? "" : "text-neutral-500")} />
            </div>
            <p className="mt-6 text-[34px] font-semibold leading-none tracking-tight">{s.value}</p>
            <p className={"mt-2 text-[13px] font-medium " + (s.dark ? "text-white/90" : "text-neutral-800")}>{s.label}</p>
            <p className={"text-xs " + (s.dark ? "text-white/50" : "text-neutral-400")}>{s.hint}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Panel>
          <PanelHeader
            icon={<Inbox className="h-4 w-4" />}
            title="Javob kutayotgan bronlar"
            subtitle="Eng yangisi tepada"
            action={<Link href="/admin/bookings" className="flex h-8 items-center gap-1 rounded-full border border-black/[0.08] px-3 text-[13px] font-medium hover:bg-neutral-50">Hammasi <ArrowUpRight className="h-3.5 w-3.5" /></Link>}
          />
          <div className="px-3 pb-3">
            {pending.length === 0 ? (
              <div className="rounded-2xl bg-neutral-50 px-4 py-10 text-center text-sm text-neutral-500">Yangi bronlar yo&apos;q 🎉</div>
            ) : (
              pending.map((b) => (
                <Link key={b.id} href={`/admin/bookings?id=${b.id}`} className="flex items-center gap-3 rounded-2xl px-2 py-2.5 hover:bg-neutral-50">
                  <Avatar name={b.name} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{b.name}</p>
                    <p className="truncate text-xs text-neutral-500">{b.service || "Xizmat ko'rsatilmagan"}{b.date ? ` · ${b.date}${b.time ? ` ${b.time}` : ""}` : ""}</p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <StatusPill status={b.status} />
                    <p className="mt-1 text-[11px] text-neutral-400">{timeAgo(b.created_at)}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </Panel>

        <Panel>
          <PanelHeader
            icon={<MessageSquareText className="h-4 w-4" />}
            title="So'nggi fikrlar"
            action={<Link href="/admin/feedback" className="flex h-8 items-center gap-1 rounded-full border border-black/[0.08] px-3 text-[13px] font-medium hover:bg-neutral-50">Hammasi <ArrowUpRight className="h-3.5 w-3.5" /></Link>}
          />
          <div className="space-y-2 px-4 pb-4">
            {feedback.length === 0 ? (
              <div className="rounded-2xl bg-neutral-50 px-4 py-10 text-center text-sm text-neutral-500">Hozircha fikrlar yo&apos;q</div>
            ) : (
              feedback.map((f) => (
                <div key={f.id} className="rounded-2xl bg-neutral-50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold">{f.name}</p>
                    <span className="shrink-0 text-[11px] text-neutral-400">{timeAgo(f.created_at)}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[13px] text-neutral-600">{f.message || "—"}</p>
                </div>
              ))
            )}
          </div>
        </Panel>
      </div>

      <Panel>
        <PanelHeader title="Saytni tahrirlash" subtitle="Bo'limni tanlang — o'zgarishlar saytda taxminan 30 soniyada ko'rinadi" />
        <div className="grid gap-2 px-3 pb-3 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((s) => (
            <Link key={s.href} href={s.href} className="group flex items-center gap-3 rounded-2xl bg-neutral-50 p-3.5 transition-colors hover:bg-neutral-100">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-neutral-700 shadow-sm"><s.icon className="h-[18px] w-[18px]" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{s.label}</p>
                <p className="truncate text-xs text-neutral-500">{s.desc}</p>
              </div>
              {s.n !== null && <span className="rounded-full bg-white px-2 text-xs font-semibold text-neutral-600">{s.n ?? 0}</span>}
              <ArrowUpRight className="h-4 w-4 text-neutral-300 group-hover:text-neutral-700" />
            </Link>
          ))}
        </div>
      </Panel>

      <details className="group rounded-[24px] border border-dashed border-red-200 bg-white/60 p-5">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-neutral-500">
          <ShieldAlert className="h-4 w-4 text-red-500" /> Texnik amallar (faqat zarur bo&apos;lsa)
        </summary>
        <div className="mt-4 space-y-3">
          <p className="text-sm text-neutral-500">Barcha bo&apos;limlarni koddagi boshlang&apos;ich namunalar bilan qayta to&apos;ldiradi. Odatda kerak emas.</p>
          <AdminSeedButton />
        </div>
      </details>
    </div>
  );
}
