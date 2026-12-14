"use client";

// Client list of the client base: tick rows, download the ticked ones, open a client on the right
// without leaving the list (the page keeps its scroll).
import Link from "next/link";
import { useState } from "react";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { btnCls } from "./kit";

export type ClientRow = { id: string; first: string; last: string; phone: string; email: string; sold: string; href: string; active: boolean };

export function ClientTable({ rows, showSold }: { rows: ClientRow[]; showSold: boolean }) {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const all = rows.length > 0 && rows.every((r) => picked.has(r.id));
  const flip = (id: string) => setPicked((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  function download() {
    const pick = rows.filter((r) => picked.has(r.id));
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = ["Ism;Familiya;Telefon;Email" + (showSold ? ";Sotilgan" : ""),
      ...pick.map((r) => [r.first, r.last, r.phone, r.email, ...(showSold ? [r.sold] : [])].map(esc).join(";"))].join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "mijozlar.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  const cell = "border-b border-[#ECEEF1] px-3 py-2";
  return (
    <>
    <ul className="flex flex-col gap-2 md:hidden">
      {rows.map((r) => {
        const name = [r.first, r.last].filter(Boolean).join(" ") || "Ismsiz";
        const ini = name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
        return (
          <li key={r.id}>
            <Link href={r.href} scroll={false}
              className={cn("flex items-center gap-3 rounded-xl border px-3 py-2.5 active:bg-[#F5F6F8]", r.active ? "border-[#BBD3FB] bg-[#EAF2FE]" : "border-[#ECEEF1] bg-white")}>
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#EEF1F5] text-[13px] font-semibold text-[#5B616B]">{ini}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium text-[#0F1115]">{name}</span>
                <span className="block truncate text-[13px] tabular-nums text-[#5B616B]">{r.phone || r.email || "—"}</span>
              </span>
              {showSold && r.sold && <span className="shrink-0 text-[13px] font-medium tabular-nums">{r.sold}</span>}
            </Link>
          </li>
        );
      })}
    </ul>
    <div className="hidden overflow-x-auto rounded-lg border border-[#ECEEF1] bg-white md:block">
      {picked.size > 0 && (
        <div className="flex items-center gap-2 border-b border-[#ECEEF1] bg-[#F3F8FF] px-3 py-1.5 text-[12px]">
          <span>{picked.size} ta tanlandi</span>
          <button type="button" onClick={download} className={btnCls.small}><Download className="size-3.5" /> CSV yuklash</button>
          <button type="button" onClick={() => setPicked(new Set())} className="text-[#2E7CF6] hover:underline">Bekor</button>
        </div>
      )}
      <table className="w-full text-[13px]">
        <thead>
          <tr className="text-left text-[12px] text-[#5B616B]">
            <th className={cn(cell, "w-8 font-normal")}>
              <input type="checkbox" checked={all} onChange={() => setPicked(all ? new Set() : new Set(rows.map((r) => r.id)))} aria-label="Hammasini tanlash" className="accent-[#2E7CF6]" />
            </th>
            <th className={cn(cell, "font-medium")}>Ism</th>
            <th className={cn(cell, "font-medium")}>Familiya</th>
            <th className={cn(cell, "font-medium")}>Telefon</th>
            <th className={cn(cell, "font-medium")}>Email</th>
            {showSold && <th className={cn(cell, "text-right font-medium")}>Sotilgan</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className={cn("group", r.active ? "bg-[#EAF2FE]" : "odd:bg-[#FAFAFB] hover:bg-[#F3F8FF]")}>
              <td className={cell}><input type="checkbox" checked={picked.has(r.id)} onChange={() => flip(r.id)} aria-label={`${r.first} tanlash`} className="accent-[#2E7CF6]" /></td>
              <td className={cell}><Link href={r.href} scroll={false} className="text-[#2E7CF6] hover:underline">{r.first || "Ismsiz"}</Link></td>
              <td className={cn(cell, "text-[#3F444B]")}><Link href={r.href} scroll={false} className="block">{r.last || " "}</Link></td>
              <td className={cn(cell, "tabular-nums text-[#3F444B]")}><Link href={r.href} scroll={false} className="block">{r.phone}</Link></td>
              <td className={cn(cell, "text-[#5B616B]")}>{r.email}</td>
              {showSold && <td className={cn(cell, "text-right tabular-nums")}>{r.sold}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}
