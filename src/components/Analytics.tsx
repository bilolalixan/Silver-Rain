"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import ContactTracker from "./ContactTracker";

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
    dataLayer: unknown[];
    fbq: (...args: unknown[]) => void;
    _fbq: unknown;
    ym: (...args: unknown[]) => void;
  }
}

const GA_ID_DEFAULT = process.env.NEXT_PUBLIC_GA_ID || "";
const GA_ID_SILVERRAIN_ASIA = process.env.NEXT_PUBLIC_GA_ID_SILVERRAIN_ASIA || "";
// Google Ads conversion tag — same account across all domains, no per-domain split needed.
const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "";
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
const YANDEX_METRIKA_ID = process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID || "";

function resolveGaId(hostname: string): string {
  if (hostname === "silverrain.asia" || hostname === "www.silverrain.asia") {
    return GA_ID_SILVERRAIN_ASIA || GA_ID_DEFAULT;
  }
  return GA_ID_DEFAULT;
}

export default function Analytics() {
  const [gaId, setGaId] = useState("");

  useEffect(() => {
    setGaId(resolveGaId(window.location.hostname));
    // Meta Pixel init + PageView are handled once by the "meta-pixel" Script
    // block below — calling fbq('init', ...) again here just re-registers
    // the same pixel and logs Meta's "Duplicate Pixel ID" warning.
  }, []);

  // Stable, build-time-known id used purely to load the gtag.js library once.
  // gaId is only known after mount (it depends on hostname), so it must never
  // gate whether/when this script tag itself mounts.
  const scriptSrcId = GOOGLE_ADS_ID || GA_ID_DEFAULT;

  if (!scriptSrcId && !META_PIXEL_ID && !YANDEX_METRIKA_ID) return null;

  return (
    <>
      <ContactTracker />
      {scriptSrcId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${scriptSrcId}`}
            strategy="afterInteractive"
          />
          <Script id="gtag-base" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              ${GOOGLE_ADS_ID ? `gtag('config', '${GOOGLE_ADS_ID}');` : ""}
            `}
          </Script>
        </>
      )}
      {gaId && (
        // Separate script, mounted only once gaId resolves client-side (after
        // hostname detection) — keeping it independent of gtag-base avoids
        // that always-mounted script capturing a stale empty gaId.
        <Script id="ga-config" strategy="afterInteractive">
          {`window.gtag && gtag('config', '${gaId}');`}
        </Script>
      )}
      {META_PIXEL_ID && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${META_PIXEL_ID}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}
      {YANDEX_METRIKA_ID && (
        <>
          <Script id="yandex-metrika" strategy="afterInteractive">
            {`
              (function(m,e,t,r,i,k,a){
                  m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
                  m[i].l=1*new Date();
                  for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
                  k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
              })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=${YANDEX_METRIKA_ID}', 'ym');

              ym(${YANDEX_METRIKA_ID}, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});
            `}
          </Script>
          <noscript>
            <div>
              <img src={`https://mc.yandex.ru/watch/${YANDEX_METRIKA_ID}`} style={{ position: "absolute", left: "-9999px" }} alt="" />
            </div>
          </noscript>
        </>
      )}
    </>
  );
}
