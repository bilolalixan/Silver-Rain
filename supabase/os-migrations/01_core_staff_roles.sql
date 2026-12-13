-- Silver Rain OS · 01 — staff, roles, permissions, audit log.
--
-- Additive only: creates new tables and functions, changes nothing the public
-- site uses. Kept outside supabase/migrations on purpose, so no tool applies it
-- by itself. Apply by hand, in order (01, 02, ...), after the owner's yes.

create schema if not exists extensions;
create extension if not exists btree_gist with schema extensions;

-- ── Roles ──────────────────────────────────────────────────────────────────
do $$ begin
  create type public.os_role as enum (
    'owner',        -- Ega: everything, every branch
    'manager',      -- Filial menejeri
    'admin',        -- Administrator (resepshn)
    'operator',     -- Call operator
    'specialist',   -- Mutaxassis (terapevt)
    'accountant',   -- Buxgalter
    'hr',           -- HR
    'storekeeper'   -- Omborchi
  );
exception when duplicate_object then null; end $$;

-- ── Staff (one row per login) ──────────────────────────────────────────────
create table if not exists public.staff (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  phone       text,
  locale      text not null default 'uz' check (locale in ('uz', 'ru', 'en')),
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- A role in one branch, or in every branch when branch_id is null.
create table if not exists public.staff_roles (
  id         uuid primary key default gen_random_uuid(),
  staff_id   uuid not null references public.staff(id) on delete cascade,
  role       public.os_role not null,
  branch_id  uuid references public.branches(id) on delete cascade,
  created_at timestamptz not null default now()
);
create unique index if not exists staff_roles_unique
  on public.staff_roles (staff_id, role, coalesce(branch_id, '00000000-0000-0000-0000-000000000000'::uuid));

-- ── Permissions: role × module × action ────────────────────────────────────
create table if not exists public.role_permissions (
  role    public.os_role not null,
  module  text not null check (module in
            ('dashboard','bookings','leads','clients','cash','finance','staff','settings','reports')),
  action  text not null check (action in ('read','create','update','delete')),
  primary key (role, module, action)
);

insert into public.role_permissions (role, module, action)
select r::public.os_role, m, a from (values
  -- owner and manager: everything (manager only in own branches, see os_branch_ids)
  ('owner','dashboard','read'),('owner','bookings','read'),('owner','bookings','create'),('owner','bookings','update'),('owner','bookings','delete'),
  ('owner','leads','read'),('owner','leads','create'),('owner','leads','update'),('owner','leads','delete'),
  ('owner','clients','read'),('owner','clients','create'),('owner','clients','update'),('owner','clients','delete'),
  ('owner','cash','read'),('owner','cash','create'),('owner','cash','update'),
  ('owner','finance','read'),('owner','finance','create'),('owner','finance','update'),('owner','finance','delete'),
  ('owner','staff','read'),('owner','staff','create'),('owner','staff','update'),('owner','staff','delete'),
  ('owner','settings','read'),('owner','settings','create'),('owner','settings','update'),('owner','settings','delete'),
  ('owner','reports','read'),
  ('manager','dashboard','read'),('manager','bookings','read'),('manager','bookings','create'),('manager','bookings','update'),
  ('manager','leads','read'),('manager','leads','create'),('manager','leads','update'),
  ('manager','clients','read'),('manager','clients','create'),('manager','clients','update'),
  ('manager','cash','read'),('manager','cash','create'),('manager','cash','update'),
  ('manager','finance','read'),('manager','finance','create'),
  ('manager','staff','read'),('manager','settings','read'),('manager','settings','update'),('manager','reports','read'),
  -- administrator: calendar, clients, leads, cash shift
  ('admin','dashboard','read'),('admin','bookings','read'),('admin','bookings','create'),('admin','bookings','update'),
  ('admin','leads','read'),('admin','leads','create'),('admin','leads','update'),
  ('admin','clients','read'),('admin','clients','create'),('admin','clients','update'),
  ('admin','cash','read'),('admin','cash','create'),('admin','cash','update'),('admin','finance','create'),
  -- operator: leads, clients, bookings; no money
  ('operator','dashboard','read'),('operator','bookings','read'),('operator','bookings','create'),('operator','bookings','update'),
  ('operator','leads','read'),('operator','leads','create'),('operator','leads','update'),
  ('operator','clients','read'),('operator','clients','create'),('operator','clients','update'),
  -- specialist: own schedule only (finer rules come with "Mening kunim")
  ('specialist','bookings','read'),
  -- accountant: money, no client contacts
  ('accountant','dashboard','read'),('accountant','cash','read'),
  ('accountant','finance','read'),('accountant','finance','create'),('accountant','finance','update'),('accountant','reports','read'),
  -- hr: staff cards
  ('hr','staff','read'),('hr','staff','create'),('hr','staff','update'),
  -- storekeeper: inventory module comes later
  ('storekeeper','dashboard','read')
) as v(r, m, a)
on conflict do nothing;

-- ── Helper functions used by every RLS policy ──────────────────────────────
-- security definer so policies can read staff tables without granting them.

create or replace function public.os_is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s where s.id = auth.uid() and s.active);
$$;

