// Server-only helpers for the admin session.
// The cookie holds a signed, expiring token — never the PIN itself.
import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "sr_admin";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  // ADMIN_SESSION_SECRET is preferred; falling back to ADMIN_PIN means that
  // changing the PIN also logs every admin out.
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PIN;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET / ADMIN_PIN is not configured");
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

/** Constant-time string comparison (hashes first so lengths never leak). */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHmac("sha256", "cmp").update(a).digest();
  const hb = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function createSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + ADMIN_SESSION_MAX_AGE;
  const payload = `v1.${exp}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  try {
    return safeEqual(parts[2], sign(`${parts[0]}.${parts[1]}`));
  } catch {
    return false;
  }
}

export function isValidPin(pin: unknown): boolean {
  const expected = process.env.ADMIN_PIN;
  if (!expected || typeof pin !== "string" || pin.length === 0) return false;
  return safeEqual(pin, expected);
}
