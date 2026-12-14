"use client";

// Receipt photo for an expense: shrunk in the browser to a JPEG and kept in a hidden field.
import { useRef, useState } from "react";
import { Download, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { btnCls } from "./kit";

export function ReceiptField() {
  const [val, setVal] = useState("");
  const [err, setErr] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function pick(f: File | undefined) {
    setErr("");
    if (!f) return;
    if (!f.type.startsWith("image/")) return setErr("Rasm faylini tanlang.");
    if (f.size > 15 * 1024 * 1024) return setErr("Fayl 15 MB dan katta.");
    const img = new Image();
    img.src = URL.createObjectURL(f);
    await img.decode().catch(() => null);
    let side = 1400, q = 0.72, data = "";
    for (let i = 0; i < 4; i++) {
      const k = Math.min(1, side / Math.max(img.naturalWidth || side, img.naturalHeight || side));
      const c = document.createElement("canvas");
      c.width = Math.round((img.naturalWidth || side) * k); c.height = Math.round((img.naturalHeight || side) * k);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      data = c.toDataURL("image/jpeg", q);
      if (data.length < 550000) break;
      side = Math.round(side * 0.75); q -= 0.08;
    }
    URL.revokeObjectURL(img.src);
    if (data.length >= 550000) return setErr("Rasm juda katta, boshqasini tanlang.");
    setVal(data);
  }

  return (
    <div>
      <input type="hidden" name="receipt" value={val} />
      <input ref={input} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
      <div className="flex items-center gap-2">
        {val ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={val} alt="Chek" className="size-10 rounded-md border border-[#ECEEF1] object-cover" />
            <button type="button" onClick={() => setVal("")} className={cn(btnCls.small, "px-1.5")} aria-label="Chekni olib tashlash"><X className="size-3.5" /></button>
          </>
        ) : (
          <button type="button" onClick={() => input.current?.click()} className={btnCls.small}><Download className="size-3.5 rotate-180" /> Chek rasmi</button>
        )}
      </div>
      {err && <p className="mt-1 text-[11px] text-[#E5484D]">{err}</p>}
    </div>
  );
}
