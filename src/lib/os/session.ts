// Silver Rain OS: staff sign-in with Supabase Auth, kept in httpOnly cookies.
// Server-only. Every database call made through osDb() carries the staff
// member's own token, so Row Level Security decides what they may see.
import { cache } from "react";
import { cookies } from "next/headers";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const OS_ACCESS_COOKIE = "os_at";
export const OS_REFRESH_COOKIE = "os_rt";
export const OS_BRANCH_COOKIE = "os_branch";
export const OS_SEEN_COOKIE = "os_seen";

const REFRESH_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function env() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) throw new Error("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY is not configured");
  return { url, anon };
}

export type AuthTokens = { access_token: string; refresh_token: string; expires_in: number };

/** Calls Supabase Auth's token endpoint (password sign-in or refresh). */
export async function requestTokens(
  grant: "password" | "refresh_token",
  body: Record<string, string>,
): Promise<AuthTokens | null> {
  const { url, anon } = env();
  try {
    const res = await fetch(`${url}/auth/v1/token?grant_type=${grant}`, {
      method: "POST",
      headers: { apikey: anon, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as Partial<AuthTokens>;
    if (!json.access_token || !json.refresh_token) return null;
    return { access_token: json.access_token, refresh_token: json.refresh_token, expires_in: json.expires_in ?? 3600 };
  } catch {
    return null;
  }
}

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export async function saveTokens(tokens: AuthTokens) {
  const jar = await cookies();
  jar.set(OS_ACCESS_COOKIE, tokens.access_token, cookieOptions(tokens.expires_in));
  jar.set(OS_REFRESH_COOKIE, tokens.refresh_token, cookieOptions(REFRESH_MAX_AGE));
}

export async function clearTokens() {
  const jar = await cookies();
  jar.delete(OS_ACCESS_COOKIE);
  jar.delete(OS_REFRESH_COOKIE);
}

/** Supabase client acting as the signed-in staff member (RLS applies). */
export const osDb = cache(async (): Promise<SupabaseClient | null> => {
  const token = (await cookies()).get(OS_ACCESS_COOKIE)?.value;
  if (!token) return null;
  const { url, anon } = env();
  return createClient(url, anon, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
});

export type OsRole =
  | "owner" | "manager" | "admin" | "operator" | "specialist" | "accountant" | "hr" | "storekeeper";

export type OsMe = {
  id: string;
  full_name: string;
  locale: "uz" | "ru" | "en";
  roles: { role: OsRole; branch_id: string | null }[];
  permissions: string[]; // "module:action"
  branches: { id: string; name: string }[];
};

/** The signed-in staff member, or null (not signed in, or not staff). */
export const getMe = cache(async (): Promise<OsMe | null> => {
  const db = await osDb();
  if (!db) return null;
  const { data, error } = await db.rpc("os_me");
  if (error || !data) return null;
  return data as OsMe;
});

export function can(me: OsMe | null, module: string, action: "read" | "create" | "update" | "delete" = "read") {
  return !!me?.permissions.includes(`${module}:${action}`);
}

export function hasRole(me: OsMe | null, role: OsRole) {
  return !!me?.roles.some((r) => r.role === role);
}

/** The branch picked in the top bar; null means "all my branches". */
export async function currentBranchId(me: OsMe): Promise<string | null> {
  const picked = (await cookies()).get(OS_BRANCH_COOKIE)?.value;
  if (picked && me.branches.some((b) => b.id === picked)) return picked;
  return me.branches.length === 1 ? me.branches[0].id : null;
}
