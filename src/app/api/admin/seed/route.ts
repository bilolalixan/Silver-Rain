import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/adminSession";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { SERVICES, BLOG_POSTS, PACKAGES, TEAM, REVIEWS, BRANCHES } from "@/lib/data";

const GALLERY_DEFAULTS = [
  { src: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=85", alt: "СПА зона",           branch: "Silver Rain" },
  { src: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=85",  alt: "Бассейн",            branch: "Silver Rain" },
  { src: "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&q=85",     alt: "Кабинет",            branch: "Silver Rain" },
  { src: "https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=800&q=85",  alt: "Зона отдыха",        branch: "Silver Rain Bali" },
  { src: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=85",  alt: "Массажный зал",      branch: "Silver Rain Bali" },
  { src: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=85",  alt: "Интерьер",           branch: "Silver Rain Bali" },
  { src: "https://images.unsplash.com/photo-1583417267826-aebc4d1542e1?w=800&q=85",  alt: "Ритуальный кабинет", branch: "Silver Rain Ayol" },
  { src: "https://images.unsplash.com/photo-1559599101-f09722fb4948?w=800&q=85",     alt: "Процедурный зал",    branch: "Silver Rain Ayol" },
  { src: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=85",  alt: "СПА кабинет",        branch: "Silver Rain Ayol" },
];

// Fills the database from the built-in data in lib/data.ts. It only ADDS what
// is missing: existing rows are never overwritten or deleted, so edits made in
// the admin panel are safe.
export async function POST(req: NextRequest) {
  // Verify admin PIN
  if (!verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const supabase = getSupabaseAdmin();

  const results: Record<string, unknown> = {};

  // Seed services
  const serviceRows = SERVICES.map((s, i) => ({
    slug: s.slug,
    name_ru: s.title.ru,
    name_en: s.title.en,
    name_uz: s.title.uz,
    description_ru: s.description.ru,
    description_en: s.description.en,
    description_uz: s.description.uz,
    price: s.price,
    duration: s.duration.ru,
    category_ru: s.category.ru,
    branch: (s as { branch?: string }).branch ?? "",
    image: s.image,
    active: true,
    order_index: i,
  }));

  const { error: svcErr, count: svcCount } = await supabase
    .from("services")
    .upsert(serviceRows, { onConflict: "slug", ignoreDuplicates: true })
    .select();
  results.services = svcErr ? `Error: ${svcErr.message}` : `${serviceRows.length} ta xizmat qo'shildi`;

  // Seed blog posts
  const blogRows = BLOG_POSTS.map((p) => ({
    slug: p.slug,
    title_ru: p.title.ru,
    title_en: p.title.en,
    title_uz: p.title.uz,
    excerpt_ru: p.excerpt.ru,
    body_ru: (p as any).body?.ru ?? "",
    body_uz: (p as any).body?.uz ?? "",
    body_en: (p as any).body?.en ?? "",
    category_ru: p.category?.ru ?? "Спа",
    author: (p as any).author ?? "",
    image: p.image,
    date: p.date,
    read_time: p.readTime?.ru ?? "5 min",
    active: true,
  }));

  const { error: blogErr } = await supabase
    .from("blog_posts")
    .upsert(blogRows, { onConflict: "slug", ignoreDuplicates: true });
  results.blog = blogErr ? `Error: ${blogErr.message}` : `${blogRows.length} ta post qo'shildi`;

  // Seed packages
  const packageRows = PACKAGES.map((p) => ({
    id: p.id,
    name_ru: p.name,
    name_en: p.name,
    name_uz: p.name,
    description_ru: p.services?.map((s: any) => s.ru).join(", ") ?? "",
    description_en: p.services?.map((s: any) => s.en).join(", ") ?? "",
    description_uz: p.services?.map((s: any) => s.uz).join(", ") ?? "",
    price: p.price,
    duration: p.duration?.ru ?? "",
    image: "",
    badge: "",
    subtitle: p.subtitle,
    branch: p.branch,
    popular: p.popular,
    order_index: PACKAGES.indexOf(p),
    active: true,
  }));

  const { error: pkgErr } = await supabase
    .from("packages")
    .upsert(packageRows, { onConflict: "id", ignoreDuplicates: true });
  results.packages = pkgErr ? `Error: ${pkgErr.message}` : `${packageRows.length} ta paket qo'shildi`;

  // Seed team members — delete existing first to avoid duplicates
  const { count: teamExisting } = await supabase.from("team_members").select("id", { count: "exact", head: true });
  const teamRows = TEAM.map((m, i) => ({
    name: m.name,
    role_ru: m.role.ru,
    experience_ru: m.experience.ru,
    bio_ru: m.bio.ru,
    image: m.image,
    order_index: i,
    active: true,
  }));
  const { error: teamErr } = (teamExisting ?? 0) > 0
    ? { error: null }
    : await supabase.from("team_members").insert(teamRows);
  results.team = teamErr ? `Error: ${teamErr.message}` : `${teamRows.length} ta xodim qo'shildi`;

  // Seed reviews — delete existing first to avoid duplicates
  const { count: reviewsExisting } = await supabase.from("reviews").select("id", { count: "exact", head: true });
  const reviewRows = REVIEWS.map((r) => ({
    name: r.name,
    city: r.city,
    rating: r.rating,
    text_ru: r.text,
    service: r.service,
    avatar: r.avatar,
    active: true,
  }));
  const { error: reviewErr } = (reviewsExisting ?? 0) > 0
    ? { error: null }
    : await supabase.from("reviews").insert(reviewRows);
  results.reviews = reviewErr ? `Error: ${reviewErr.message}` : `${reviewRows.length} ta sharh qo'shildi`;

  // Seed hero slides — delete existing first
  const { count: heroExisting } = await supabase.from("hero_slides").select("id", { count: "exact", head: true });
  const heroRows = [
    {
      image: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=1800&q=90",
      label_ru: "Ташкент · Wellness & Spa",
      title_ru: "Обновите тело,\nразум и душу",
      subtitle_ru: "Silver Rain — пространство спокойствия, созданное для восстановления тела и разума.",
      title_uz: "Tana, aql va\nruhni yangilang",
      subtitle_uz: "Silver Rain — tana va aqlni tiklash uchun yaratilgan tinchlik makoni.",
      title_en: "Renew Body,\nMind and Soul",
      subtitle_en: "Silver Rain — a haven of tranquility for restoring body and mind.",
      order_index: 0,
      active: true,
    },
    {
      image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1800&q=90",
      label_ru: "Летняя акция · до 31 августа",
      title_ru: "Летний детокс:\n−20% на ритуалы",
      subtitle_ru: "Только в июле и августе: скидка 20% на все СПА-ритуалы при бронировании онлайн.",
      title_uz: "Yozgi detoks:\n−20% rituallar",
      subtitle_uz: "Faqat iyul va avgust: onlayn bron qilganda barcha spa rituallarda 20% chegirma.",
      title_en: "Summer Detox:\n−20% on Rituals",
      subtitle_en: "July and August only: 20% off all spa rituals when booking online.",
      order_index: 1,
      active: true,
    },
    {
      image: "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=1800&q=90",
      label_ru: "Подбор программы",
      title_ru: "Не знаете с чего\nначать?",
      subtitle_ru: "Позвоните или напишите нам — администратор поможет подобрать массаж или СПА-программу под ваш запрос.",
      title_uz: "Qayerdan\nboshlashni bilmayapsizmi?",
      subtitle_uz: "Qo'ng'iroq qiling yoki yozing — administrator sizga mos massaj yoki SPA dasturini tanlashga yordam beradi.",
      title_en: "Not Sure\nWhere to Start?",
      subtitle_en: "Call or message us — our administrator will help you choose a massage or spa programme that suits you.",
      order_index: 2,
      active: true,
    },
  ];
  const { error: heroErr } = (heroExisting ?? 0) > 0
    ? { error: null }
    : await supabase.from("hero_slides").insert(heroRows);
  results.hero = heroErr ? `Error: ${heroErr.message}` : `${heroRows.length} ta slayd qo'shildi`;

  // Seed gallery photos — delete existing first to avoid duplicates
  const { count: galleryExisting } = await supabase.from("gallery_photos").select("id", { count: "exact", head: true });
  const galleryRows = GALLERY_DEFAULTS.map((p, i) => ({
    image: p.src,
    alt_ru: p.alt,
    branch: p.branch,
    order_index: i,
    active: true,
  }));
  const { error: galleryErr } = (galleryExisting ?? 0) > 0
    ? { error: null }
    : await supabase.from("gallery_photos").insert(galleryRows);
  results.gallery = galleryErr ? `Error: ${galleryErr.message}` : `${galleryRows.length} ta rasm qo'shildi`;

  // Seed branches — delete existing first to avoid duplicates
  const { count: branchesExisting } = await supabase.from("branches").select("id", { count: "exact", head: true });
  const branchRows = BRANCHES.map((b, i) => ({
    slug: b.id,
    name: b.name,
    address_ru: b.address.ru, address_uz: b.address.uz, address_en: b.address.en,
    landmark_ru: b.landmark.ru, landmark_uz: b.landmark.uz, landmark_en: b.landmark.en,
    phone: b.phone,
    hours_ru: b.hours.ru, hours_uz: b.hours.uz, hours_en: b.hours.en,
    lat: b.lat,
    lng: b.lng,
    telegram: b.telegram,
    whatsapp: "",
    photos: b.photos,
    order_index: i,
    active: true,
  }));
  const { error: branchErr } = (branchesExisting ?? 0) > 0
    ? { error: null }
    : await supabase.from("branches").insert(branchRows);
  results.branches = branchErr ? `Error: ${branchErr.message}` : `${branchRows.length} ta filial qo'shildi`;

  return NextResponse.json({ success: true, results });
}
