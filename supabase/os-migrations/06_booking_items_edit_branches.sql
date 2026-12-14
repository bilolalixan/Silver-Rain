-- Silver Rain OS · 06: booking lines, editing a booking, adding a branch, client extra phone.
-- Safe to run twice. Changes nothing in existing rows except recomputing nothing: totals of old
-- bookings stay as they are until a line is added to them.

-- ── Lines of a booking: package, extra guest, night surcharge, fine, discount ──
do $$ begin
  create type public.os_item_kind as enum ('service', 'package', 'extra_guest', 'night', 'fine', 'discount', 'other');
exception when duplicate_object then null; end $$;

create table if not exists public.booking_items (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references public.bookings(id) on delete cascade,
  branch_id   uuid references public.branches(id),
  kind        public.os_item_kind not null default 'service',
  title       text not null,
  qty         int not null default 1 check (qty between 1 and 100),
  price       bigint not null check (price >= 0),        -- per unit; a discount is stored positive and subtracted
  service_id  uuid references public.services(id) on delete set null,
  package_id  text,
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now()
);
create index if not exists booking_items_booking_idx on public.booking_items (booking_id);

-- Booking total follows its lines once it has any.
create or replace function public.os_booking_items_total()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_booking uuid := coalesce(new.booking_id, old.booking_id);
begin
  update public.bookings b set total = greatest(0, coalesce((
    select sum(case when i.kind = 'discount' then -1 else 1 end * i.qty * i.price)
    from public.booking_items i where i.booking_id = v_booking), 0))
  where b.id = v_booking and exists (select 1 from public.booking_items i where i.booking_id = v_booking);
  return null;
end $$;
drop trigger if exists os_items_total on public.booking_items;
create trigger os_items_total after insert or update or delete on public.booking_items
  for each row execute function public.os_booking_items_total();

