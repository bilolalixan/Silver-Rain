import type { Metadata } from "next";
import { signIn } from "./actions";
import { Field, inputCls, SubmitButton } from "../_ui/kit";

export const metadata: Metadata = { title: "Kirish — Silver Rain OS", robots: { index: false, follow: false } };

const ERRORS: Record<string, string> = {
  empty: "Email va parolni kiriting.",
  wrong: "Email yoki parol noto'g'ri.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  return (
    <main className="os-theme flex min-h-screen w-full items-center justify-center bg-sr-bg px-4">
      <form action={signIn} className="w-full max-w-sm rounded-2xl border border-sr-border bg-white p-8">
        <div className="mb-6">
          <div className="text-xs uppercase tracking-[0.2em] text-sr-muted">Silver Rain</div>
          <h1 className="mt-1 text-2xl font-light tracking-tight">OS ga kirish</h1>
        </div>
        {e && ERRORS[e] && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{ERRORS[e]}</p>}
        <div className="flex flex-col gap-4">
          <Field label="Email">
            <input name="email" type="email" autoComplete="username" required className={inputCls} />
          </Field>
          <Field label="Parol">
            <input name="password" type="password" autoComplete="current-password" required className={inputCls} />
          </Field>
          <SubmitButton className="mt-2 w-full">Kirish</SubmitButton>
        </div>
        <p className="mt-6 text-xs text-sr-muted">Login va parolni filial menejeri yoki ega beradi.</p>
      </form>
    </main>
  );
}
