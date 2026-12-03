import type { Metadata } from "next";

export function geoMetadata(title: string, description: string, slug: string): Metadata {
  return {
    title: { absolute: `${title} | Silver Rain Health Center` },
    description,
    alternates: { canonical: `https://silverrain.asia/${slug}` },
    openGraph: { title, description, url: `https://silverrain.asia/${slug}` },
  };
}
