-- Silver Rain OS · 04 — money: cash shifts, payments, expenses, nightly report.
-- Amounts are whole so'm (bigint).

do $$ begin
  create type public.os_pay_method as enum ('cash','card','click','payme','transfer','certificate','deposit');
exception when duplicate_object then null; end $$;

-- ── Cash shift: opened in the morning, closed at night, counted ────────────
create table if not exists public.cash_shifts (
  id             uuid primary key default gen_random_uuid(),
  branch_id      uuid not null references public.branches(id),
  opened_by      uuid references public.staff(id) on delete set null,
  opened_at      timestamptz not null default now(),
  opening_cash   bigint not null default 0 check (opening_cash >= 0),
  closed_by      uuid references public.staff(id) on delete set null,
  closed_at      timestamptz,
  expected_cash  bigint,       -- opening + cash in − cash out, computed at close
  counted_cash   bigint,       -- what the administrator counted
  difference     bigint,       -- counted − expected
  note           text
);
create unique index if not exists cash_shifts_one_open on public.cash_shifts (branch_id) where closed_at is null;

-- ── Payments (and refunds) ─────────────────────────────────────────────────
create table if not exists public.payments (
  id          uuid primary key default gen_random_uuid(),
  branch_id   uuid not null references public.branches(id),
  booking_id  uuid references public.bookings(id) on delete set null,
  client_id   uuid references public.clients(id),
  shift_id    uuid references public.cash_shifts(id),
  amount      bigint not null check (amount > 0),
  method      public.os_pay_method not null,
  is_refund   boolean not null default false,
  note        text,
  created_by  uuid references public.staff(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists payments_branch_day_idx on public.payments (branch_id, created_at);
create index if not exists payments_booking_idx on public.payments (booking_id);

-- ── Expenses ───────────────────────────────────────────────────────────────
create table if not exists public.expense_categories (
  id     uuid primary key default gen_random_uuid(),
  name   text not null unique,
  active boolean not null default true
);
insert into public.expense_categories (name) values
  ('Ijara'),('Kommunal'),('Reklama'),('Ish haqi'),('Mahsulot xaridi'),('Xo''jalik'),('Ta''mir'),('Boshqa')
on conflict do nothing;

create table if not exists public.expenses (
  id           uuid primary key default gen_random_uuid(),
  branch_id    uuid not null references public.branches(id),
  category_id  uuid references public.expense_categories(id),
  amount       bigint not null check (amount > 0),
  method       public.os_pay_method not null default 'cash',
  shift_id     uuid references public.cash_shifts(id),   -- set when paid from the cash box
  spent_on     date not null default (now() at time zone 'Asia/Tashkent')::date,
  note         text,
  created_by   uuid references public.staff(id) on delete set null,
  created_at   timestamptz not null default now()
);
create index if not exists expenses_branch_day_idx on public.expenses (branch_id, spent_on);

drop trigger if exists audit on public.payments;
create trigger audit after insert or update or delete on public.payments for each row execute function public.os_audit();
drop trigger if exists audit on public.cash_shifts;
create trigger audit after insert or update or delete on public.cash_shifts for each row execute function public.os_audit();
drop trigger if exists audit on public.expenses;
create trigger audit after insert or update or delete on public.expenses for each row execute function public.os_audit();

-- bookings.paid follows its payments.
create or replace function public.os_payments_to_booking()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_booking uuid := coalesce(new.booking_id, old.booking_id);
begin
  if v_booking is not null then
    update public.bookings b set paid = coalesce((
      select sum(case when p.is_refund then -p.amount else p.amount end) from public.payments p where p.booking_id = v_booking), 0)
    where b.id = v_booking;
  end if;
  return null;
end $$;
drop trigger if exists os_paid on public.payments;
create trigger os_paid after insert or update or delete on public.payments
  for each row execute function public.os_payments_to_booking();

-- ── Functions the cash desk uses ───────────────────────────────────────────
create or replace function public.os_open_shift(p_branch_id uuid, p_opening_cash bigint)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not public.os_can_branch('cash', 'create', p_branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  insert into public.cash_shifts (branch_id, opened_by, opening_cash)
  values (p_branch_id, auth.uid(), greatest(coalesce(p_opening_cash, 0), 0))
  returning id into v_id;
  return v_id;
exception when unique_violation then
  raise exception 'shift_already_open';
end $$;

create or replace function public.os_shift_expected_cash(p_shift_id uuid)
returns bigint language sql stable security definer set search_path = '' as $$
  select s.opening_cash
       + coalesce((select sum(case when p.is_refund then -p.amount else p.amount end)
                   from public.payments p where p.shift_id = s.id and p.method = 'cash'), 0)
       - coalesce((select sum(e.amount) from public.expenses e where e.shift_id = s.id and e.method = 'cash'), 0)
  from public.cash_shifts s where s.id = p_shift_id;
$$;

create or replace function public.os_close_shift(p_shift_id uuid, p_counted_cash bigint, p_note text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_branch uuid; v_expected bigint;
begin
  select branch_id into v_branch from public.cash_shifts where id = p_shift_id and closed_at is null;
  if not found then raise exception 'shift_not_open'; end if;
  if not public.os_can_branch('cash', 'update', v_branch) then raise exception 'forbidden' using errcode = '42501'; end if;
  v_expected := public.os_shift_expected_cash(p_shift_id);
  if p_counted_cash <> v_expected and coalesce(trim(p_note), '') = '' then raise exception 'note_required'; end if;
  update public.cash_shifts
     set closed_at = now(), closed_by = auth.uid(), expected_cash = v_expected,
         counted_cash = p_counted_cash, difference = p_counted_cash - v_expected, note = nullif(trim(p_note), '')
   where id = p_shift_id;
  return jsonb_build_object('expected', v_expected, 'counted', p_counted_cash, 'difference', p_counted_cash - v_expected);
end $$;

-- Take a payment. Cash needs an open shift in that branch.
create or replace function public.os_take_payment(
  p_branch_id uuid, p_amount bigint, p_method public.os_pay_method,
  p_booking_id uuid default null, p_is_refund boolean default false, p_note text default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_shift uuid; v_client uuid; v_id uuid;
begin
  if not public.os_can_branch('cash', 'create', p_branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'bad_amount'; end if;
  -- Refunds are sensitive: manager or owner only, with a reason.
  if p_is_refund and not (public.os_has_role('owner') or public.os_has_role('manager')) then
    raise exception 'refund_needs_manager' using errcode = '42501';
  end if;
  if p_is_refund and coalesce(trim(p_note), '') = '' then raise exception 'reason_required'; end if;
  select id into v_shift from public.cash_shifts where branch_id = p_branch_id and closed_at is null;
  if p_method = 'cash' and v_shift is null then raise exception 'no_open_shift'; end if;
  if p_booking_id is not null then
    select client_id into v_client from public.bookings where id = p_booking_id and branch_id = p_branch_id;
    if not found then raise exception 'booking_not_in_branch'; end if;
  end if;
  insert into public.payments (branch_id, booking_id, client_id, shift_id, amount, method, is_refund, note, created_by)
  values (p_branch_id, p_booking_id, v_client, v_shift, p_amount, p_method, p_is_refund, nullif(trim(p_note), ''), auth.uid())
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.os_add_expense(
  p_branch_id uuid, p_category_id uuid, p_amount bigint, p_method public.os_pay_method default 'cash',
  p_note text default null, p_spent_on date default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_shift uuid; v_id uuid;
begin
  if not public.os_can_branch('finance', 'create', p_branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'bad_amount'; end if;
  if p_method = 'cash' then
    select id into v_shift from public.cash_shifts where branch_id = p_branch_id and closed_at is null;
    if v_shift is null then raise exception 'no_open_shift'; end if;
  end if;
  insert into public.expenses (branch_id, category_id, amount, method, shift_id, note, spent_on, created_by)
  values (p_branch_id, p_category_id, p_amount, p_method, v_shift, nullif(trim(p_note), ''),
          coalesce(p_spent_on, (now() at time zone 'Asia/Tashkent')::date), auth.uid())
  returning id into v_id;
  return v_id;
end $$;

-- ── One day, per branch: what the owner reads every night ──────────────────
create or replace function public.os_day_report_all(p_day date default (now() at time zone 'Asia/Tashkent')::date)
returns table (
  branch_id uuid, branch_name text,
  revenue bigint, refunds bigint, cash bigint, card bigint, online bigint, other bigint,
  expenses bigint, bookings_total int, bookings_done int, no_shows int, cancelled int,
  leads_new int, leads_unanswered int, shift_difference bigint
) language sql stable security definer set search_path = '' as $$
  with d as (
    select (p_day::timestamp at time zone 'Asia/Tashkent') as t0,
           ((p_day + 1)::timestamp at time zone 'Asia/Tashkent') as t1
  )
  select b.id, b.name,
    coalesce(sum(p.amount) filter (where not p.is_refund), 0)::bigint,
    coalesce(sum(p.amount) filter (where p.is_refund), 0)::bigint,
    coalesce(sum(p.amount) filter (where not p.is_refund and p.method = 'cash'), 0)::bigint,
    coalesce(sum(p.amount) filter (where not p.is_refund and p.method = 'card'), 0)::bigint,
    coalesce(sum(p.amount) filter (where not p.is_refund and p.method in ('click','payme','transfer')), 0)::bigint,
    coalesce(sum(p.amount) filter (where not p.is_refund and p.method in ('certificate','deposit')), 0)::bigint,
    (select coalesce(sum(e.amount), 0) from public.expenses e where e.branch_id = b.id and e.spent_on = p_day)::bigint,
    (select count(*) from public.bookings k, d where k.branch_id = b.id and k.starts_at >= d.t0 and k.starts_at < d.t1)::int,
    (select count(*) from public.bookings k, d where k.branch_id = b.id and k.starts_at >= d.t0 and k.starts_at < d.t1 and k.state = 'completed')::int,
    (select count(*) from public.bookings k, d where k.branch_id = b.id and k.starts_at >= d.t0 and k.starts_at < d.t1 and k.state = 'no_show')::int,
    (select count(*) from public.bookings k, d where k.branch_id = b.id and k.starts_at >= d.t0 and k.starts_at < d.t1 and k.state = 'cancelled')::int,
    (select count(*) from public.leads l, d where l.branch_id = b.id and l.created_at >= d.t0 and l.created_at < d.t1)::int,
    (select count(*) from public.leads l, d where l.branch_id = b.id and l.created_at >= d.t0 and l.created_at < d.t1 and l.first_response_at is null)::int,
    (select sum(s.difference) from public.cash_shifts s, d where s.branch_id = b.id and s.closed_at >= d.t0 and s.closed_at < d.t1)::bigint
  from public.branches b
  cross join d
  left join public.payments p on p.branch_id = b.id and p.created_at >= d.t0 and p.created_at < d.t1
  group by b.id, b.name, b.order_index
  order by b.order_index;
$$;

-- What a signed-in user may see of it: their branches only; money columns
-- only for roles that handle money (operators see bookings and leads).
create or replace function public.os_day_report(p_day date default (now() at time zone 'Asia/Tashkent')::date)
returns table (
  branch_id uuid, branch_name text,
  revenue bigint, refunds bigint, cash bigint, card bigint, online bigint, other bigint,
  expenses bigint, bookings_total int, bookings_done int, no_shows int, cancelled int,
  leads_new int, leads_unanswered int, shift_difference bigint
) language sql stable security definer set search_path = '' as $$
  with m as (select public.os_can('cash', 'read') or public.os_can('finance', 'read') or public.os_can('reports', 'read') as money)
  select r.branch_id, r.branch_name,
    case when m.money then r.revenue end, case when m.money then r.refunds end,
    case when m.money then r.cash end, case when m.money then r.card end,
    case when m.money then r.online end, case when m.money then r.other end,
    case when m.money then r.expenses end,
    r.bookings_total, r.bookings_done, r.no_shows, r.cancelled, r.leads_new, r.leads_unanswered,
    case when m.money then r.shift_difference end
  from public.os_day_report_all(p_day) r, m
  where (public.os_can('dashboard', 'read') or public.os_can('reports', 'read'))
    and r.branch_id in (select public.os_branch_ids());
$$;

-- ── Row Level Security ─────────────────────────────────────────────────────
alter table public.cash_shifts        enable row level security;
alter table public.payments           enable row level security;
alter table public.expenses           enable row level security;
alter table public.expense_categories enable row level security;
revoke all on public.cash_shifts, public.payments, public.expenses, public.expense_categories from anon;
revoke insert, update, delete on public.cash_shifts, public.payments, public.expenses, public.expense_categories from authenticated;

drop policy if exists "os read" on public.cash_shifts;
create policy "os read" on public.cash_shifts for select to authenticated
  using (public.os_can_branch('cash', 'read', branch_id) and branch_id in (select public.os_branch_ids()));
drop policy if exists "os read" on public.payments;
create policy "os read" on public.payments for select to authenticated
  using ((public.os_can_branch('cash', 'read', branch_id) or public.os_can_branch('finance', 'read', branch_id))
         and branch_id in (select public.os_branch_ids()));
drop policy if exists "os read" on public.expenses;
create policy "os read" on public.expenses for select to authenticated
  using ((public.os_can_branch('finance', 'read', branch_id) or public.os_can_branch('cash', 'read', branch_id))
         and branch_id in (select public.os_branch_ids()));
drop policy if exists "os read" on public.expense_categories;
create policy "os read" on public.expense_categories for select to authenticated using (public.os_is_staff());

-- Functions: only signed-in staff (their own checks apply) and the server.
revoke execute on function public.os_open_shift(uuid, bigint) from public, anon;
grant execute on function public.os_open_shift(uuid, bigint) to authenticated, service_role;
revoke execute on function public.os_close_shift(uuid, bigint, text) from public, anon;
grant execute on function public.os_close_shift(uuid, bigint, text) to authenticated, service_role;
revoke execute on function public.os_take_payment(uuid, bigint, public.os_pay_method, uuid, boolean, text) from public, anon;
grant execute on function public.os_take_payment(uuid, bigint, public.os_pay_method, uuid, boolean, text) to authenticated, service_role;
revoke execute on function public.os_add_expense(uuid, uuid, bigint, public.os_pay_method, text, date) from public, anon;
grant execute on function public.os_add_expense(uuid, uuid, bigint, public.os_pay_method, text, date) to authenticated, service_role;
revoke execute on function public.os_day_report(date) from public, anon;
grant execute on function public.os_day_report(date) to authenticated, service_role;
revoke execute on function public.os_day_report_all(date) from public, anon, authenticated;
grant execute on function public.os_day_report_all(date) to service_role;
revoke execute on function public.os_shift_expected_cash(uuid) from public, anon;
grant execute on function public.os_shift_expected_cash(uuid) to authenticated, service_role;
revoke execute on function public.os_payments_to_booking() from public, anon;
grant execute on function public.os_payments_to_booking() to authenticated, service_role;
