import { NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/adminSession";

export async function POST() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE, "", { maxAge: 0, path: "/" });
  res.cookies.set("admin_pin", "", { maxAge: 0, path: "/" });
  return res;
}
