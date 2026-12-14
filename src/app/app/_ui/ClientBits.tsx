"use client";

// Small interactive parts of the client card: photo picker, +998 phone field, Esc to close.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Download, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { btnCls, inputCls } from "./kit";

/** Picks an image, shrinks it in the browser to a small JPEG and keeps it in a hidden field. */
export function PhotoField({ current }: { current: string | null }) {
  const [src, setSrc] = useState(current);
  const [val, setVal] = useState("");
  const [err, setErr] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function pick(f: File | undefined) {
    setErr("");
    if (!f) return;
    if (!f.type.startsWith("image/")) return setErr("Rasm faylini tanlang.");
    if (f.size > 12 * 1024 * 1024) return setErr("Fayl 12 MB dan katta.");
    const img = new Image();
    img.src = URL.createObjectURL(f);
    await img.decode().catch(() => null);
    const side = 320;
    const k = Math.min(1, side / Math.max(img.naturalWidth || side, img.naturalHeight || side));
    const c = document.createElement("canvas");
    c.width = Math.round((img.naturalWidth || side) * k); c.height = Math.round((img.naturalHeight || side) * k);
    c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(img.src);
    const data = c.toDataURL("image/jpeg", 0.82);
    setSrc(data); setVal(data);
  }

  return (
    <div>
      <input type="hidden" name="photo" value={val} />
      <div className="grid size-24 place-items-center overflow-hidden rounded-xl bg-[#EEF0FB]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src ? <img src={src} alt="Mijoz rasmi" className="size-full object-cover" /> : <User className="size-9 text-[#7C86C9]" />}
      </div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
      <div className="mt-2 flex flex-wrap gap-1">
        <button type="button" onClick={() => input.current?.click()} className={btnCls.small}><Download className="size-3.5 rotate-180" /> Rasm yuklash</button>
        {src && <button type="button" onClick={() => { setSrc(null); setVal("__remove"); }} className={cn(btnCls.small, "px-1.5")} aria-label="Rasmni olib tashlash"><X className="size-3.5" /></button>}
      </div>
      <p className="mt-1 text-[10.5px] text-[#8A8F98]">{err || "Fayl 12 MB gacha. Kichraytirib saqlanadi."}</p>
    </div>
  );
}

const CODES = ["+998", "+7", "+90", "+971", "+62", "+1"];
function mask998(d: string) {
  const x = d.replace(/\D/g, "").slice(0, 9);
  return [x.slice(0, 2), x.slice(2, 5), x.slice(5, 7), x.slice(7, 9)].reduce((s, p, i) => (p ? s + (i === 0 ? "" : i === 1 ? " " : "-") + p : s), "");
}

/** Phone with a country code; the hidden field carries the full number. */
export function PhoneField({ name, value, label }: { name: string; value: string; label: string }) {
  const d = value.replace(/\D/g, "");
  const [code, setCode] = useState(!d || d.startsWith("998") ? "+998" : "");
  const [num, setNum] = useState(d.startsWith("998") ? mask998(d.slice(3)) : d ? `+${d}` : "");
  const digits = num.replace(/\D/g, "");
  const full = code === "+998" ? (digits ? `+998${digits}` : "") : code ? (digits ? `${code}${digits}` : "") : num;
  return (
    <div className="flex gap-1.5">
      <input type="hidden" name={name} value={full} />
      <select value={code} onChange={(e) => { setCode(e.target.value); setNum(""); }} className={cn(inputCls, "w-[78px] shrink-0 px-1.5")} aria-label={`${label}: davlat kodi`}>
        {CODES.map((c) => <option key={c} value={c}>{c}</option>)}<option value="">boshqa</option>
      </select>
      <input inputMode="tel" value={num} placeholder={code === "+998" ? "00 000-00-00" : "+…"} aria-label={label}
        onChange={(e) => setNum(code === "+998" ? mask998(e.target.value) : e.target.value)} className={inputCls} />
    </div>
  );
}

/** Esc closes the panel and goes back to the list where it was. */
export function EscClose({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const t = e.target as HTMLElement | null;
      if (t && ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
      router.push(href, { scroll: false });
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [href, router]);
  return null;
}
