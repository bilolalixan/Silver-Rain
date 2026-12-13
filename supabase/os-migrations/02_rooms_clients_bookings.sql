-- Silver Rain OS · 02 — rooms, clients, bookings on a real calendar.
--
-- The public site and the Telegram buttons keep working unchanged:
--   * bookings keeps every old column (date/time text, status new/confirmed/cancelled);
--   * new columns are nullable and filled by a trigger from the old ones;
--   * when Telegram changes `status`, `state` follows, and the other way round.
-- Two bookings can never hold the same room or specialist at the same time:
-- booking_resources has an exclusion constraint, checked by Postgres itself.

-- ── Rooms ──────────────────────────────────────────────────────────────────
create table if not exists public.rooms (
  id          uuid primary key default gen_random_uuid(),
  branch_id   uuid not null references public.branches(id) on delete cascade,
  name        text not null,
  kind        text not null default 'massage' check (kind in ('vip','massage','hammam','common','other')),
  capacity    int  not null default 1 check (capacity > 0),
  active      boolean not null default true,
  order_index int not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists rooms_branch_idx on public.rooms (branch_id, order_index);

-- ── Clients (one card per phone number) ────────────────────────────────────
create or replace function public.os_normalize_phone(p text)
returns text language sql immutable as $$
  -- Keep digits; Uzbek 9-digit numbers get the 998 country code.
  select case
    when p is null then null
    when length(regexp_replace(p, '\D', '', 'g')) = 9 then '998' || regexp_replace(p, '\D', '', 'g')
    else nullif(regexp_replace(p, '\D', '', 'g'), '')
  end;
$$;

create table if not exists public.clients (
  id          uuid primary key default gen_random_uuid(),
  phone       text not null unique,          -- digits only, e.g. 998901234567
  full_name   text not null default '',
  locale      text check (locale in ('uz','ru','en')),
  birthday    date,
  notes       text,
  source      text,
  created_by  uuid references public.staff(id) on delete set null,
  created_at  timestamptz not null default now()
);

-- Find a client by phone or create one. Returns the client id.
create or replace function public.os_upsert_client(p_phone text, p_name text default null, p_source text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_phone text := public.os_normalize_phone(p_phone); v_id uuid;
begin
  if v_phone is null or length(v_phone) < 7 then return null; end if;
  insert into public.clients (phone, full_name, source, created_by)
  values (v_phone, coalesce(nullif(trim(p_name), ''), ''), p_source, auth.uid())
  on conflict (phone) do update
    set full_name = case when public.clients.full_name = '' then excluded.full_name else public.clients.full_name end
  returning id into v_id;
  return v_id;
end $$;

-- ── Bookings: new columns next to the old ones ─────────────────────────────
do $$ begin
  create type public.os_booking_state as enum
    ('requested','confirmed','arrived','in_progress','completed','no_show','cancelled');
exception when duplicate_object then null; end $$;

alter table public.bookings
  add column if not exists branch_id   uuid references public.branches(id),
  add column if not exists client_id   uuid references public.clients(id),
  add column if not exists starts_at   timestamptz,
  add column if not exists ends_at     timestamptz,
  add column if not exists state       public.os_booking_state,
  add column if not exists source      text,
  add column if not exists guests      int not null default 1,
  add column if not exists total       bigint not null default 0,
  add column if not exists paid        bigint not null default 0,
  add column if not exists service_id  uuid references public.services(id),
  add column if not exists package_id  text references public.packages(id),
  add column if not exists created_by  uuid references public.staff(id) on delete set null,
  add column if not exists updated_at  timestamptz;

create index if not exists bookings_branch_start_idx on public.bookings (branch_id, starts_at);
create index if not exists bookings_client_idx on public.bookings (client_id);

-- Keep old and new columns in step, whichever side wrote.
create or replace function public.os_bookings_sync()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- branch text ↔ branch_id
  if new.branch_id is null and new.branch is not null then
    select b.id into new.branch_id from public.branches b where b.name = new.branch limit 1;
  elsif new.branch_id is not null and (new.branch is null or tg_op = 'UPDATE' and new.branch_id is distinct from old.branch_id) then
    select b.name into new.branch from public.branches b where b.id = new.branch_id;
  end if;

  -- date/time text → starts_at (site form, admin panel), starts_at → date/time text (OS)
  if tg_op = 'UPDATE' and new.starts_at is distinct from old.starts_at and new.starts_at is not null then
    new.date := to_char(new.starts_at at time zone 'Asia/Tashkent', 'YYYY-MM-DD');
    new.time := to_char(new.starts_at at time zone 'Asia/Tashkent', 'FMHH24:MI');
  elsif (new.starts_at is null or tg_op = 'UPDATE' and (new.date, new.time) is distinct from (old.date, old.time))
        and new.date ~ '^\d{4}-\d{2}-\d{2}$' and new.time ~ '^\d{1,2}:\d{2}$' then
    begin
      new.starts_at := (new.date || ' ' || new.time)::timestamp at time zone 'Asia/Tashkent';
    exception when others then null;   -- e.g. 2026-02-30: keep the text, leave starts_at empty
    end;
  elsif tg_op = 'INSERT' and new.starts_at is not null then
    new.date := to_char(new.starts_at at time zone 'Asia/Tashkent', 'YYYY-MM-DD');
    new.time := to_char(new.starts_at at time zone 'Asia/Tashkent', 'FMHH24:MI');
  end if;

  -- status (site / Telegram) ↔ state (OS)
  if tg_op = 'INSERT' or new.state is null then
    if new.state is null then
      new.state := case coalesce(new.status, 'new')
        when 'confirmed' then 'confirmed' when 'cancelled' then 'cancelled' else 'requested' end;
    end if;
    new.status := case new.state when 'requested' then 'new' when 'cancelled' then 'cancelled'
                  when 'no_show' then 'cancelled' else 'confirmed' end;
  elsif new.status is distinct from old.status and new.state is not distinct from old.state then
    new.state := case new.status when 'confirmed' then 'confirmed' when 'cancelled' then 'cancelled' else 'requested' end;
  elsif new.state is distinct from old.state then
    new.status := case new.state when 'requested' then 'new' when 'cancelled' then 'cancelled'
                  when 'no_show' then 'cancelled' else 'confirmed' end;
  end if;

  -- client card from the name and phone the site already collects
  -- (never lets a site booking fail because of the OS side)
  if new.client_id is null and new.phone is not null then
    begin
      new.client_id := public.os_upsert_client(new.phone, new.name, coalesce(new.source, 'site'));
    exception when others then null;
    end;
  end if;
  if tg_op = 'INSERT' and new.source is null then new.source := 'site'; end if;

  if tg_op = 'UPDATE' then new.updated_at := now(); end if;
  return new;
end $$;

drop trigger if exists os_sync on public.bookings;
create trigger os_sync before insert or update on public.bookings
  for each row execute function public.os_bookings_sync();

-- ── Who and what a booking holds ───────────────────────────────────────────
create table if not exists public.booking_resources (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references public.bookings(id) on delete cascade,
  branch_id   uuid not null references public.branches(id),
  room_id     uuid references public.rooms(id),
  staff_id    uuid references public.staff(id),
  period      tstzrange not null,          -- includes the cleaning buffer
  active      boolean not null default true,
  check ((room_id is null) <> (staff_id is null)),
  check (not isempty(period))
);
create index if not exists booking_resources_booking_idx on public.booking_resources (booking_id);

do $$ begin
  alter table public.booking_resources add constraint booking_resources_no_room_overlap
    exclude using gist (room_id with =, period with &&) where (active and room_id is not null);
exception when duplicate_object or duplicate_table then null; end $$;
do $$ begin
  alter table public.booking_resources add constraint booking_resources_no_staff_overlap
    exclude using gist (staff_id with =, period with &&) where (active and staff_id is not null);
exception when duplicate_object or duplicate_table then null; end $$;

-- A cancelled or no-show booking frees its room and specialist.
create or replace function public.os_bookings_release()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.state in ('cancelled','no_show') and old.state is distinct from new.state then
    update public.booking_resources set active = false where booking_id = new.id and active;
  end if;
  return new;
end $$;
drop trigger if exists os_release on public.bookings;
create trigger os_release after update on public.bookings
  for each row execute function public.os_bookings_release();

drop trigger if exists audit on public.bookings;
create trigger audit after insert or update or delete on public.bookings
  for each row execute function public.os_audit();

-- ── Fill the new columns for the bookings already in the table ─────────────
-- Touching each row runs the sync trigger; the old columns keep their values.
update public.bookings set state = null where state is null;

-- ── Create a booking in one step (client + booking + room/specialist) ──────
-- Raises 'slot_taken' when the room or specialist is busy at that time.
create or replace function public.os_create_booking(
  p_branch_id  uuid,
  p_phone      text,
  p_name       text,
  p_starts_at  timestamptz,
  p_minutes    int,
  p_room_id    uuid default null,
  p_staff_ids  uuid[] default '{}',
  p_service    text default null,
  p_service_id uuid default null,
  p_package_id text default null,
  p_guests     int default 1,
  p_total      bigint default 0,
  p_source     text default 'call',
  p_message    text default null,
  p_buffer_min int default 15,
  p_lead_id    uuid default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid; v_client uuid; v_staff uuid;
  v_period tstzrange := tstzrange(p_starts_at, p_starts_at + make_interval(mins => p_minutes + p_buffer_min));
begin
  if not public.os_can_branch('bookings', 'create', p_branch_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_minutes is null or p_minutes <= 0 then raise exception 'bad_duration'; end if;
  v_client := public.os_upsert_client(p_phone, p_name, p_source);
  if v_client is null then raise exception 'bad_phone'; end if;

  insert into public.bookings (name, phone, service, message, branch_id, client_id, starts_at, ends_at,
                               state, source, guests, total, service_id, package_id, created_by)
  values (coalesce(nullif(trim(p_name), ''), 'Mijoz'), public.os_normalize_phone(p_phone), p_service, p_message,
          p_branch_id, v_client, p_starts_at, p_starts_at + make_interval(mins => p_minutes),
          'confirmed', p_source, greatest(p_guests, 1), greatest(p_total, 0), p_service_id, p_package_id, auth.uid())
  returning id into v_id;

  begin
    if p_room_id is not null then
      insert into public.booking_resources (booking_id, branch_id, room_id, period)
      values (v_id, p_branch_id, p_room_id, v_period);
    end if;
    foreach v_staff in array coalesce(p_staff_ids, '{}') loop
      insert into public.booking_resources (booking_id, branch_id, staff_id, period)
      values (v_id, p_branch_id, v_staff, v_period);
    end loop;
  exception when exclusion_violation then
    raise exception 'slot_taken' using errcode = 'P0001';
  end;
  return v_id;
end $$;

-- Change a booking's state (keldi, yakunlandi, kelmadi, bekor ...).
create or replace function public.os_set_booking_state(p_id uuid, p_state public.os_booking_state, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_branch uuid;
begin
  select branch_id into v_branch from public.bookings where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('bookings', 'update', v_branch) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_state = 'cancelled' and coalesce(trim(p_note), '') = '' then raise exception 'reason_required'; end if;
  update public.bookings set state = p_state, status_by = (select full_name from public.staff where id = auth.uid()),
         status_at = now() where id = p_id;
  -- Same log the admin panel and Telegram write to (statuses limited to its three values).
  insert into public.booking_events (booking_id, kind, status, body, author, source)
  values (p_id, 'status',
          case p_state when 'requested' then 'new' when 'cancelled' then 'cancelled' when 'no_show' then 'cancelled' else 'confirmed' end,
          concat_ws(' — ', 'OS: ' || p_state::text, nullif(trim(p_note), '')),
          (select full_name from public.staff where id = auth.uid()), 'admin');
end $$;

-- ── Row Level Security ─────────────────────────────────────────────────────
alter table public.rooms             enable row level security;
alter table public.clients           enable row level security;
alter table public.booking_resources enable row level security;
revoke all on public.rooms, public.clients, public.booking_resources from anon;

drop policy if exists "os read" on public.rooms;
create policy "os read" on public.rooms for select to authenticated
  using (public.os_is_staff() and branch_id in (select public.os_branch_ids()));
drop policy if exists "os write" on public.rooms;
create policy "os write" on public.rooms for all to authenticated
  using (public.os_can_branch('settings', 'update', branch_id))
  with check (public.os_can_branch('settings', 'update', branch_id));

drop policy if exists "os read" on public.clients;
create policy "os read" on public.clients for select to authenticated using (public.os_can('clients', 'read'));
drop policy if exists "os update" on public.clients;
create policy "os update" on public.clients for update to authenticated
  using (public.os_can('clients', 'update')) with check (public.os_can('clients', 'update'));
revoke insert, delete on public.clients from authenticated;   -- new clients come from os_upsert_client

drop policy if exists "os read" on public.booking_resources;
create policy "os read" on public.booking_resources for select to authenticated
  using (public.os_can_branch('bookings', 'read', branch_id) and branch_id in (select public.os_branch_ids()));
revoke insert, update, delete on public.booking_resources from authenticated;

-- Staff may read bookings of their branches. The anon key still sees nothing.
grant select on public.bookings to authenticated;
drop policy if exists "os read" on public.bookings;
create policy "os read" on public.bookings for select to authenticated
  using (public.os_can('bookings', 'read')
         and (branch_id in (select public.os_branch_ids())
              or (branch_id is null and public.os_has_role('owner'))));

grant select on public.booking_events to authenticated;
drop policy if exists "os read" on public.booking_events;
create policy "os read" on public.booking_events for select to authenticated
  using (exists (select 1 from public.bookings b where b.id = booking_id));  -- bookings' own policy applies

-- Functions: only signed-in staff (their own checks apply) and the server.
revoke execute on function public.os_upsert_client(text, text, text) from public, anon;
grant execute on function public.os_upsert_client(text, text, text) to authenticated, service_role;
revoke execute on function public.os_create_booking(uuid, text, text, timestamptz, int, uuid, uuid[], text, uuid, text, int, bigint, text, text, int, uuid) from public, anon;
grant execute on function public.os_create_booking(uuid, text, text, timestamptz, int, uuid, uuid[], text, uuid, text, int, bigint, text, text, int, uuid) to authenticated, service_role;
revoke execute on function public.os_set_booking_state(uuid, public.os_booking_state, text) from public, anon;
grant execute on function public.os_set_booking_state(uuid, public.os_booking_state, text) to authenticated, service_role;
revoke execute on function public.os_bookings_sync() from public, anon;
grant execute on function public.os_bookings_sync() to authenticated, service_role;
revoke execute on function public.os_bookings_release() from public, anon;
grant execute on function public.os_bookings_release() to authenticated, service_role;

-- Specialists of a branch, for the booking form (names only, no contacts).
create or replace function public.os_specialists(p_branch_id uuid)
returns table (id uuid, full_name text) language sql stable security definer set search_path = '' as $$
  select distinct s.id, s.full_name from public.staff s
  join public.staff_roles r on r.staff_id = s.id
  where s.active and r.role = 'specialist' and (r.branch_id = p_branch_id or r.branch_id is null)
    and public.os_can_branch('bookings', 'read', p_branch_id)
  order by s.full_name;
$$;
revoke execute on function public.os_specialists(uuid) from public, anon;
grant execute on function public.os_specialists(uuid) to authenticated, service_role;
