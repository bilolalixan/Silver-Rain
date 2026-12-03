import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/adminSession";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

// Hands an admin a one-time signed URL for uploading one image into the public
// "images" bucket. The browser then sends the file straight to Supabase Storage,
// so large photos never pass through (or hit the body limit of) this function.
// The bucket has no write policies, so nobody can upload without such a URL.

const BUCKET = "images";
const MAX_BYTES = 15 * 1024 * 1024;
const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

export async function POST(req: NextRequest) {
  if (!verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { contentType?: unknown; size?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { contentType, size } = body;
  const ext = typeof contentType === "string" ? EXT[contentType] : undefined;
  if (!ext) {
    return NextResponse.json({ error: "Faqat JPG, PNG, WEBP, AVIF yoki GIF rasm yuklash mumkin" }, { status: 400 });
  }
  if (typeof size !== "number" || size <= 0 || size > MAX_BYTES) {
    return NextResponse.json({ error: "Rasm hajmi 15 MB dan oshmasligi kerak" }, { status: 400 });
  }

  const month = new Date().toISOString().slice(0, 7); // YYYY-MM
  const path = `admin/${month}/${randomUUID()}.${ext}`;

  try {
    const storage = getSupabaseAdmin().storage.from(BUCKET);
    const { data, error } = await storage.createSignedUploadUrl(path);
    if (error || !data) {
      return NextResponse.json({ error: error?.message ?? "Yuklash havolasi olinmadi" }, { status: 500 });
    }
    const publicUrl = storage.getPublicUrl(path).data.publicUrl;
    return NextResponse.json({ path, token: data.token, publicUrl });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Server error" }, { status: 500 });
  }
}
