import { redirect } from "next/navigation";

// The client card now opens beside the client list.
export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/app/mijozlar?c=${encodeURIComponent(id)}`);
}
