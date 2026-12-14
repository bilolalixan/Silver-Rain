-- Silver Rain OS · 10 — finance: receipts on expenses, monthly expense
-- templates, suppliers and what we owe them, Uzum as a payment method.
-- Nothing here changes existing payments, expenses or bookings.

alter type public.os_pay_method add value if not exists 'uzum';

-- ── Suppliers and their bills (what we owe) ────────────────────────────────
create table if not exists public.suppliers (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  phone      text,
  note       text,
  active     boolean not null default true,
  created_by uuid references public.staff(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index if not exists suppliers_name_unique on public.suppliers (lower(name));

create table if not exists public.supplier_bills (
  id           uuid primary key default gen_random_uuid(),
  supplier_id  uuid not null references public.suppliers(id) on delete restrict,
  branch_id    uuid not null references public.branches(id),
  category_id  uuid references public.expense_categories(id),
  amount       bigint not null check (amount > 0),
  issued_on    date not null default (now() at time zone 'Asia/Tashkent')::date,
  due_on       date,
  note         text,
  created_by   uuid references public.staff(id) on delete set null,
  created_at   timestamptz not null default now(),
  check (due_on is null or due_on >= issued_on)
);
create index if not exists supplier_bills_supplier_idx on public.supplier_bills (supplier_id);

-- ── Monthly expense templates (rent, internet, salaries...) ────────────────
create table if not exists public.recurring_expenses (
  id            uuid primary key default gen_random_uuid(),
  branch_id     uuid not null references public.branches(id),
  category_id   uuid references public.expense_categories(id),
  supplier_id   uuid references public.suppliers(id) on delete set null,
  title         text not null,
  amount        bigint not null check (amount > 0),
  method        public.os_pay_method not null default 'transfer',
  day_of_month  int not null default 1 check (day_of_month between 1 and 28),
  active        boolean not null default true,
  created_by    uuid references public.staff(id) on delete set null,
  created_at    timestamptz not null default now()
);

-- ── Expenses: receipt photo, supplier bill, template ───────────────────────
alter table public.expenses add column if not exists receipt      text check (receipt is null or (receipt like 'data:image/%' and length(receipt) < 600000));
alter table public.expenses add column if not exists supplier_id  uuid references public.suppliers(id) on delete set null;
alter table public.expenses add column if not exists bill_id      uuid references public.supplier_bills(id) on delete set null;
alter table public.expenses add column if not exists recurring_id uuid references public.recurring_expenses(id) on delete set null;
create index if not exists expenses_bill_idx on public.expenses (bill_id) where bill_id is not null;
create unique index if not exists expenses_recurring_month on public.expenses (recurring_id, (date_trunc('month', spent_on::timestamp)))
  where recurring_id is not null;

-- What is left to pay on each bill.
create or replace view public.supplier_bills_v with (security_invoker = true) as
select b.*, s.name as supplier_name,
       coalesce((select sum(e.amount) from public.expenses e where e.bill_id = b.id), 0)::bigint as paid,
       (b.amount - coalesce((select sum(e.amount) from public.expenses e where e.bill_id = b.id), 0))::bigint as left_to_pay
  from public.supplier_bills b join public.suppliers s on s.id = b.supplier_id;

-- An expense paid in cash needs an open shift (same rule as os_add_expense).
create or replace function public.os_expense_shift(p_branch_id uuid, p_method public.os_pay_method)
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare v_shift uuid;
begin
  if p_method <> 'cash' then return null; end if;
  select id into v_shift from public.cash_shifts where branch_id = p_branch_id and closed_at is null;
  if v_shift is null then raise exception 'no_open_shift'; end if;
  return v_shift;
end $$;

-- Add an expense with an optional receipt photo and supplier.
create or replace function public.os_add_expense2(
  p_branch_id uuid, p_category_id uuid, p_amount bigint, p_method public.os_pay_method default 'cash',
  p_note text default null, p_spent_on date default null, p_receipt text default null, p_supplier_id uuid default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not public.os_can_branch('finance', 'create', p_branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'bad_amount'; end if;
  insert into public.expenses (branch_id, category_id, amount, method, shift_id, note, spent_on, created_by, receipt, supplier_id)
  values (p_branch_id, p_category_id, p_amount, p_method, public.os_expense_shift(p_branch_id, p_method), nullif(trim(p_note), ''),
          coalesce(p_spent_on, (now() at time zone 'Asia/Tashkent')::date), auth.uid(), nullif(p_receipt, ''), p_supplier_id)
  returning id into v_id;
  return v_id;
end $$;

-- Remove a wrong expense: owner or manager only, with a reason (kept in the audit log).
create or replace function public.os_delete_expense(p_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_branch uuid;
begin
  select branch_id into v_branch from public.expenses where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('finance', 'update', v_branch) or not (public.os_has_role('owner') or public.os_has_role('manager')) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if coalesce(trim(p_reason), '') = '' then raise exception 'reason_required'; end if;
  insert into public.audit_log (table_name, row_id, action, actor, after)
  values ('expenses', p_id::text, 'delete_reason', auth.uid(), jsonb_build_object('reason', left(trim(p_reason), 500)));
  delete from public.expenses where id = p_id;
end $$;

-- Suppliers
create or replace function public.os_save_supplier(p_id uuid, p_name text, p_phone text default null, p_note text default null, p_active boolean default true)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid := p_id;
begin
  if not public.os_can('finance', 'create') then raise exception 'forbidden' using errcode = '42501'; end if;
  if coalesce(trim(p_name), '') = '' then raise exception 'reason_required'; end if;
  if v_id is null then
    insert into public.suppliers (name, phone, note, active, created_by)
    values (trim(p_name), nullif(trim(p_phone), ''), nullif(trim(p_note), ''), coalesce(p_active, true), auth.uid()) returning id into v_id;
  else
    update public.suppliers set name = trim(p_name), phone = nullif(trim(p_phone), ''), note = nullif(trim(p_note), ''), active = coalesce(p_active, true)
     where id = v_id;
    if not found then raise exception 'not_found'; end if;
  end if;
  return v_id;
exception when unique_violation then raise exception 'already_exists';
end $$;

create or replace function public.os_add_supplier_bill(
  p_supplier_id uuid, p_branch_id uuid, p_amount bigint, p_category_id uuid default null,
  p_issued_on date default null, p_due_on date default null, p_note text default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not public.os_can_branch('finance', 'create', p_branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'bad_amount'; end if;
  if not exists (select 1 from public.suppliers where id = p_supplier_id) then raise exception 'not_found'; end if;
  insert into public.supplier_bills (supplier_id, branch_id, category_id, amount, issued_on, due_on, note, created_by)
  values (p_supplier_id, p_branch_id, p_category_id, p_amount, coalesce(p_issued_on, (now() at time zone 'Asia/Tashkent')::date),
          p_due_on, nullif(trim(p_note), ''), auth.uid())
  returning id into v_id;
  return v_id;
end $$;

-- Pay (part of) a bill: it becomes an expense of that branch.
create or replace function public.os_pay_supplier_bill(p_bill_id uuid, p_amount bigint, p_method public.os_pay_method, p_note text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_b public.supplier_bills; v_left bigint; v_id uuid;
begin
  select * into v_b from public.supplier_bills where id = p_bill_id for update;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('finance', 'create', v_b.branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  v_left := v_b.amount - coalesce((select sum(amount) from public.expenses where bill_id = p_bill_id), 0);
  if p_amount is null or p_amount <= 0 or p_amount > v_left then raise exception 'bad_amount'; end if;
  insert into public.expenses (branch_id, category_id, amount, method, shift_id, note, spent_on, created_by, supplier_id, bill_id)
  values (v_b.branch_id, v_b.category_id, p_amount, p_method, public.os_expense_shift(v_b.branch_id, p_method),
          coalesce(nullif(trim(p_note), ''), v_b.note), (now() at time zone 'Asia/Tashkent')::date, auth.uid(), v_b.supplier_id, p_bill_id)
  returning id into v_id;
  return v_id;
end $$;

-- Monthly templates
create or replace function public.os_save_recurring_expense(
  p_id uuid, p_branch_id uuid, p_title text, p_amount bigint, p_category_id uuid default null,
  p_method public.os_pay_method default 'transfer', p_day int default 1, p_active boolean default true, p_supplier_id uuid default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid := p_id; v_old uuid;
begin
  if not public.os_can_branch('finance', 'create', p_branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  if coalesce(trim(p_title), '') = '' then raise exception 'reason_required'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'bad_amount'; end if;
  if v_id is null then
    insert into public.recurring_expenses (branch_id, category_id, supplier_id, title, amount, method, day_of_month, active, created_by)
    values (p_branch_id, p_category_id, p_supplier_id, trim(p_title), p_amount, p_method, least(greatest(coalesce(p_day, 1), 1), 28), coalesce(p_active, true), auth.uid())
    returning id into v_id;
  else
    select branch_id into v_old from public.recurring_expenses where id = v_id;
    if not found then raise exception 'not_found'; end if;
    if not public.os_can_branch('finance', 'create', v_old) then raise exception 'forbidden' using errcode = '42501'; end if;
    update public.recurring_expenses
       set branch_id = p_branch_id, category_id = p_category_id, supplier_id = p_supplier_id, title = trim(p_title), amount = p_amount,
           method = p_method, day_of_month = least(greatest(coalesce(p_day, 1), 1), 28), active = coalesce(p_active, true)
     where id = v_id;
  end if;
  return v_id;
end $$;

-- Write this month's due templates as expenses (once per template per month).
-- Cash templates are skipped unless the branch has an open shift. Returns how many were written.
create or replace function public.os_post_recurring_expenses(p_branch_id uuid default null)
returns int language plpgsql security definer set search_path = '' as $$
declare r record; v_n int := 0; v_today date := (now() at time zone 'Asia/Tashkent')::date; v_shift uuid;
begin
  for r in
    select t.* from public.recurring_expenses t
     where t.active and (p_branch_id is null or t.branch_id = p_branch_id)
       and t.branch_id in (select public.os_branch_ids())
       and public.os_can_branch('finance', 'create', t.branch_id)
       and t.day_of_month <= extract(day from v_today)
       and not exists (select 1 from public.expenses e where e.recurring_id = t.id
                        and date_trunc('month', e.spent_on::timestamp) = date_trunc('month', v_today::timestamp))
  loop
    v_shift := null;
    if r.method = 'cash' then
      select id into v_shift from public.cash_shifts where branch_id = r.branch_id and closed_at is null;
      continue when v_shift is null;
    end if;
    insert into public.expenses (branch_id, category_id, amount, method, shift_id, note, spent_on, created_by, supplier_id, recurring_id)
    values (r.branch_id, r.category_id, r.amount, r.method, v_shift, r.title,
            (date_trunc('month', v_today::timestamp) + make_interval(days => r.day_of_month - 1))::date, auth.uid(), r.supplier_id, r.id);
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;

-- ── Audit, Row Level Security, access ──────────────────────────────────────
drop trigger if exists audit on public.suppliers;
create trigger audit after insert or update or delete on public.suppliers for each row execute function public.os_audit();
drop trigger if exists audit on public.supplier_bills;
create trigger audit after insert or update or delete on public.supplier_bills for each row execute function public.os_audit();
drop trigger if exists audit on public.recurring_expenses;
create trigger audit after insert or update or delete on public.recurring_expenses for each row execute function public.os_audit();

alter table public.suppliers          enable row level security;
alter table public.supplier_bills     enable row level security;
alter table public.recurring_expenses enable row level security;
revoke all on public.suppliers, public.supplier_bills, public.recurring_expenses, public.supplier_bills_v from anon;
revoke insert, update, delete on public.suppliers, public.supplier_bills, public.recurring_expenses from authenticated;

drop policy if exists "os read" on public.suppliers;
create policy "os read" on public.suppliers for select to authenticated using (public.os_can('finance', 'read') or public.os_can('finance', 'create'));
drop policy if exists "os read" on public.supplier_bills;
create policy "os read" on public.supplier_bills for select to authenticated
  using (public.os_can_branch('finance', 'read', branch_id) and branch_id in (select public.os_branch_ids()));
drop policy if exists "os read" on public.recurring_expenses;
create policy "os read" on public.recurring_expenses for select to authenticated
  using ((public.os_can_branch('finance', 'read', branch_id) or public.os_can_branch('finance', 'create', branch_id))
         and branch_id in (select public.os_branch_ids()));

revoke execute on function public.os_expense_shift(uuid, public.os_pay_method) from public, anon, authenticated;
grant  execute on function public.os_expense_shift(uuid, public.os_pay_method) to service_role;
revoke execute on function public.os_add_expense2(uuid, uuid, bigint, public.os_pay_method, text, date, text, uuid) from public, anon;
grant  execute on function public.os_add_expense2(uuid, uuid, bigint, public.os_pay_method, text, date, text, uuid) to authenticated, service_role;
revoke execute on function public.os_delete_expense(uuid, text) from public, anon;
grant  execute on function public.os_delete_expense(uuid, text) to authenticated, service_role;
revoke execute on function public.os_save_supplier(uuid, text, text, text, boolean) from public, anon;
grant  execute on function public.os_save_supplier(uuid, text, text, text, boolean) to authenticated, service_role;
revoke execute on function public.os_add_supplier_bill(uuid, uuid, bigint, uuid, date, date, text) from public, anon;
grant  execute on function public.os_add_supplier_bill(uuid, uuid, bigint, uuid, date, date, text) to authenticated, service_role;
revoke execute on function public.os_pay_supplier_bill(uuid, bigint, public.os_pay_method, text) from public, anon;
grant  execute on function public.os_pay_supplier_bill(uuid, bigint, public.os_pay_method, text) to authenticated, service_role;
revoke execute on function public.os_save_recurring_expense(uuid, uuid, text, bigint, uuid, public.os_pay_method, int, boolean, uuid) from public, anon;
grant  execute on function public.os_save_recurring_expense(uuid, uuid, text, bigint, uuid, public.os_pay_method, int, boolean, uuid) to authenticated, service_role;
revoke execute on function public.os_post_recurring_expenses(uuid) from public, anon;
grant  execute on function public.os_post_recurring_expenses(uuid) to authenticated, service_role;
