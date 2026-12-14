-- Silver Rain OS · 07: the new-booking flow and the client card of the system in use.
-- Empty bookings, several zones per booking, the staff member who took it, client confirmation,
-- booking for another visitor, card guarantee, visit reminders flag, repeat series, a payment policy per branch,
-- and the client card fields (email, gender, importance class, card number, discount, online-booking block,
-- category, photo). Safe to run twice; the old calls keep working.

alter table public.clients  add column if not exists email text;
alter table public.clients  add column if not exists gender       text;
alter table public.clients  add column if not exists importance   text;
alter table public.clients  add column if not exists card_number  text;
alter table public.clients  add column if not exists discount     numeric(5,2) not null default 0;
alter table public.clients  add column if not exists block_online boolean not null default false;
alter table public.clients  add column if not exists category     text;
alter table public.clients  add column if not exists photo        text;   -- small JPEG as a data URL, resized in the browser
do $$ begin
  alter table public.clients add constraint clients_gender_check check (gender is null or gender in ('male', 'female'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.clients add constraint clients_importance_check check (importance is null or importance in ('a', 'b', 'c'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.clients add constraint clients_discount_check check (discount between 0 and 100);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.clients add constraint clients_photo_check check (photo is null or (photo like 'data:image/%' and length(photo) < 400000));
exception when duplicate_object then null; end $$;
create unique index if not exists clients_card_number_key on public.clients (card_number) where card_number is not null and card_number <> '';
alter table public.bookings add column if not exists responsible_id   uuid references public.staff(id) on delete set null;
alter table public.bookings add column if not exists client_confirmed boolean not null default false;
alter table public.bookings add column if not exists visitor_name     text;
alter table public.bookings add column if not exists visitor_phone    text;
alter table public.bookings add column if not exists card_guarantee   boolean not null default false;
alter table public.bookings add column if not exists remind           boolean not null default false;
alter table public.bookings add column if not exists series_id        uuid;
alter table public.branches add column if not exists payment_policy   jsonb not null default '{}'::jsonb;

-- ── Create a booking: same as before, plus the new fields. An empty booking (no phone) holds the slot. ──
drop function if exists public.os_create_booking(uuid, text, text, timestamptz, int, uuid, uuid[], text, uuid, text, int, bigint, text, text, int, uuid);
create or replace function public.os_create_booking(
  p_branch_id uuid, p_phone text, p_name text, p_starts_at timestamptz, p_minutes int,
  p_room_id uuid default null, p_staff_ids uuid[] default '{}', p_service text default null, p_service_id uuid default null,
  p_package_id text default null, p_guests int default 1, p_total bigint default 0, p_source text default 'call',
  p_message text default null, p_buffer_min int default 15, p_lead_id uuid default null,
  p_extra_room_ids uuid[] default '{}', p_responsible_id uuid default null, p_client_confirmed boolean default false,
  p_email text default null, p_visitor_name text default null, p_visitor_phone text default null,
  p_card_guarantee boolean default false, p_remind boolean default false, p_series_id uuid default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid; v_client uuid; v_staff uuid; v_room uuid; v_phone text := public.os_normalize_phone(p_phone);
  v_rooms uuid[] := array(select distinct x from unnest(array[p_room_id] || coalesce(p_extra_room_ids, '{}')) x where x is not null);
  v_period tstzrange := tstzrange(p_starts_at, p_starts_at + make_interval(mins => p_minutes + greatest(coalesce(p_buffer_min, 15), 0)));
begin
  if not public.os_can_branch('bookings', 'create', p_branch_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_minutes is null or p_minutes <= 0 then raise exception 'bad_duration'; end if;
  if v_phone is not null then
    v_client := public.os_upsert_client(p_phone, p_name, p_source);
    if v_client is null then raise exception 'bad_phone'; end if;
    if nullif(trim(p_email), '') is not null then
      update public.clients set email = trim(p_email) where id = v_client and coalesce(email, '') = '';
    end if;
  end if;
  if p_responsible_id is not null and not exists (select 1 from public.staff where id = p_responsible_id and active) then
    raise exception 'not_found';
  end if;

  insert into public.bookings (name, phone, service, message, branch_id, client_id, starts_at, ends_at,
                               state, source, guests, total, service_id, package_id, created_by,
                               responsible_id, client_confirmed, visitor_name, visitor_phone, card_guarantee, remind, series_id)
  values (coalesce(nullif(trim(p_name), ''), case when v_phone is null then 'Bo''sh bron' else 'Mijoz' end),
          coalesce(v_phone, ''), p_service, p_message,
          p_branch_id, v_client, p_starts_at, p_starts_at + make_interval(mins => p_minutes),
          'confirmed', p_source, greatest(p_guests, 1), greatest(p_total, 0), p_service_id, p_package_id, auth.uid(),
          coalesce(p_responsible_id, auth.uid()), coalesce(p_client_confirmed, false),
          nullif(trim(p_visitor_name), ''), public.os_normalize_phone(p_visitor_phone),
          coalesce(p_card_guarantee, false), coalesce(p_remind, false), p_series_id)
  returning id into v_id;

  begin
    foreach v_room in array v_rooms loop
      if not exists (select 1 from public.rooms where id = v_room and branch_id = p_branch_id) then
        raise exception 'booking_not_in_branch';
      end if;
      insert into public.booking_resources (booking_id, branch_id, room_id, period) values (v_id, p_branch_id, v_room, v_period);
    end loop;
    foreach v_staff in array coalesce(p_staff_ids, '{}') loop
      insert into public.booking_resources (booking_id, branch_id, staff_id, period) values (v_id, p_branch_id, v_staff, v_period);
    end loop;
  exception when exclusion_violation then
    raise exception 'slot_taken' using errcode = 'P0001';
  end;
  return v_id;
end $$;

-- ── Change a booking: one more list of extra zones (the form sends all of them); the old call still works. ──
drop function if exists public.os_update_booking(uuid, timestamptz, int, uuid, uuid[], int, text, text, int);
create or replace function public.os_update_booking(
  p_id uuid, p_starts_at timestamptz, p_minutes int, p_room_id uuid default null, p_staff_ids uuid[] default '{}',
  p_guests int default null, p_message text default null, p_name text default null, p_buffer_min int default 15,
  p_extra_room_ids uuid[] default null, p_phone text default null
) returns void language plpgsql security definer set search_path = '' as $$
declare v_branch uuid; v_state public.os_booking_state; v_staff uuid; v_room uuid; v_extra uuid[];  -- every zone of the booking
  v_client uuid; v_has_client boolean;
  v_period tstzrange := tstzrange(p_starts_at, p_starts_at + make_interval(mins => p_minutes + p_buffer_min));
begin
  select branch_id, state, client_id is not null into v_branch, v_state, v_has_client from public.bookings where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('bookings', 'update', v_branch) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_minutes is null or p_minutes <= 0 then raise exception 'bad_duration'; end if;
  -- An empty booking gets its client later.
  if not v_has_client and public.os_normalize_phone(p_phone) is not null then
    v_client := public.os_upsert_client(p_phone, p_name, 'call');
    if v_client is null then raise exception 'bad_phone'; end if;
    update public.bookings set client_id = v_client, phone = public.os_normalize_phone(p_phone) where id = p_id;
  end if;
  v_extra := array(select distinct x from unnest(array[p_room_id] || coalesce(p_extra_room_ids, '{}')) x where x is not null);
  foreach v_room in array v_extra loop
    if not exists (select 1 from public.rooms where id = v_room and branch_id = v_branch) then raise exception 'booking_not_in_branch'; end if;
  end loop;

  update public.bookings set starts_at = p_starts_at, ends_at = p_starts_at + make_interval(mins => p_minutes),
         guests = coalesce(greatest(p_guests, 1), guests), message = coalesce(p_message, message),
         name = coalesce(nullif(trim(p_name), ''), name)
  where id = p_id;

  delete from public.booking_resources where booking_id = p_id;
  if v_state not in ('cancelled', 'no_show') then
    begin
      foreach v_room in array v_extra loop
        insert into public.booking_resources (booking_id, branch_id, room_id, period) values (p_id, v_branch, v_room, v_period);
      end loop;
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

-- ── The client said yes (or took it back) ──
create or replace function public.os_set_client_confirmed(p_id uuid, p_value boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_branch uuid;
begin
  select branch_id into v_branch from public.bookings where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('bookings', 'update', v_branch) then raise exception 'forbidden' using errcode = '42501'; end if;
  update public.bookings set client_confirmed = coalesce(p_value, false) where id = p_id;
  insert into public.booking_events (booking_id, kind, status, body, author, source)
  values (p_id, 'comment', null, case when p_value then 'OS: mijoz tasdiqladi' else 'OS: mijoz tasdig''i olib tashlandi' end,
          (select full_name from public.staff where id = auth.uid()), 'admin');
end $$;

-- ── Payment policy of a branch: {"mode": "none"|"deposit"|"card", "deposit": 500000, "note": "..."} ──
create or replace function public.os_set_payment_policy(p_branch_id uuid, p_mode text, p_deposit bigint default 0, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.os_can_branch('settings', 'update', p_branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_mode not in ('none', 'deposit', 'card') then raise exception 'bad_kind'; end if;
  if p_deposit is null or p_deposit < 0 then raise exception 'bad_amount'; end if;
  update public.branches set payment_policy = jsonb_build_object('mode', p_mode, 'deposit', p_deposit, 'note', nullif(trim(p_note), ''))
  where id = p_branch_id;
  insert into public.audit_log (table_name, row_id, action, actor, after)
  values ('branches', p_branch_id::text, 'update', auth.uid(), jsonb_build_object('payment_policy', p_mode, 'deposit', p_deposit));
end $$;

-- A site booking from a client who is barred from booking online gets a warning on the booking.
-- (The site form itself is not changed here; the desk sees the warning and decides.)
create or replace function public.os_booking_online_block()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.source = 'site' and new.client_id is not null
     and exists (select 1 from public.clients where id = new.client_id and block_online) then
    insert into public.booking_events (booking_id, kind, status, body, author, source)
    values (new.id, 'comment', null, 'Diqqat: bu mijozga onlayn yozilish taqiqlangan', 'OS', 'admin');
  end if;
  return null;
end $$;
drop trigger if exists os_online_block on public.bookings;
create trigger os_online_block after insert on public.bookings
  for each row execute function public.os_booking_online_block();
revoke execute on function public.os_booking_online_block() from public, anon, authenticated;

-- Staff names for the "who took it" picker of a branch.
create or replace function public.os_branch_staff(p_branch_id uuid)
returns table (id uuid, full_name text) language sql stable security definer set search_path = '' as $$
  select distinct s.id, s.full_name from public.staff s
  join public.staff_roles r on r.staff_id = s.id
  where s.active and (r.branch_id = p_branch_id or r.branch_id is null)
    and public.os_can_branch('bookings', 'create', p_branch_id)
  order by s.full_name;
$$;

-- ── Access ──
revoke execute on function public.os_create_booking(uuid, text, text, timestamptz, int, uuid, uuid[], text, uuid, text, int, bigint, text, text, int, uuid, uuid[], uuid, boolean, text, text, text, boolean, boolean, uuid) from public, anon;
grant  execute on function public.os_create_booking(uuid, text, text, timestamptz, int, uuid, uuid[], text, uuid, text, int, bigint, text, text, int, uuid, uuid[], uuid, boolean, text, text, text, boolean, boolean, uuid) to authenticated, service_role;
revoke execute on function public.os_update_booking(uuid, timestamptz, int, uuid, uuid[], int, text, text, int, uuid[], text) from public, anon;
grant  execute on function public.os_update_booking(uuid, timestamptz, int, uuid, uuid[], int, text, text, int, uuid[], text) to authenticated, service_role;
revoke execute on function public.os_set_client_confirmed(uuid, boolean) from public, anon;
grant  execute on function public.os_set_client_confirmed(uuid, boolean) to authenticated, service_role;
revoke execute on function public.os_set_payment_policy(uuid, text, bigint, text) from public, anon;
grant  execute on function public.os_set_payment_policy(uuid, text, bigint, text) to authenticated, service_role;
revoke execute on function public.os_branch_staff(uuid) from public, anon;
grant  execute on function public.os_branch_staff(uuid) to authenticated, service_role;
