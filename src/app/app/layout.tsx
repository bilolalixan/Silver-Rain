import type { Metadata, Viewport } from "next";

// Silver Rain OS installs on a phone as its own app ("Add to Home Screen"):
// standalone window, own icon, white status bar, content kept clear of the notch.
export const metadata: Metadata = {
  manifest: "/os/manifest.webmanifest",
  applicationName: "Silver Rain OS",
  appleWebApp: { capable: true, title: "SR OS", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/os/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/os/apple-touch-icon.png", sizes: "180x180" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export default function OsRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
