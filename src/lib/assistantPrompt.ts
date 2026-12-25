import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";
import { BRANCHES } from "@/lib/data";
import { getServices, getPackages } from "@/lib/catalog";
import type { PackageItem, ServiceItem } from "@/lib/catalogMap";
import { ASSISTANT_KNOWLEDGE } from "@/lib/assistantKnowledge";

// Builds the AI assistant's system prompt from the live catalogue, so prices
// and packages always match what the site shows. Cached for a few minutes:
// the text stays byte-identical between requests, which keeps the API's
// prompt cache warm.

const SEASONAL_BRANCHES = ["Silver Rain", "Silver Rain Bali"];

type BranchRow = { name: string; address_ru: string; landmark_ru: string; hours_ru: string };

async function branchLines(): Promise<string[]> {
  const { data } = await supabase.from("branches").select("name,address_ru,landmark_ru,hours_ru").eq("active", true).order("order_index");
  const rows = (data as BranchRow[] | null)?.length
    ? (data as BranchRow[])
    : BRANCHES.map((b) => ({ name: b.name, address_ru: b.address.ru, landmark_ru: b.landmark.ru, hours_ru: b.hours.ru }));
  return rows.map((b) => `- ${b.name}: ${b.address_ru}. ${b.landmark_ru}. ${b.hours_ru}.`);
}

const sum = (n: number) => `${n.toLocaleString("ru-RU").replace(/\u00a0/g, " ")} сум`;

// Services are priced "from": the knowledge base says per-duration prices
// are not confirmed, so the static 60/90-minute fallbacks are left out.
function serviceLine(s: ServiceItem): string {
  const where = s.branch ? s.branch : "Silver Rain и Silver Rain Bali";
  return `- ${s.title.ru} (/services/${s.slug}) [${s.category.ru}; ${where}; ${s.duration.ru}] от ${sum(s.price)}. ${s.description.ru}`.trim();
}

function packageLine(p: PackageItem): string {
  const where = p.seasonal ? SEASONAL_BRANCHES.join(", ") : p.branch;
  const opts = p.options.length
    ? p.options.map((o) => `${o.label.ru} — ${sum(o.price)}${o.extra > 0 ? ` (доп. гость +${sum(o.extra)})` : ""}`).join("; ")
    : sum(p.price);
  const tag = p.seasonal ? " (новогодний, сезонный)" : "";
  return `- ${p.name}${tag} (/packages/${p.id}) [${where}; ${p.duration.ru}] ${opts}. Входит: ${p.services.map((s) => s.ru).join(", ")}.`;
}

export const getAssistantSystemPrompt = unstable_cache(
  async (): Promise<string> => {
    const [services, packages, branches] = await Promise.all([getServices(), getPackages(), branchLines()]);
    return `${ASSISTANT_KNOWLEDGE}

# 09. Chat formati

- Bu silverrain.asia saytidagi chat oynasi. Oddiy matn yoz; nomlar uchun **qalin** va ro'yxat uchun "- " ishlatish mumkin. Jadval va sarlavha ishlatma.
- Havolalarni faqat nisbiy yo'l bilan ber: [matn](/booking), [matn](/packages/ID), [matn](/services/SLUG). Havola matnini mijoz tilida yoz, yo'lni o'zgartirma. To'liq https manzil yozma.

# 10. Jonli katalog (saytdagi joriy narxlar, so'mda)

Filiallar:
${branches.join("\n")}

Paketlar (narx variant bo'yicha aniq):
${packages.map(packageLine).join("\n")}

Xizmatlar (narx «от» — dan boshlab):
${services.map(serviceLine).join("\n")}`;
  },
  ["assistant-system-prompt"],
  { revalidate: 300 },
);
