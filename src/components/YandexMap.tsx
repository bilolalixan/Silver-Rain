"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    ymaps: any;
  }
}

interface Props {
  lat: number;
  lng: number;
  /** show Silver Rain branding card at bottom-right (default true) */
  branding?: boolean;
}

let scriptLoaded = false;
const callbacks: (() => void)[] = [];

function loadYmaps(cb: () => void) {
  if (scriptLoaded && window.ymaps?.ready) {
    window.ymaps.ready(cb);
    return;
  }
  callbacks.push(cb);
  if (document.querySelector('script[src*="api-maps.yandex"]')) return;
  const script = document.createElement("script");
  script.src = "https://api-maps.yandex.ru/2.1/?lang=ru_RU";
  script.async = true;
  script.onload = () => {
    scriptLoaded = true;
    window.ymaps.ready(() => callbacks.forEach((fn) => fn()));
  };
  document.head.appendChild(script);
}

export default function YandexMap({ lat, lng, branding = true }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    loadYmaps(initMap);
    return () => {
      if (mapRef.current) {
        mapRef.current.destroy();
        mapRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng]);

  function initMap() {
    if (!containerRef.current || mapRef.current) return;

    const map = new window.ymaps.Map(containerRef.current, {
      center: [lat, lng],
      zoom: 17,
      controls: ["zoomControl"],
      behaviors: ["drag", "scrollZoom"],
    });

    const MyLayout = window.ymaps.templateLayoutFactory.createClass(`
      <div style="
        width: 48px; height: 48px;
        background: #111111;
        border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 4px 20px rgba(0,0,0,0.45);
        position: absolute;
        transform: translate(-50%, -50%);
        cursor: pointer;
        border: 2px solid rgba(255,255,255,0.12);
      ">
        <img src="/logo.svg" style="width: 24px; height: 30px; filter: invert(1);" alt="Silver Rain" />
      </div>
    `);

    const placemark = new window.ymaps.Placemark(
      [lat, lng],
      { balloonContent: "<strong>Silver Rain Health Center</strong>" },
      {
        iconLayout: MyLayout,
        iconShape: { type: "Circle", coordinates: [0, 0], radius: 24 },
      }
    );

    map.geoObjects.add(placemark);
    mapRef.current = map;
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={containerRef} style={{ width: "100%", height: "calc(100% + 44px)" }} />
      {branding && (
        <div
          className="absolute bottom-3 right-3 flex items-center gap-2.5 rounded-[8px] shadow-lg"
          style={{ background: "#111111", padding: "8px 12px 8px 10px" }}
        >
          <div
            className="flex items-center justify-center rounded-[8px] shrink-0"
            style={{ width: 28, height: 28, background: "rgba(255,255,255,0.08)" }}
          >
            <img src="/logo.svg" style={{ width: 14, height: 18, filter: "invert(1)" }} alt="" />
          </div>
          <div>
            <p style={{ color: "#fff", fontSize: 11, fontWeight: 600, lineHeight: 1.3, letterSpacing: "-0.01em" }}>Silver Rain</p>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 9, lineHeight: 1.3 }}>Health Center</p>
          </div>
        </div>
      )}
    </div>
  );
}
