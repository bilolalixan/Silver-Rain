import type { Metadata } from "next";
import { cn } from "@/lib/utils";
import { signIn } from "./actions";
import { Field, inputCls, SubmitButton } from "../_ui/kit";
import { Icon } from "../_ui/icons";
import { osFont } from "../_ui/font";

export const metadata: Metadata = { title: "Kirish — Silver Rain OS", robots: { index: false, follow: false } };

const ERRORS: Record<string, string> = {
  empty: "Email va parolni kiriting.",
  wrong: "Email yoki parol noto'g'ri.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  return (
    <main className={cn(osFont.className, "os-theme flex min-h-screen w-full items-center justify-center bg-[#ECEDF1] px-4 antialiased")}>
      <form action={signIn} className="w-full max-w-[400px] rounded-2xl border border-[#E3E5E9] bg-white p-8">
        <div className="mb-7 flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-[#111318] text-white"><Icon name="flower" className="size-6" /></span>
          <div>
            <div className="text-[17px] font-semibold text-[#0F1115]">Silver Rain OS</div>
            <div className="text-[14px] text-[#8A8F98]">Xodimlar uchun kirish</div>
          </div>
        </div>
        {e && ERRORS[e] && (
          <p className="mb-4 flex items-center gap-2 rounded-xl border border-[#F6CDD3] bg-[#FDECEF] px-3 py-2 text-[14px] text-[#C2333A]">
            <Icon name="alert" className="size-4" /> {ERRORS[e]}
          </p>
        )}
        <div className="flex flex-col gap-4">
          <Field label="Email">
            <input name="email" type="email" autoComplete="username" required className={inputCls} />
          </Field>
          <Field label="Parol">
            <input name="password" type="password" autoComplete="current-password" required className={inputCls} />
          </Field>
          <SubmitButton className="mt-2 w-full">Kirish</SubmitButton>
        </div>
        <p className="mt-6 text-[13px] text-[#8A8F98]">Login va parolni filial menejeri yoki ega beradi.</p>
      </form>
    </main>
  );
}
