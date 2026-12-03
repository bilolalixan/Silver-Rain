"use client";

// Drop-in replacement for the Supabase client inside the admin panel.
// It records the query chain (e.g. .from("x").update(v).eq("id", 1)) and sends
// it to /api/admin/db, which checks the admin session and runs it on the server.
// The browser therefore never needs write access to the database.

type Step = { m: string; a: unknown[] };

export type AdminResult = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
  count: number | null;
  error: { message: string; code?: string } | null;
};

async function run(table: string, steps: Step[]): Promise<AdminResult> {
  try {
    const res = await fetch("/api/admin/db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ table, steps }),
    });
    if (res.status === 401 && typeof window !== "undefined") {
      window.location.href = "/admin/login";
    }
    return (await res.json()) as AdminResult;
  } catch (err) {
    return { data: null, count: null, error: { message: err instanceof Error ? err.message : "Network error" } };
  }
}

class AdminQuery implements PromiseLike<AdminResult> {
  constructor(private readonly table: string, private readonly steps: Step[] = []) {}

  private add(m: string, a: unknown[]): AdminQuery {
    return new AdminQuery(this.table, [...this.steps, { m, a }]);
  }

  select(...a: unknown[]) { return this.add("select", a); }
  insert(...a: unknown[]) { return this.add("insert", a); }
  update(...a: unknown[]) { return this.add("update", a); }
  upsert(...a: unknown[]) { return this.add("upsert", a); }
  delete(...a: unknown[]) { return this.add("delete", a); }
  eq(...a: unknown[]) { return this.add("eq", a); }
  neq(...a: unknown[]) { return this.add("neq", a); }
  gt(...a: unknown[]) { return this.add("gt", a); }
  gte(...a: unknown[]) { return this.add("gte", a); }
  lt(...a: unknown[]) { return this.add("lt", a); }
  lte(...a: unknown[]) { return this.add("lte", a); }
  in(...a: unknown[]) { return this.add("in", a); }
  is(...a: unknown[]) { return this.add("is", a); }
  like(...a: unknown[]) { return this.add("like", a); }
  ilike(...a: unknown[]) { return this.add("ilike", a); }
  match(...a: unknown[]) { return this.add("match", a); }
  not(...a: unknown[]) { return this.add("not", a); }
  or(...a: unknown[]) { return this.add("or", a); }
  filter(...a: unknown[]) { return this.add("filter", a); }
  order(...a: unknown[]) { return this.add("order", a); }
  limit(...a: unknown[]) { return this.add("limit", a); }
  range(...a: unknown[]) { return this.add("range", a); }
  single() { return this.add("single", []); }
  maybeSingle() { return this.add("maybeSingle", []); }

  then<T1 = AdminResult, T2 = never>(
    onfulfilled?: ((value: AdminResult) => T1 | PromiseLike<T1>) | null,
    onrejected?: ((reason: unknown) => T2 | PromiseLike<T2>) | null,
  ): PromiseLike<T1 | T2> {
    return run(this.table, this.steps).then(onfulfilled, onrejected);
  }
}

export const adminDb = {
  from: (table: string) => new AdminQuery(table),
};
