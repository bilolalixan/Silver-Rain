"use client";

import { useState } from "react";
import { MessageSquareText, Phone, RefreshCw } from "lucide-react";
import {
  Avatar, Button, EmptyState, PageHeader, Panel, SearchBox, Skeleton, formatDate, matches, timeAgo, useFeedback,
} from "../_ui/kit";
import { useCrud } from "../_ui/useCrud";

type Feedback = { id: string; name: string; phone: string; message: string | null; created_at: string };

export default function FeedbackPage() {
  const { items, loading, reload } = useCrud<Feedback>("feedback", { column: "created_at", ascending: false });
  const { toast } = useFeedback();
  const [query, setQuery] = useState("");
  const visible = items.filter((f) => matches(query, f.name, f.phone, f.message));

  return (
    <div>
      <PageHeader
        title="Mijozlar fikri"
        subtitle="Saytdagi «Оставить отзыв» formasi orqali yuborilgan xabarlar."
        actions={
          <>
            <SearchBox value={query} onChange={setQuery} placeholder="Ism, telefon yoki matn" className="w-full sm:w-72" />
            <Button variant="secondary" icon={<RefreshCw className="h-4 w-4" />} onClick={async () => { await reload(); toast("Yangilandi"); }}>
              Yangilash
            </Button>
          </>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-[8px]" />)}</div>
      ) : visible.length === 0 ? (
        <Panel><EmptyState icon={<MessageSquareText className="h-6 w-6" />} title="Fikrlar topilmadi" text={query ? "Qidiruv so'zini o'zgartirib ko'ring." : "Mijozlar fikr qoldirganda shu yerda paydo bo'ladi."} /></Panel>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((f) => (
            <Panel key={f.id} className="flex flex-col p-5">
              <div className="flex items-center gap-3">
                <Avatar name={f.name} size={42} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{f.name}</p>
                  <p className="text-xs text-neutral-400" title={formatDate(f.created_at, true)}>{timeAgo(f.created_at)}</p>
                </div>
                <a href={`tel:${f.phone}`} title={`Qo'ng'iroq: ${f.phone}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E4E4] text-neutral-600 hover:bg-neutral-50">
                  <Phone className="h-4 w-4" />
                </a>
              </div>
              <p className="mt-4 flex-1 whitespace-pre-wrap rounded-[8px] bg-neutral-50 p-4 text-sm leading-relaxed text-neutral-700">
                {f.message || "Matn yozilmagan"}
              </p>
              <p className="mt-3 text-xs text-neutral-400">{f.phone}</p>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
