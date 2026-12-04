import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";
import { BLOG_POSTS, type TR } from "@/lib/data";

function dbr(ru: string, uz: string, en: string): TR {
  const fallback = ru || uz || en || "";
  return {
    ru: ru || fallback,
    en: en || fallback,
    uz: uz || fallback,
    kz: fallback,
    ky: fallback,
    tr: en || fallback,
    az: en || fallback,
    uk: fallback,
    zh: en || fallback,
    es: en || fallback,
    tg: fallback,
  };
}

export type BlogPostData = typeof BLOG_POSTS[number];

type DbPost = {
  id: string;
  slug: string;
  title_ru: string; title_en: string; title_uz: string;
  excerpt_ru: string;
  body_ru?: string; body_uz?: string; body_en?: string;
  category_ru?: string;
  author?: string;
  image: string;
  date: string;
  read_time: string;
  active: boolean;
};

/** Plain-text summary from an article body: used when a post has no excerpt. */
function summary(body: string, max = 155): string {
  const text = body
    .replace(/[#>*_`|\[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:—–-]+$/, "") + "…";
}

export const getBlogPosts = unstable_cache(
  async (): Promise<BlogPostData[]> => {
    const { data } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("active", true)
      .order("date", { ascending: false });

    if (!data || data.length === 0) return BLOG_POSTS;

    return (data as DbPost[]).map((p) => {
      // The table only stores a Russian excerpt: reuse the translated
      // excerpt from lib/data.ts when the post exists there, otherwise
      // summarise the body in that language.
      const known = BLOG_POSTS.find((b) => b.slug === p.slug);
      const excerpt = (lang: "uz" | "en", body?: string) =>
        (known?.excerpt[lang] as string | undefined) || (body ? summary(body) : "");
      return {
      slug: p.slug,
      title: dbr(p.title_ru, p.title_uz, p.title_en),
      excerpt: dbr(p.excerpt_ru || summary(p.body_ru ?? ""), excerpt("uz", p.body_uz), excerpt("en", p.body_en)),
      body: dbr(p.body_ru ?? "", p.body_uz ?? "", p.body_en ?? ""),
      author: p.author ?? "",
      date: p.date,
      category: dbr(p.category_ru || "Спа", "", ""),
      readTime: dbr(p.read_time, "", ""),
      image: p.image,
      };
    }) as unknown as BlogPostData[];
  },
  ["blog-posts"],
  { revalidate: 30 }
);
