// Small SVG charts for the dashboard (server-rendered, no chart library).
import { cn } from "@/lib/utils";

export const PALETTE = ["#2E7CF6", "#16A34A", "#F59E0B", "#E5484D", "#7C5CFC", "#06B6D4", "#EC4899", "#84CC16", "#64748B", "#F97316"];

const short = (n: number) =>
  Math.abs(n) >= 1e9 ? `${(n / 1e9).toFixed(1)} mlrd` : Math.abs(n) >= 1e6 ? `${(n / 1e6).toFixed(1)} mln` : Math.abs(n) >= 1e3 ? `${Math.round(n / 1e3)} ming` : String(Math.round(n));
export { short as shortNum };

/** Bars per period (e.g. revenue per day) with an optional line (e.g. expenses). */
export function BarLineChart({ labels, bars, line, barName, lineName, height = 180, money = true }: {
  labels: string[]; bars: number[]; line?: number[]; barName: string; lineName?: string; height?: number; money?: boolean;
}) {
  const W = 640, H = height, L = 44, B = 22, T = 8;
  const max = Math.max(1, ...bars, ...(line ?? []));
  const n = Math.max(1, labels.length);
  const step = (W - L - 4) / n;
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const every = Math.ceil(n / 12);
  const fmt = (v: number) => (money ? short(v) : String(Math.round(v)));
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={barName}>
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line x1={L} x2={W} y1={y(max * f)} y2={y(max * f)} stroke="#EEF0F3" />
            <text x={L - 6} y={y(max * f) + 3} textAnchor="end" fontSize="9" fill="#8A8F98">{fmt(max * f)}</text>
          </g>
        ))}
        {bars.map((v, i) => (
          <rect key={i} x={L + i * step + step * 0.18} y={y(v)} width={Math.max(1, step * 0.64)} height={Math.max(0, H - B - y(v))} rx={2} fill="#2E7CF6">
            <title>{`${labels[i]}: ${fmt(v)}`}</title>
          </rect>
        ))}
        {line && line.length > 1 && (
          <polyline fill="none" stroke="#E5484D" strokeWidth={1.8} strokeLinejoin="round"
            points={line.map((v, i) => `${L + i * step + step / 2},${y(v)}`).join(" ")} />
        )}
        {line?.map((v, i) => <circle key={i} cx={L + i * step + step / 2} cy={y(v)} r={2} fill="#E5484D"><title>{`${labels[i]}: ${fmt(v)}`}</title></circle>)}
        {labels.map((l, i) => i % every === 0 && (
          <text key={i} x={L + i * step + step / 2} y={H - 6} textAnchor="middle" fontSize="9" fill="#8A8F98">{l}</text>
        ))}
      </svg>
      <div className="mt-1 flex gap-3 text-[11px] text-[#5B616B]">
        <span className="flex items-center gap-1"><span className="size-2 rounded-sm bg-[#2E7CF6]" />{barName}</span>
        {lineName && <span className="flex items-center gap-1"><span className="h-0.5 w-3 bg-[#E5484D]" />{lineName}</span>}
      </div>
    </div>
  );
}

