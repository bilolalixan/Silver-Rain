"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertTriangle } from "lucide-react";

export default function AdminSeedButton() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, string> | null>(null);

  async function handleSeed() {
    setOpen(false);
    setLoading(true);
    const res = await fetch("/api/admin/seed", { method: "POST" });
    const data = await res.json();
    setResult(data.results);
    setLoading(false);
  }

  return (
    <div className="space-y-3">
      <Button onClick={() => setOpen(true)} disabled={loading} variant="outline">
        {loading ? "Yuklanmoqda..." : "🔄 Seed: data.ts → Supabase"}
      </Button>

      {result && (
        <div className="space-y-1">
          {Object.entries(result).map(([key, val]) => (
            <div key={key} className="flex items-center gap-2 text-sm">
              <Badge variant="secondary">{key}</Badge>
              <span className="text-muted-foreground">{val as string}</span>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg p-0 overflow-hidden">
          <div className="flex flex-col max-h-[85vh]">
          <DialogHeader className="px-6 pt-6 pb-2 shrink-0">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="text-red-600" size={20} />
              </div>
              <DialogTitle className="text-red-600 text-lg">Xavfli amal — diqqat bilan o'qing!</DialogTitle>
            </div>
          </DialogHeader>

          <div className="space-y-4 text-sm text-muted-foreground leading-relaxed overflow-y-auto px-6 pb-2">
            <p className="font-semibold text-foreground text-[15px]">
              Bu tugma quyidagi amallarni bajaradi:
            </p>
            <ul className="space-y-2 list-none">
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                <span><strong className="text-foreground">Barcha mavjud ma'lumotlar o'chib ketadi</strong> — filiallar, jamoa, galereya, blog, sharhlar, sayt kontenti</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                <span><strong className="text-foreground">Admin paneldan kiritgan o'zgartirishlaringiz</strong> — telefon raqamlar, rasmlar, matnlar — hammas yo'qoladi</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                <span><strong className="text-foreground">Bu amalni bekor qilib bo'lmaydi</strong> — o'chirilgan ma'lumotlar qayta tiklanmaydi</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-500 mt-0.5">!</span>
                <span>O'rniga <strong className="text-foreground">data.ts faylidagi boshlang'ich ma'lumotlar</strong> yuklanadi (loyiha ishga tushirilgandagi dastlabki holat)</span>
              </li>
            </ul>
            <div className="bg-amber-50 border border-amber-200 rounded-[8px] p-3 text-amber-800">
              Bu funksiya <strong>faqat yangi bo'limlarni birinchi marta</strong> DB ga yuklash uchun kerak. Agar siz shuni qilmoqchi bo'lsangiz — avval admin paneldan muhim ma'lumotlarni nusxa oling.
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2 px-6 py-4 border-t shrink-0">
            <Button
              variant="ghost"
              className="sm:mr-auto"
              onClick={() => setOpen(false)}
            >
              ← Ortga qaytish
            </Button>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Yo'q, kerak emas!
            </Button>
            <Button
              variant="destructive"
              onClick={handleSeed}
            >
              Ha, roziman — o'chir va yuklash
            </Button>
          </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
