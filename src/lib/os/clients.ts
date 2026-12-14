// Visit statistics of clients, worked out from their bookings and payments.
import type { SupabaseClient } from "@supabase/supabase-js";

export type ClientStats = {
  visits: number;       // bookings that already took place (not cancelled, not no-show, not just a request)
  upcoming: number;
  noShows: number;
  sold: number;         // sum of those visits
  paid: number | null;  // null when the role may not see money
  first: string | null;
  last: string | null;
  next: string | null;
};

type Row = { client_id: string | null; starts_at: string | null; state: string; total: number | null };

export const EMPTY_STATS: ClientStats = { visits: 0, upcoming: 0, noShows: 0, sold: 0, paid: null, first: null, last: null, next: null };

export async function clientStats(db: SupabaseClient, ids: string[] | null, seesMoney: boolean): Promise<Map<string, ClientStats>> {
  const out = new Map<string, ClientStats>();
  if (ids && ids.length === 0) return out;
  let bq = db.from("bookings").select("client_id, starts_at, state, total").not("client_id", "is", null).limit(20000);
  if (ids) bq = bq.in("client_id", ids);
  const pq = seesMoney
    ? (ids ? db.from("payments").select("client_id, amount, is_refund").in("client_id", ids) : db.from("payments").select("client_id, amount, is_refund")).limit(20000)
    : null;
  const [{ data: bookings }, pay] = await Promise.all([bq, pq ?? Promise.resolve({ data: null })]);
  const now = new Date().toISOString();
  for (const b of (bookings ?? []) as Row[]) {
    if (!b.client_id) continue;
    const s = out.get(b.client_id) ?? { ...EMPTY_STATS, paid: seesMoney ? 0 : null };
    if (b.state === "no_show") s.noShows++;
    else if (b.state !== "cancelled" && b.state !== "requested" && b.starts_at) {
      if (b.starts_at <= now) {
        s.visits++;
        s.sold += Number(b.total ?? 0);
        if (!s.first || b.starts_at < s.first) s.first = b.starts_at;
        if (!s.last || b.starts_at > s.last) s.last = b.starts_at;
      } else {
        s.upcoming++;
        if (!s.next || b.starts_at < s.next) s.next = b.starts_at;
      }
    }
    out.set(b.client_id, s);
  }
  for (const p of (((pay as { data: unknown[] | null }).data ?? []) as { client_id: string | null; amount: number; is_refund: boolean }[])) {
    if (!p.client_id) continue;
    const s = out.get(p.client_id) ?? { ...EMPTY_STATS, paid: 0 };
    s.paid = (s.paid ?? 0) + (p.is_refund ? -p.amount : p.amount);
    out.set(p.client_id, s);
  }
  return out;
}

/** Segment as in the old system: new (one visit or none), repeat, lost (no visit for 90 days). */
export function segmentOf(s: ClientStats): "new" | "repeat" | "lost" {
  if (s.last && s.upcoming === 0 && Date.now() - new Date(s.last).getTime() > 90 * 86400000) return "lost";
  return s.visits >= 2 ? "repeat" : "new";
}

export function phoneDigits(p: string | null | undefined) {
  return (p ?? "").replace(/\D/g, "");
}
