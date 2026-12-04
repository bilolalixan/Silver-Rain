import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BLOG_POSTS } from "@/lib/data";
import { getBlogPosts } from "@/lib/blogPosts";
import { formatDate } from "@/lib/utils";
import { StaggerContainer, StaggerItem } from "@/components/motion";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";
import { blogSlug, blogKey } from "@/lib/slugMap";

export const revalidate = 30;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: blogSlug(p.slug) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const posts = await getBlogPosts();
  const post = posts.find((p) => p.slug === blogKey(slug));
  if (!post) return {};
  const locale = await getLocale();
  const { canonical, languages } = buildAlternates(`/blog/${slug}`, locale);
  return {
    title: { absolute: `${post.title[locale] || post.title.ru} | Silver Rain` },
    description: (post.excerpt[locale] || post.excerpt.ru).replace(/\s+/g, " ").trim(),
    openGraph: { images: [{ url: post.image }] },
    alternates: { canonical, languages },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const posts = await getBlogPosts();
  const post = posts.find((p) => p.slug === blogKey(slug));
  if (!post) notFound();

  const related = posts.filter((p) => p.slug !== blogKey(slug)).slice(0, 2);

  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title.ru,
    description: post.excerpt.ru,
    image: post.image,
    datePublished: post.date,
    dateModified: post.date,
    author: { "@type": "Organization", name: "Silver Rain Health Center" },
    publisher: {
      "@type": "Organization",
      name: "Silver Rain Health Center",
      logo: { "@type": "ImageObject", url: "https://silverrain.asia/logo-dark.svg" },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": `https://silverrain.asia/blog/${slug}` },
  };

  return (
    <div className="pt-[68px] bg-sr-bg min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      {/* Back link */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-[13px] text-sr-text/55 border border-sr-border bg-transparent px-5 h-9 rounded-[8px] hover:text-sr-text font-normal transition-all duration-200"
        >
          <ArrowLeft size={13} /> Все статьи
        </Link>
      </div>

      <article className="max-w-[720px] mx-auto px-6 md:px-10 pb-24">

        {/* Meta */}
        <div className="mb-7">
          <div className="flex items-center gap-2.5 mb-5">
            <span className="text-[10px] tracking-[0.06em] text-sr-text">{post.category.ru}</span>
            <span className="text-sr-text">·</span>
            <span className="text-[12px] text-sr-text">{post.readTime.ru} чтения</span>
            <span className="text-sr-text">·</span>
            <span className="text-[12px] text-sr-text">{formatDate(post.date)}</span>
          </div>
          <h1 className="text-[32px] md:text-[44px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.12] mb-5">
            {post.title.ru}
          </h1>
          <p className="text-[16px] text-sr-text leading-[1.75]">{post.excerpt.ru}</p>
        </div>

        {/* Hero image */}
        <div className="aspect-[16/9] overflow-hidden rounded-[8px] mb-10 bg-[#E6E6E6]">
          <Image
            src={post.image}
            alt={post.title.ru}
            width={800}
            height={450}
            className="w-full h-full object-cover"
            priority
          />
        </div>

        {/* Author */}
        {"author" in post && post.author && (
          <p className="text-[12px] text-sr-text/40 mb-8 -mt-2">
            Автор: <span className="text-sr-text/60">{post.author as string}</span>
          </p>
        )}

        {/* Body */}
        <div className="space-y-5 text-[14.5px] text-sr-text leading-[1.85]">
          {"body" in post && post.body
            ? (post.body as Record<string, string>).ru.split("\n\n").map((para, i) => (
                <p key={i}>{para}</p>
              ))
            : <p>{post.excerpt.ru}</p>
          }
        </div>

        {/* CTA block */}
        <div className="mt-12 bg-sr-primary rounded-[8px] p-8">
          <p className="text-[11px] tracking-[0.06em] text-white/35 mb-3">Бесплатно</p>
          <h3 className="text-[20px] font-semibold text-white mb-2.5 tracking-[-0.01em]">Хотите попробовать?</h3>
          <p className="text-[13.5px] text-white/45 mb-6 leading-[1.7]">
            Запишитесь на процедуру и получите бесплатную консультацию специалиста.
          </p>
          <Link
            href="/booking"
            className="inline-flex items-center gap-2 bg-sr-surface text-sr-text font-medium text-[13.5px] px-6 h-11 rounded-[8px] hover:bg-sr-bg transition-colors"
          >
            Записаться <ArrowRight size={13} />
          </Link>
        </div>

        {/* Related posts */}
        {related.length > 0 && (
          <div className="mt-16 pt-8 border-t border-sr-border">
            <p className="text-[11px] tracking-[0.06em] text-sr-text/40 mb-4">Читайте также</p>
            <StaggerContainer className="flex flex-col">
              {related.map((r, i) => (
                <StaggerItem key={r.slug}>
                  <Link
                    href={`/blog/${blogSlug(r.slug)}`}
                    className={`group flex items-center justify-between gap-6 py-4 ${i < related.length - 1 ? "border-b border-sr-border" : ""} hover:opacity-60 transition-opacity`}
                  >
                    <div>
                      <p className="text-[10.5px] text-sr-text/40 mb-1">{r.category.ru}</p>
                      <h4 className="text-[14px] font-medium text-sr-text leading-snug">{r.title.ru}</h4>
                    </div>
                    <ArrowRight size={15} className="shrink-0 text-sr-text/30 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        )}

      </article>
    </div>
  );
}
