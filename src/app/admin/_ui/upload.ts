"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useFeedback } from "./kit";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
export const IMAGE_ACCEPT = ACCEPTED.join(",");
const MAX_SIDE = 2560;

/**
 * Shrinks big photos in the browser before upload: longest side at most 2560px,
 * re-encoded as WebP. Phone photos (5–10 MB) usually end up around 300–800 KB,
 * so the site loads faster. GIFs and images that are already small are kept as they are.
 */
async function optimize(file: File): Promise<Blob> {
  if (file.type === "image/gif" || file.size < 300 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
    // Browsers without WebP encoding fall back to PNG, which can be larger: keep whichever is smaller.
    return blob && blob.type === "image/webp" && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

/** Uploads one image to Supabase Storage and returns its public URL. Throws with a readable message. */
export async function uploadImage(file: File): Promise<string> {
  if (!ACCEPTED.includes(file.type)) {
    throw new Error("Bu fayl rasm emas. JPG, PNG, WEBP, AVIF yoki GIF tanlang.");
  }
  const blob = await optimize(file);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contentType: blob.type, size: blob.size }),
  });
  const ticket = (await res.json().catch(() => ({}))) as { path?: string; token?: string; publicUrl?: string; error?: string };
  if (res.status === 401) throw new Error("Sessiya tugagan — qaytadan kiring.");
  if (!res.ok || !ticket.path || !ticket.token || !ticket.publicUrl) {
    throw new Error(ticket.error ?? "Yuklash havolasi olinmadi");
  }

  const { error } = await supabase.storage
    .from("images")
    .uploadToSignedUrl(ticket.path, ticket.token, blob, { contentType: blob.type, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return ticket.publicUrl;
}

/** Upload helper with a busy flag and toast messages. `upload` resolves to the URL, or null on failure. */
export function useImageUpload() {
  const { toast } = useFeedback();
  const [busy, setBusy] = useState(false);

  async function upload(files: FileList | File[] | null | undefined): Promise<string[]> {
    const list = Array.from(files ?? []).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) {
      if (files && Array.from(files).length > 0) toast("Bu fayl rasm emas", "error");
      return [];
    }
    setBusy(true);
    const urls: string[] = [];
    try {
      for (const f of list) {
        try {
          urls.push(await uploadImage(f));
        } catch (e) {
          toast(`${f.name}: ${e instanceof Error ? e.message : "yuklanmadi"}`, "error");
        }
      }
    } finally {
      setBusy(false);
    }
    if (urls.length) toast(urls.length > 1 ? `${urls.length} ta rasm yuklandi` : "Rasm yuklandi");
    return urls;
  }

  return { upload, busy };
}