create or replace function public.os_add_booking_item(
  p_booking_id uuid, p_kind public.os_item_kind, p_title text, p_qty int, p_price bigint,
  p_service_id uuid default null, p_package_id text default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_branch uuid; v_id uuid; v_total bigint; v_has boolean;
begin
  select branch_id, total into v_branch, v_total from public.bookings where id = p_booking_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('bookings', 'update', v_branch) then raise exception 'forbidden' using errcode = '42501'; end if;
  if coalesce(trim(p_title), '') = '' or p_price is null or p_price < 0 then raise exception 'bad_amount'; end if;
  -- First line on an old booking: keep its earlier sum as a line, so nothing is lost.
  select exists (select 1 from public.booking_items where booking_id = p_booking_id) into v_has;
  if not v_has and coalesce(v_total, 0) > 0 then
    insert into public.booking_items (booking_id, branch_id, kind, title, qty, price)
    select p_booking_id, v_branch, 'other', coalesce(nullif(trim(service), ''), 'Avvalgi summa'), 1, v_total
    from public.bookings where id = p_booking_id;
  end if;
  insert into public.booking_items (booking_id, branch_id, kind, title, qty, price, service_id, package_id)
  values (p_booking_id, v_branch, p_kind, trim(p_title), greatest(coalesce(p_qty, 1), 1), p_price, p_service_id, p_package_id)
  returning id into v_id;
  insert into public.booking_events (booking_id, kind, status, body, author, source)
  values (p_booking_id, 'comment', null, 'OS: qator qo''shildi — ' || trim(p_title),
          (select full_name from public.staff where id = auth.uid()), 'admin');
  return v_id;
end $$;

create or replace function public.os_remove_booking_item(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_booking uuid; v_branch uuid; v_title text;
begin
  select booking_id, branch_id, title into v_booking, v_branch, v_title from public.booking_items where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('bookings', 'update', v_branch) then raise exception 'forbidden' using errcode = '42501'; end if;
  delete from public.booking_items where id = p_id;
  -- The last line removed: the booking keeps a zero sum rather than an old one.
  if not exists (select 1 from public.booking_items where booking_id = v_booking) then
    update public.bookings set total = 0 where id = v_booking;
  end if;
  insert into public.booking_events (booking_id, kind, status, body, author, source)
  values (v_booking, 'comment', null, 'OS: qator olib tashlandi — ' || v_title,
          (select full_name from public.staff where id = auth.uid()), 'admin');
end $$;

-- ── Move or change a booking: time, length, room, specialists, guests, note, name ──
create or replace function public.os_update_booking(
  p_id uuid, p_starts_at timestamptz, p_minutes int, p_room_id uuid default null, p_staff_ids uuid[] default '{}',
  p_guests int default null, p_message text default null, p_name text default null, p_buffer_min int default 15
) returns void language plpgsql security definer set search_path = '' as $$
declare v_branch uuid; v_state public.os_booking_state; v_staff uuid;
  v_period tstzrange := tstzrange(p_starts_at, p_starts_at + make_interval(mins => p_minutes + p_buffer_min));
begin
  select branch_id, state into v_branch, v_state from public.bookings where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('bookings', 'update', v_branch) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_minutes is null or p_minutes <= 0 then raise exception 'bad_duration'; end if;
  if p_room_id is not null and not exists (select 1 from public.rooms where id = p_room_id and branch_id = v_branch) then
    raise exception 'booking_not_in_branch';
  end if;

  update public.bookings set starts_at = p_starts_at, ends_at = p_starts_at + make_interval(mins => p_minutes),
         guests = coalesce(greatest(p_guests, 1), guests), message = coalesce(p_message, message),
         name = coalesce(nullif(trim(p_name), ''), name)
  where id = p_id;

  delete from public.booking_resources where booking_id = p_id;
  if v_state not in ('cancelled', 'no_show') then
    begin
      if p_room_id is not null then
        insert into public.booking_resources (booking_id, branch_id, room_id, period) values (p_id, v_branch, p_room_id, v_period);
      end if;
      foreach v_staff in array coalesce(p_staff_ids, '{}') loop
        insert into public.booking_resources (booking_id, branch_id, staff_id, period) values (p_id, v_branch, v_staff, v_period);
      end loop;
    exception when exclusion_violation then
      raise exception 'slot_taken' using errcode = 'P0001';
    end;
  end if;

  insert into public.booking_events (booking_id, kind, status, body, author, source)
  values (p_id, 'comment', null,
          'OS: o''zgartirildi — ' || to_char(p_starts_at at time zone 'Asia/Tashkent', 'DD.MM HH24:MI') || ', ' || p_minutes || ' daq.',
          (select full_name from public.staff where id = auth.uid()), 'admin');
end $$;

-- ── New branch (owner only); hidden on the public site until it is switched on there ──
create or replace function public.os_add_branch(p_name text, p_phone text default null, p_address text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_slug text;
begin
  if not public.os_has_role('owner') then raise exception 'forbidden' using errcode = '42501'; end if;
  if coalesce(trim(p_name), '') = '' then raise exception 'name_required'; end if;
  v_slug := trim(both '-' from regexp_replace(lower(trim(p_name)), '[^a-z0-9]+', '-', 'g'));
  if v_slug = '' or exists (select 1 from public.branches where slug = v_slug) then
    v_slug := coalesce(nullif(v_slug, ''), 'filial') || '-' || substr(md5(random()::text), 1, 5);
  end if;
  insert into public.branches (slug, name, phone, address_ru, address_uz, address_en, active, order_index)
  values (v_slug, trim(p_name), nullif(trim(p_phone), ''), nullif(trim(p_address), ''), nullif(trim(p_address), ''), nullif(trim(p_address), ''),
          false, coalesce((select max(order_index) from public.branches), 0) + 1)
  returning id into v_id;
  insert into public.audit_log (table_name, row_id, action, actor, after)
  values ('branches', v_id::text, 'insert', auth.uid(), jsonb_build_object('name', trim(p_name)));
  return v_id;
end $$;

-- ── Client: second phone ──
alter table public.clients add column if not exists extra_phone text;

-- ── Access ──
alter table public.booking_items enable row level security;
drop policy if exists "os read" on public.booking_items;
create policy "os read" on public.booking_items for select to authenticated
  using (public.os_can_branch('bookings', 'read', branch_id) and branch_id in (select public.os_branch_ids()));
revoke all on public.booking_items from anon;
revoke insert, update, delete on public.booking_items from authenticated;
grant select on public.booking_items to authenticated;

revoke execute on function public.os_booking_items_total() from public, anon, authenticated;
revoke execute on function public.os_add_booking_item(uuid, public.os_item_kind, text, int, bigint, uuid, text) from public, anon;
revoke execute on function public.os_remove_booking_item(uuid) from public, anon;
revoke execute on function public.os_update_booking(uuid, timestamptz, int, uuid, uuid[], int, text, text, int) from public, anon;
revoke execute on function public.os_add_branch(text, text, text) from public, anon;
grant execute on function public.os_add_booking_item(uuid, public.os_item_kind, text, int, bigint, uuid, text) to authenticated, service_role;
grant execute on function public.os_remove_booking_item(uuid) to authenticated, service_role;
grant execute on function public.os_update_booking(uuid, timestamptz, int, uuid, uuid[], int, text, text, int) to authenticated, service_role;
grant execute on function public.os_add_branch(text, text, text) to authenticated, service_role;