create or replace function public.os_has_role(p_role public.os_role)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.staff_roles r join public.staff s on s.id = r.staff_id
    where r.staff_id = auth.uid() and s.active and r.role = p_role
  );
$$;

-- Branches the current user works in. A role with branch_id null means all.
create or replace function public.os_branch_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select b.id from public.branches b
  where exists (
    select 1 from public.staff_roles r join public.staff s on s.id = r.staff_id
    where r.staff_id = auth.uid() and s.active
      and (r.branch_id is null or r.branch_id = b.id)
  );
$$;

create or replace function public.os_can(p_module text, p_action text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.staff_roles r
    join public.staff s on s.id = r.staff_id
    join public.role_permissions p on p.role = r.role
    where r.staff_id = auth.uid() and s.active
      and p.module = p_module and p.action = p_action
  );
$$;

-- Same, limited to one branch (null branch = any branch the user has).
create or replace function public.os_can_branch(p_module text, p_action text, p_branch uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.staff_roles r
    join public.staff s on s.id = r.staff_id
    join public.role_permissions p on p.role = r.role
    where r.staff_id = auth.uid() and s.active
      and p.module = p_module and p.action = p_action
      and (r.branch_id is null or p_branch is null or r.branch_id = p_branch)
  );
$$;

-- Everything the app needs about the signed-in user, in one call.
create or replace function public.os_me()
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when s.id is null then null else jsonb_build_object(
    'id', s.id,
    'full_name', s.full_name,
    'locale', s.locale,
    'roles', coalesce((select jsonb_agg(jsonb_build_object('role', r.role, 'branch_id', r.branch_id))
                       from public.staff_roles r where r.staff_id = s.id), '[]'::jsonb),
    'permissions', coalesce((select jsonb_agg(distinct p.module || ':' || p.action)
                             from public.staff_roles r join public.role_permissions p on p.role = r.role
                             where r.staff_id = s.id), '[]'::jsonb),
    'branches', coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'name', b.name) order by b.order_index)
                          from public.branches b where b.id in (select public.os_branch_ids())), '[]'::jsonb)
  ) end
  from (select 1) one
  left join public.staff s on s.id = auth.uid() and s.active;
$$;

-- ── Audit log: who changed what, before and after ──────────────────────────
create table if not exists public.audit_log (
  id          bigint generated always as identity primary key,
  table_name  text not null,
  row_id      text,
  action      text not null,
  actor       uuid,
  before      jsonb,
  after       jsonb,
  at          timestamptz not null default now()
);
create index if not exists audit_log_row_idx on public.audit_log (table_name, row_id, at desc);

create or replace function public.os_audit()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_log (table_name, row_id, action, actor, before, after)
  values (
    tg_table_name,
    coalesce((case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end) ->> 'id', null),
    lower(tg_op),
    auth.uid(),
    case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end
  );
  return coalesce(new, old);
end $$;

drop trigger if exists audit on public.staff_roles;
create trigger audit after insert or update or delete on public.staff_roles
  for each row execute function public.os_audit();
drop trigger if exists audit on public.staff;
create trigger audit after insert or update or delete on public.staff
  for each row execute function public.os_audit();

-- ── Row Level Security ─────────────────────────────────────────────────────
alter table public.staff            enable row level security;
alter table public.staff_roles      enable row level security;
alter table public.role_permissions enable row level security;
alter table public.audit_log        enable row level security;

revoke all on public.staff, public.staff_roles, public.role_permissions, public.audit_log from anon;

drop policy if exists "os read" on public.staff;
create policy "os read" on public.staff for select to authenticated
  using (id = auth.uid() or public.os_can('staff', 'read'));

drop policy if exists "os read" on public.staff_roles;
create policy "os read" on public.staff_roles for select to authenticated
  using (staff_id = auth.uid() or public.os_can('staff', 'read'));

drop policy if exists "os read" on public.role_permissions;
create policy "os read" on public.role_permissions for select to authenticated
  using (public.os_is_staff());

drop policy if exists "os read" on public.audit_log;
create policy "os read" on public.audit_log for select to authenticated
  using (public.os_has_role('owner'));

-- Staff and roles are written only by the server (service role) after it has
-- checked os_can('staff', ...) for the signed-in user.
revoke insert, update, delete on public.staff, public.staff_roles, public.role_permissions, public.audit_log from authenticated;

-- Functions: only signed-in staff (their own checks apply) and the server.
revoke execute on function public.os_is_staff() from public, anon;
grant execute on function public.os_is_staff() to authenticated, service_role;
revoke execute on function public.os_has_role(public.os_role) from public, anon;
grant execute on function public.os_has_role(public.os_role) to authenticated, service_role;
revoke execute on function public.os_branch_ids() from public, anon;
grant execute on function public.os_branch_ids() to authenticated, service_role;
revoke execute on function public.os_can(text, text) from public, anon;
grant execute on function public.os_can(text, text) to authenticated, service_role;
revoke execute on function public.os_can_branch(text, text, uuid) from public, anon;
grant execute on function public.os_can_branch(text, text, uuid) to authenticated, service_role;
revoke execute on function public.os_me() from public, anon;
grant execute on function public.os_me() to authenticated, service_role;
revoke execute on function public.os_audit() from public, anon;
grant execute on function public.os_audit() to authenticated, service_role;
