import type { NextConfig } from "next";
import { slugRedirects } from "./src/lib/slugMap";

const nextConfig: NextConfig = {
  compress: true,

  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1080, 1200, 1400, 1920],
    imageSizes: [16, 32, 64, 96, 128, 256],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.googleusercontent.com" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },

  async redirects() {
    // Services that are no longer on the menu: send old links to the services list.
    const removedServices = "deep-tissue-massage|japanese-stretch-massage|pressotherapy|thermo-scraping|ritual-hamman";
    return [
      // SEO-friendly slugs: old addresses → new ones.
      ...slugRedirects().map((r) => ({ ...r, permanent: true })),
      { source: `/services/:slug(${removedServices})`, destination: "/services", permanent: true },
      { source: `/:locale(uz|en)/services/:slug(${removedServices})`, destination: "/:locale/services", permanent: true },
      {
        source: "/:path*",
        has: [{ type: "host", value: "srhc.uz" }],
        destination: "https://silverrain.asia/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.srhc.uz" }],
        destination: "https://silverrain.asia/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.silverrain.asia" }],
        destination: "https://silverrain.asia/:path*",
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        source: "/(.*\\.(?:svg|png|jpg|jpeg|gif|ico|webp|avif))",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
};

export default nextConfig;
