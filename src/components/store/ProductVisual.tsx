import type { Visual } from "@/lib/store/data";

/**
 * Placeholder product picture: a soft tone with a line drawing of the item.
 * Replaced by real photos once products come from the admin panel.
 */
const S = { fill: "none", stroke: "#1a1a1a", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Drawing({ kind }: { kind: Visual }) {
  switch (kind) {
    case "drop":
      return (
        <g {...S}>
          <rect x="44" y="20" width="12" height="10" rx="2" />
          <path d="M41 30h18v8c6 3 9 8 9 14v34a6 6 0 0 1-6 6H38a6 6 0 0 1-6-6V52c0-6 3-11 9-14z" />
          <path d="M38 60h24M38 74h16" opacity=".5" />
        </g>
      );
    case "jar":
      return (
        <g {...S}>
          <rect x="26" y="34" width="48" height="10" rx="3" />
          <path d="M28 44h44v38a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6z" />
          <path d="M36 62h28" opacity=".5" />
        </g>
      );
    case "flame":
      return (
        <g {...S}>
          <path d="M50 24c5 6 7 10 4 15-2 3-6 3-8 0-2-4 1-9 4-15z" />
          <path d="M50 40v6" />
          <path d="M30 46h40v36a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6z" />
          <path d="M30 56h40" opacity=".5" />
        </g>
      );
    case "diffuser":
      return (
        <g {...S}>
          <path d="M46 46 36 14M50 46V12M54 46l10-32" />
          <path d="M44 46h12v6c8 3 12 9 12 16v14a6 6 0 0 1-6 6H38a6 6 0 0 1-6-6V68c0-7 4-13 12-16z" />
        </g>
      );
    case "robe":
      return (
        <g {...S}>
          <path d="M38 18 50 34l12-16 18 8-6 20-8-3v41H34V43l-8 3-6-20z" />
          <path d="M50 34v54M42 58h16" opacity=".6" />
        </g>
      );
    case "towel":
      return (
        <g {...S}>
          <rect x="22" y="60" width="56" height="16" rx="3" />
          <rect x="26" y="44" width="48" height="16" rx="3" />
          <rect x="32" y="30" width="36" height="14" rx="3" />
          <path d="M22 70h56" opacity=".4" />
        </g>
      );
    case "slippers":
      return (
        <g {...S}>
          <path d="M30 24c7 0 11 6 11 16v38a8 8 0 0 1-16 0V40c0-10 0-16 5-16z" />
          <path d="M66 24c7 0 11 6 11 16v38a8 8 0 0 1-16 0V40c0-10 0-16 5-16z" />
          <path d="M25 44h16M61 44h16" opacity=".6" />
        </g>
      );
    case "gift":
      return (
        <g {...S}>
          <rect x="24" y="42" width="52" height="44" rx="3" />
          <rect x="20" y="32" width="60" height="10" rx="2" />
          <path d="M50 32v54M50 32c-4-10-16-12-16-4 0 4 8 4 16 4zM50 32c4-10 16-12 16-4 0 4-8 4-16 4z" />
        </g>
      );
    case "leaf":
      return (
        <g {...S}>
          <path d="M26 78C26 44 46 24 78 22c0 34-18 56-52 56z" />
          <path d="M26 78 60 40M40 62h14M48 52h12" opacity=".6" />
        </g>
      );
  }
}

export default function ProductVisual({ kind, tone, className = "", small = false }: { kind: Visual; tone: string; className?: string; small?: boolean }) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ backgroundColor: tone }}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.55),transparent_60%)]" />
      <svg viewBox="0 0 100 100" className={`absolute inset-0 m-auto [&_*]:[vector-effect:non-scaling-stroke] ${small ? "w-[70%] h-[70%]" : "w-[52%] h-[52%]"} transition-transform duration-700 ease-out group-hover:scale-[1.06]`} aria-hidden>
        <Drawing kind={kind} />
      </svg>
    </div>
  );
}
