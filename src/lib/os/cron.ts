import { NextRequest } from "next/server";
import { safeEqual } from "@/lib/adminSession";

/** Vercel Cron sends "Authorization: Bearer <CRON_SECRET>". Without the secret the job is off. */
export function isCron(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return safeEqual(req.headers.get("authorization") ?? "", `Bearer ${secret}`);
}
