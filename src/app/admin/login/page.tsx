"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const [pin, setPin] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (res.ok) {
        router.push("/admin");
        router.refresh();
        return;
      }
      setError(true);
      setPin("");
    } catch {
      setError(true);
    }
    setLoading(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F4F4] p-4 antialiased">
      <div className="w-full max-w-[400px] rounded-[8px] border border-[#E4E4E4] bg-white p-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-[8px] bg-[#111111] text-lg font-semibold text-white">SR</div>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-neutral-900">Xush kelibsiz</h1>
        <p className="mt-1 text-sm text-neutral-500">Silver Rain boshqaruv paneliga kirish uchun parolni kiriting.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <label className={"flex h-12 items-center gap-3 rounded-[8px] border bg-neutral-50/70 px-4 transition focus-within:bg-white focus-within:ring-4 " + (error ? "border-red-300 focus-within:ring-red-100" : "border-[#E4E4E4] focus-within:border-neutral-900/30 focus-within:ring-neutral-900/5")}>
            <Lock className="h-4 w-4 text-neutral-400" />
            <input
              type={show ? "text" : "password"}
              value={pin}
              onChange={(e) => { setPin(e.target.value); setError(false); }}
              placeholder="Parol"
              autoFocus
              autoComplete="current-password"
              aria-label="Parol"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
            />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Yashirish" : "Ko'rsatish"} className="text-neutral-400 hover:text-neutral-700">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </label>
          {error && <p className="text-sm text-red-600">Parol noto&apos;g&apos;ri. Qaytadan urinib ko&apos;ring.</p>}
          <button
            type="submit"
            disabled={loading || !pin}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-neutral-900 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Kirish <ArrowRight className="h-4 w-4" /></>}
          </button>
        </form>
      </div>
    </div>
  );
}
