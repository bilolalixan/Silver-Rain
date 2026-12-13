import { can, getMe } from "@/lib/os/session";
import { Card, PageHeader } from "../_ui/kit";

export default async function Dashboard() {
  const me = await getMe();
  if (!me) return null;
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", hour: "2-digit", hour12: false }).format(new Date()));
  const hello = hour < 12 ? "Xayrli tong" : hour < 18 ? "Xayrli kun" : "Xayrli kech";

  return (
    <>
      <PageHeader title={`${hello}, ${me.full_name.split(" ")[0]}`} sub="Silver Rain OS — bugungi holat" />
      {can(me, "dashboard") ? (
        <Card>
          <p className="text-sm text-sr-muted">Bugungi bronlar, javobsiz lidlar va kassa shu yerda chiqadi.</p>
        </Card>
      ) : (
        <Card><p className="text-sm text-sr-muted">Chapdagi menyudan o&apos;z bo&apos;limingizni tanlang.</p></Card>
      )}
    </>
  );
}
