// Conversion events for Meta Pixel and Yandex Metrica.
// Every call is guarded: with an ad blocker fbq / ym are simply missing,
// and the site must keep working. Never pass a customer's name or phone here.

const YM_ID = Number(process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID || 110862002);

type Fn = (...args: unknown[]) => void;
const fbq = (): Fn | null =>
  typeof window !== "undefined" && typeof (window as { fbq?: unknown }).fbq === "function"
    ? (window as unknown as { fbq: Fn }).fbq
    : null;
const ym = (): Fn | null =>
  typeof window !== "undefined" && typeof (window as { ym?: unknown }).ym === "function"
    ? (window as unknown as { ym: Fn }).ym
    : null;

function eventId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  } catch {
    /* insecure context — fall through */
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function safe(run: () => void) {
  try {
    run();
  } catch {
    /* analytics must never break the page */
  }
}

export function trackLead(p: {
  contentName: string;
  category: "procedure" | "gift_certificate";
  branch: string;
  value?: number;
}) {
  const data: Record<string, unknown> = {
    content_name: p.contentName,
    content_category: p.category,
    branch: p.branch,
    currency: "UZS",
  };
  if (typeof p.value === "number" && p.value > 0) data.value = p.value;
  safe(() => fbq()?.("track", "Lead", data, { eventID: eventId() }));
  safe(() => ym()?.(YM_ID, "reachGoal", "booking_lead"));
}

export function trackContact(method: "telegram" | "phone") {
  safe(() => fbq()?.("track", "Contact", { method }));
  safe(() => ym()?.(YM_ID, "reachGoal", method === "telegram" ? "contact_telegram" : "contact_phone"));
}

/** Which contact a link leads to, if any: our Telegram or a phone number. */
export function contactMethod(href: string): "telegram" | "phone" | null {
  if (/^tel:/i.test(href)) return "phone";
  try {
    const u = new URL(href, "https://silverrain.asia");
    if (/^(www\.)?(t\.me|telegram\.me)$/i.test(u.hostname) && /^\/silverrainuz(\/|$)/i.test(u.pathname)) return "telegram";
  } catch {
    /* not a URL */
  }
  return null;
}
