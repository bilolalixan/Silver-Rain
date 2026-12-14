// Silver Rain OS: IP telephony as a pluggable adapter. A provider's webhook
// body is turned into one CallEvent and saved with os_ingest_call. Nothing is
// connected until OS_TELEPHONY_PROVIDER and OS_TELEPHONY_SECRET are set, and
// only "generic" has a mapping today: the others are written once the
// provider is chosen, against that provider's own webhook documentation.

export type CallResult = "answered" | "missed" | "no_answer" | "busy";
export type CallEvent = {
  provider: string; provider_call_id: string; direction: "in" | "out"; phone: string;
  started_at: string | null; duration_sec: number; result: CallResult; recording_url: string | null; staff_phone: string | null;
};

export const PROVIDERS: Record<string, { label: string; mapped: boolean }> = {
  generic: { label: "Umumiy JSON (o'zimizning format)", mapped: true },
  onlinepbx: { label: "OnlinePBX", mapped: false },
  sipuni: { label: "Sipuni", mapped: false },
  zadarma: { label: "Zadarma", mapped: false },
  binotel: { label: "Binotel", mapped: false },
};

type Obj = Record<string, unknown>;
const str = (v: unknown, max = 500) => (typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, max) : "");

/**
 * Generic format, for any PBX or a small bridge script:
 * { "id": "call-123", "direction": "in" | "out", "phone": "+998901234567",
 *   "started_at": "2026-12-14T10:00:00+05:00", "duration": 125,
 *   "status": "answered" | "missed" | "no_answer" | "busy",
 *   "recording_url": "https://...", "staff_phone": "+998..." }
 */
function mapGeneric(b: Obj): CallEvent | null {
  const id = str(b.id, 200);
  const direction = str(b.direction) === "out" ? "out" : str(b.direction) === "in" ? "in" : null;
  const phone = str(b.phone, 40).replace(/\D/g, "");
  const status = str(b.status);
  if (!id || !direction || phone.length < 7) return null;
  const result: CallResult = (["answered", "missed", "no_answer", "busy"] as const).find((x) => x === status) ?? (direction === "in" ? "missed" : "no_answer");
  const started = str(b.started_at);
  const rec = str(b.recording_url, 1000);
  return {
    provider: "generic", provider_call_id: id, direction, phone,
    started_at: started && !Number.isNaN(Date.parse(started)) ? new Date(started).toISOString() : null,
    duration_sec: Math.max(0, Math.min(86399, Math.round(Number(b.duration) || 0))),
    result, recording_url: rec.startsWith("https://") ? rec : null, staff_phone: str(b.staff_phone, 40) || null,
  };
}

export function mapCall(provider: string, body: unknown): CallEvent | null {
  const b = body && typeof body === "object" && !Array.isArray(body) ? (body as Obj) : {};
  if (provider === "generic") return mapGeneric(b);
  return null;   // provider not mapped yet
}