/** Donut with legend: share of each part. */
export function Donut({ parts, center, sub, money = false }: { parts: { label: string; value: number; color?: string }[]; center?: string; sub?: string; money?: boolean }) {
  const total = parts.reduce((t, p) => t + Math.max(0, p.value), 0);
  const R = 42, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 110 110" className="size-28 shrink-0" role="img" aria-label={center ?? "diagramma"}>
        <circle cx="55" cy="55" r={R} fill="none" stroke="#F1F2F4" strokeWidth="14" />
        {total > 0 && parts.map((p, i) => {
          const len = (Math.max(0, p.value) / total) * C;
          const el = (
            <circle key={i} cx="55" cy="55" r={R} fill="none" stroke={p.color ?? PALETTE[i % PALETTE.length]} strokeWidth="14"
              strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acc} transform="rotate(-90 55 55)">
              <title>{`${p.label}: ${money ? short(p.value) : p.value}`}</title>
            </circle>
          );
          acc += len;
          return el;
        })}
        <text x="55" y={sub ? 54 : 59} textAnchor="middle" fontSize="15" fontWeight="600" fill="#0F1115">{center ?? (money ? short(total) : total)}</text>
        {sub && <text x="55" y="68" textAnchor="middle" fontSize="8" fill="#8A8F98">{sub}</text>}
      </svg>
      <div className="min-w-0 flex-1 space-y-1">
        {parts.length === 0 && <p className="text-[12px] text-[#A3A8B0]">Ma&apos;lumot yo&apos;q</p>}
        {parts.map((p, i) => (
          <div key={i} className="flex items-center gap-1.5 text-[12px]">
            <span className="size-2 shrink-0 rounded-sm" style={{ background: p.color ?? PALETTE[i % PALETTE.length] }} />
            <span className="min-w-0 flex-1 truncate">{p.label}</span>
            <span className="tabular-nums text-[#5B616B]">{money ? short(p.value) : p.value}</span>
            <span className="w-9 text-right tabular-nums text-[#8A8F98]">{total ? Math.round((p.value / total) * 100) : 0}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Ranked list with a bar behind each value. */
export function RankList({ rows, money = true, empty = "Ma'lumot yo'q" }: {
  rows: { label: string; value: number; sub?: string; href?: string; extra?: string }[]; money?: boolean; empty?: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (rows.length === 0) return <p className="py-2 text-[12px] text-[#A3A8B0]">{empty}</p>;
  return (
    <div className="space-y-1">
      {rows.map((r, i) => (
        <div key={i} className="relative overflow-hidden rounded-md px-2 py-1">
          <div className="absolute inset-y-0 left-0 bg-[#EAF2FE]" style={{ width: `${(r.value / max) * 100}%` }} />
          <div className="relative flex items-center gap-2 text-[12px]">
            <span className="w-4 shrink-0 text-right tabular-nums text-[#8A8F98]">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate">
              {r.href ? <a href={r.href} className="font-medium hover:text-[#2E7CF6]">{r.label}</a> : <span className="font-medium">{r.label}</span>}
              {r.sub && <span className="text-[#8A8F98]"> · {r.sub}</span>}
            </span>
            {r.extra && <span className="shrink-0 tabular-nums text-[#8A8F98]">{r.extra}</span>}
            <span className="shrink-0 font-semibold tabular-nums">{money ? short(r.value) : r.value}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Rows × columns of intensity (e.g. weekday × hour). */
export function Heatmap({ rows, cols, values, unit }: { rows: string[]; cols: string[]; values: number[][]; unit: string }) {
  const max = Math.max(1, ...values.flat());
  return (
    <div className="overflow-x-auto">
      <div className="inline-grid gap-[2px]" style={{ gridTemplateColumns: `28px repeat(${cols.length}, minmax(16px, 1fr))` }}>
        <div />
        {cols.map((c, i) => <div key={i} className="text-center text-[9px] text-[#8A8F98]">{i % 2 === 0 ? c : ""}</div>)}
        {rows.map((r, ri) => (
          <div key={r} className="contents">
            <div className="pr-1 text-right text-[10px] leading-4 text-[#5B616B]">{r}</div>
            {values[ri].map((v, ci) => (
              <div key={ci} className={cn("h-4 rounded-[3px]", v === 0 && "bg-[#F3F4F6]")}
                style={v > 0 ? { background: `rgba(46,124,246,${0.15 + 0.85 * (v / max)})` } : undefined}
                title={`${r} ${cols[ci]}: ${v} ${unit}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Funnel: each stage as a bar, with conversion from the first stage. */
export function Funnel({ stages }: { stages: { label: string; value: number }[] }) {
  const first = Math.max(1, stages[0]?.value ?? 1);
  return (
    <div className="space-y-1.5">
      {stages.map((s, i) => (
        <div key={i}>
          <div className="mb-0.5 flex justify-between text-[12px]"><span>{s.label}</span><span className="tabular-nums text-[#5B616B]">{s.value} · {Math.round((s.value / first) * 100)}%</span></div>
          <div className="h-2.5 rounded-full bg-[#F1F2F4]"><div className="h-2.5 rounded-full" style={{ width: `${(s.value / first) * 100}%`, background: PALETTE[i % PALETTE.length] }} /></div>
        </div>
      ))}
    </div>
  );
}
