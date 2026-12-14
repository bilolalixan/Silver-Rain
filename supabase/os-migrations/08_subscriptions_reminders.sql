-- Silver Rain OS · 08: subscriptions (abonement) and client reminders.
-- Subscriptions: a "course" product sold to a client gives N sessions until a date; each booking can use one.
-- Reminders: templates, per-branch settings and a log. Everything is written in dry-run mode only:
-- nothing here sends a message; a sender is switched on later, on the owner's word.
-- Safe to run twice.

-- ── Subscription products: how many sessions and for how many days ──
alter table public.products add column if not exists sessions   int check (sessions is null or sessions between 1 and 500);
alter table public.products add column if not exists valid_days int check (valid_days is null or valid_days between 1 and 3650);
update public.products p set sessions = coalesce(p.sessions, nullif(substring(p.name from '(\d+)\s*$'), '')::int)
from public.product_categories c where c.id = p.category_id and c.kind = 'subscription' and p.sessions is null;

-- ── A subscription a client holds ──
create table if not exists public.client_subscriptions (
  id             uuid primary key default gen_random_uuid(),
  client_id      uuid not null references public.clients(id) on delete cascade,
  product_id     uuid references public.products(id) on delete set null,
  branch_id      uuid references public.branches(id),          -- null: any branch
  title          text not null,
  sessions_total int  not null check (sessions_total between 1 and 500),
  starts_on      date not null default (now() at time zone 'Asia/Tashkent')::date,
  expires_on     date,
  price          bigint not null default 0 check (price >= 0),
  booking_id     uuid references public.bookings(id) on delete set null,   -- the booking it was sold in, if any
  status         text not null default 'active' check (status in ('active', 'frozen', 'cancelled')),
  note           text,
  created_by     uuid default auth.uid(),
  created_at     timestamptz not null default now(),
  check (expires_on is null or expires_on >= starts_on)
);
create index if not exists client_subscriptions_client_idx on public.client_subscriptions (client_id);

create table if not exists public.subscription_uses (
  id              uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.client_subscriptions(id) on delete cascade,
  booking_id      uuid references public.bookings(id) on delete cascade,
  used_at         timestamptz not null default now(),
  note            text,
  created_by      uuid default auth.uid(),
  unique (subscription_id, booking_id)
);
create index if not exists subscription_uses_sub_idx on public.subscription_uses (subscription_id);

-- Sessions left and the state of each subscription, for lists and segments.
create or replace view public.client_subscriptions_v with (security_invoker = true) as
select s.*,
       (select count(*) from public.subscription_uses u where u.subscription_id = s.id)::int as sessions_used,
       s.sessions_total - (select count(*) from public.subscription_uses u where u.subscription_id = s.id)::int as sessions_left,
       case when s.status <> 'active' then s.status
            when s.expires_on is not null and s.expires_on < (now() at time zone 'Asia/Tashkent')::date then 'expired'
            when s.sessions_total <= (select count(*) from public.subscription_uses u where u.subscription_id = s.id) then 'used_up'
            else 'active' end as state
from public.client_subscriptions s;

-- Sell a subscription to a client. With a booking, the price also becomes a line of that booking.
create or replace function public.os_sell_subscription(
  p_client_id uuid, p_product_id uuid, p_branch_id uuid default null, p_starts_on date default null,
  p_price bigint default null, p_note text default null, p_booking_id uuid default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_p record; v_id uuid; v_start date := coalesce(p_starts_on, (now() at time zone 'Asia/Tashkent')::date); v_price bigint;
begin
  if not public.os_can('clients', 'update') then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_branch_id is not null and not public.os_can_branch('clients', 'update', p_branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  if not exists (select 1 from public.clients where id = p_client_id) then raise exception 'not_found'; end if;
  select p.name, p.price, p.sessions, p.valid_days into v_p
  from public.products p join public.product_categories c on c.id = p.category_id
  where p.id = p_product_id and p.active and c.kind = 'subscription';
  if not found then raise exception 'not_found'; end if;
  if v_p.sessions is null then raise exception 'sessions_required'; end if;
  v_price := coalesce(p_price, v_p.price);
  if v_price < 0 then raise exception 'bad_amount'; end if;
  if p_booking_id is not null and not exists (select 1 from public.bookings where id = p_booking_id and client_id = p_client_id) then
    raise exception 'not_found';
  end if;
  insert into public.client_subscriptions (client_id, product_id, branch_id, title, sessions_total, starts_on, expires_on, price, booking_id, note)
  values (p_client_id, p_product_id, p_branch_id, v_p.name, v_p.sessions, v_start,
          case when v_p.valid_days is null then null else v_start + v_p.valid_days - 1 end, v_price, p_booking_id, nullif(trim(p_note), ''))
  returning id into v_id;
  if p_booking_id is not null then
    perform public.os_add_booking_item(p_booking_id, 'other', v_p.name, 1, v_price, null, null, null);
  end if;
  insert into public.audit_log (table_name, row_id, action, actor, after)
  values ('client_subscriptions', v_id::text, 'insert', auth.uid(), jsonb_build_object('client', p_client_id, 'title', v_p.name, 'price', v_price));
  return v_id;
end $$;

-- Use one session for a booking of the same client.
create or replace function public.os_use_subscription(p_subscription_id uuid, p_booking_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_s record; v_b record; v_id uuid;
begin
  select * into v_s from public.client_subscriptions_v where id = p_subscription_id;
  if not found then raise exception 'not_found'; end if;
  select client_id, branch_id, state into v_b from public.bookings where id = p_booking_id;
  if not found or v_b.client_id is distinct from v_s.client_id then raise exception 'not_found'; end if;
  if not public.os_can_branch('bookings', 'update', v_b.branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  if v_b.state in ('cancelled', 'no_show') then raise exception 'booking_closed'; end if;
  if v_s.state <> 'active' then raise exception 'subscription_not_active'; end if;
  if v_s.branch_id is not null and v_s.branch_id is distinct from v_b.branch_id then raise exception 'booking_not_in_branch'; end if;
  insert into public.subscription_uses (subscription_id, booking_id) values (p_subscription_id, p_booking_id)
  on conflict (subscription_id, booking_id) do nothing returning id into v_id;
  if v_id is null then raise exception 'already_used'; end if;
  insert into public.booking_events (booking_id, kind, status, body, author, source)
  values (p_booking_id, 'comment', null, 'OS: abonementdan seans — ' || v_s.title || ' (qoldi ' || (v_s.sessions_left - 1) || ')',
          (select full_name from public.staff where id = auth.uid()), 'admin');
  return v_id;
end $$;

create or replace function public.os_unuse_subscription(p_use_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_booking uuid; v_branch uuid;
begin
  select u.booking_id, b.branch_id into v_booking, v_branch from public.subscription_uses u left join public.bookings b on b.id = u.booking_id where u.id = p_use_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('bookings', 'update', v_branch) then raise exception 'forbidden' using errcode = '42501'; end if;
  delete from public.subscription_uses where id = p_use_id;
  if v_booking is not null then
    insert into public.booking_events (booking_id, kind, status, body, author, source)
    values (v_booking, 'comment', null, 'OS: abonement seansi qaytarildi', (select full_name from public.staff where id = auth.uid()), 'admin');
  end if;
end $$;

-- Freeze, unfreeze or cancel a subscription, or move its end date.
create or replace function public.os_update_subscription(p_id uuid, p_status text, p_expires_on date default null, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.os_can('clients', 'update') then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_status not in ('active', 'frozen', 'cancelled') then raise exception 'bad_kind'; end if;
  update public.client_subscriptions set status = p_status, expires_on = coalesce(p_expires_on, expires_on), note = coalesce(nullif(trim(p_note), ''), note)
  where id = p_id;
  if not found then raise exception 'not_found'; end if;
end $$;

-- A cancelled booking gives its session back (a no-show keeps it used).
create or replace function public.os_bookings_subscription_release()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.state = 'cancelled' and old.state is distinct from new.state then
    delete from public.subscription_uses where booking_id = new.id;
  end if;
  return null;
end $$;
drop trigger if exists os_subscription_release on public.bookings;
create trigger os_subscription_release after update on public.bookings
  for each row execute function public.os_bookings_subscription_release();

-- ── Reminders ──
alter table public.clients add column if not exists telegram_chat_id text;   -- filled when a client starts the bot

create table if not exists public.reminder_settings (
  branch_id        uuid primary key references public.branches(id) on delete cascade,
  enabled          boolean not null default false,
  confirm_on       boolean not null default true,
  before_on        boolean not null default true,
  before_hours     int not null default 3 check (before_hours between 1 and 72),
  noshow_on        boolean not null default true,
  sub_on           boolean not null default true,
  sub_days_before  int not null default 7 check (sub_days_before between 1 and 60),
  sub_sessions_left int not null default 1 check (sub_sessions_left between 0 and 20),
  dry_run          boolean not null default true check (dry_run),   -- sending stays off until the owner switches it on in a later update
  updated_at       timestamptz not null default now()
);

create table if not exists public.reminder_templates (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null check (kind in ('confirm', 'before', 'noshow', 'sub_ending')),
  locale     text not null check (locale in ('uz', 'ru')),
  body       text not null check (length(body) between 1 and 1000),
  updated_at timestamptz not null default now(),
  unique (kind, locale)
);
insert into public.reminder_templates (kind, locale, body) values
  ('confirm', 'uz', 'Assalomu alaykum, {ism}! {filial}: {sana} kuni soat {vaqt} ga bron qilindi. {xizmat}. Savollar uchun: {telefon}'),
  ('confirm', 'ru', 'Здравствуйте, {ism}! {filial}: вы записаны на {sana} в {vaqt}. {xizmat}. Вопросы: {telefon}'),
  ('before', 'uz', '{ism}, eslatma: bugun soat {vaqt} {filial} filialida sizni kutamiz. Kela olmasangiz, {telefon} ga xabar bering.'),
  ('before', 'ru', '{ism}, напоминаем: сегодня в {vaqt} ждём вас в {filial}. Если планы изменились, сообщите по {telefon}.'),
  ('noshow', 'uz', '{ism}, bugun sizni ko''ra olmadik. Boshqa qulay vaqtga yozib qo''yamizmi? {telefon}'),
  ('noshow', 'ru', '{ism}, сегодня мы вас не дождались. Подобрать другое удобное время? {telefon}'),
  ('sub_ending', 'uz', '{ism}, "{abonement}" abonementingizda {qolgan} ta seans qoldi, muddati {muddat} gacha. Yozilish: {telefon}'),
  ('sub_ending', 'ru', '{ism}, по абонементу «{abonement}» осталось сеансов: {qolgan}, действует до {muddat}. Запись: {telefon}')
on conflict (kind, locale) do nothing;

create table if not exists public.reminder_log (
  id              uuid primary key default gen_random_uuid(),
  branch_id       uuid references public.branches(id),
  client_id       uuid references public.clients(id) on delete cascade,
  booking_id      uuid references public.bookings(id) on delete set null,
  subscription_id uuid references public.client_subscriptions(id) on delete set null,
  kind            text not null,
  channel         text not null check (channel in ('telegram', 'sms')),
  locale          text not null,
  body            text not null,
  status          text not null check (status in ('dry_run', 'sent', 'failed', 'skipped')),
  error           text,
  created_by      uuid default auth.uid(),
  created_at      timestamptz not null default now()
);
create index if not exists reminder_log_client_idx on public.reminder_log (client_id, created_at desc);
create index if not exists reminder_log_branch_idx on public.reminder_log (branch_id, created_at desc);

create or replace function public.os_set_reminder_settings(
  p_branch_id uuid, p_enabled boolean, p_confirm_on boolean, p_before_on boolean, p_before_hours int,
  p_noshow_on boolean, p_sub_on boolean, p_sub_days_before int, p_sub_sessions_left int
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.os_can_branch('settings', 'update', p_branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  insert into public.reminder_settings (branch_id, enabled, confirm_on, before_on, before_hours, noshow_on, sub_on, sub_days_before, sub_sessions_left, updated_at)
  values (p_branch_id, p_enabled, p_confirm_on, p_before_on, p_before_hours, p_noshow_on, p_sub_on, p_sub_days_before, p_sub_sessions_left, now())
  on conflict (branch_id) do update set enabled = excluded.enabled, confirm_on = excluded.confirm_on, before_on = excluded.before_on,
    before_hours = excluded.before_hours, noshow_on = excluded.noshow_on, sub_on = excluded.sub_on,
    sub_days_before = excluded.sub_days_before, sub_sessions_left = excluded.sub_sessions_left, updated_at = now();
end $$;

create or replace function public.os_set_reminder_template(p_kind text, p_locale text, p_body text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.os_has_role('owner') and not public.os_can('settings', 'update') then raise exception 'forbidden' using errcode = '42501'; end if;
  if coalesce(trim(p_body), '') = '' then raise exception 'name_required'; end if;
  update public.reminder_templates set body = trim(p_body), updated_at = now() where kind = p_kind and locale = p_locale;
  if not found then raise exception 'not_found'; end if;
end $$;

-- Works out which reminders are due now and writes them to the log as dry runs. Sends nothing.
create or replace function public.os_reminders_dry_run(p_branch_id uuid)
returns int language plpgsql security definer set search_path = '' as $$
declare v_set public.reminder_settings; v_branch record; v_n int := 0; r record; v_body text; v_loc text;
  v_today date := (now() at time zone 'Asia/Tashkent')::date;
begin
  if not public.os_can_branch('settings', 'update', p_branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  select * into v_set from public.reminder_settings where branch_id = p_branch_id;
  if not found then v_set := row(p_branch_id, false, true, true, 3, true, true, 7, 1, true, now())::public.reminder_settings; end if;
  select name, phone into v_branch from public.branches where id = p_branch_id;

  for r in
    -- booking confirmations (made in the last day), reminders before the visit, no-show follow-ups
    select 'confirm' as kind, b.id as booking_id, null::uuid as subscription_id, b.client_id, b.starts_at, b.service, null::text as sub_title, null::int as left_n, null::date as until
    from public.bookings b where v_set.confirm_on and b.branch_id = p_branch_id and b.client_id is not null and b.state = 'confirmed'
      and b.created_at > now() - interval '1 day' and b.starts_at > now()
    union all
    select 'before', b.id, null, b.client_id, b.starts_at, b.service, null, null, null
    from public.bookings b where v_set.before_on and b.branch_id = p_branch_id and b.client_id is not null and b.state = 'confirmed'
      and b.starts_at > now() and b.starts_at <= now() + make_interval(hours => v_set.before_hours)
    union all
    select 'noshow', b.id, null, b.client_id, b.starts_at, b.service, null, null, null
    from public.bookings b where v_set.noshow_on and b.branch_id = p_branch_id and b.client_id is not null and b.state = 'no_show'
      and b.starts_at > now() - interval '3 days'
    union all
    select 'sub_ending', null, s.id, s.client_id, null, null, s.title, s.sessions_left, s.expires_on
    from public.client_subscriptions_v s where v_set.sub_on and s.state = 'active' and (s.branch_id = p_branch_id or s.branch_id is null)
      and (s.sessions_left <= v_set.sub_sessions_left or (s.expires_on is not null and s.expires_on <= v_today + v_set.sub_days_before))
  loop
    if r.booking_id is not null and exists (select 1 from public.reminder_log l where l.booking_id = r.booking_id and l.kind = r.kind) then continue; end if;
    if r.subscription_id is not null and exists (select 1 from public.reminder_log l where l.subscription_id = r.subscription_id and l.kind = r.kind and l.created_at > now() - interval '7 days') then continue; end if;
    select case when c.locale = 'ru' then 'ru' else 'uz' end into v_loc from public.clients c where c.id = r.client_id;
    select t.body into v_body from public.reminder_templates t where t.kind = r.kind and t.locale = v_loc;
    v_body := replace(replace(replace(replace(replace(replace(replace(replace(replace(coalesce(v_body, ''),
      '{ism}', coalesce(nullif(split_part((select full_name from public.clients where id = r.client_id), ' ', 1), ''), 'Mehmon')),
      '{sana}', coalesce(to_char(r.starts_at at time zone 'Asia/Tashkent', 'DD.MM.YYYY'), '')),
      '{vaqt}', coalesce(to_char(r.starts_at at time zone 'Asia/Tashkent', 'HH24:MI'), '')),
      '{filial}', coalesce(v_branch.name, '')),
      '{xizmat}', coalesce(r.service, '')),
      '{telefon}', coalesce(nullif(v_branch.phone, ''), '')),
      '{abonement}', coalesce(r.sub_title, '')),
      '{qolgan}', coalesce(r.left_n::text, '')),
      '{muddat}', coalesce(to_char(r.until, 'DD.MM.YYYY'), '—'));
    v_body := trim(regexp_replace(regexp_replace(v_body, '\.\s*\.', '.', 'g'), '\s{2,}', ' ', 'g'));   -- tidy empty fields
    insert into public.reminder_log (branch_id, client_id, booking_id, subscription_id, kind, channel, locale, body, status)
    values (p_branch_id, r.client_id, r.booking_id, r.subscription_id, r.kind,
            case when (select telegram_chat_id from public.clients where id = r.client_id) is not null then 'telegram' else 'sms' end,
            v_loc, v_body, 'dry_run');
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;

-- ── Access ──
alter table public.client_subscriptions enable row level security;
alter table public.subscription_uses enable row level security;
alter table public.reminder_settings enable row level security;
alter table public.reminder_templates enable row level security;
alter table public.reminder_log enable row level security;
drop policy if exists "os read" on public.client_subscriptions;
create policy "os read" on public.client_subscriptions for select to authenticated using (public.os_can('clients', 'read'));
drop policy if exists "os read" on public.subscription_uses;
create policy "os read" on public.subscription_uses for select to authenticated using (public.os_can('clients', 'read'));
drop policy if exists "os read" on public.reminder_settings;
create policy "os read" on public.reminder_settings for select to authenticated using (public.os_can_branch('settings', 'read', branch_id));
drop policy if exists "os read" on public.reminder_templates;
create policy "os read" on public.reminder_templates for select to authenticated using (public.os_is_staff());
drop policy if exists "os read" on public.reminder_log;
create policy "os read" on public.reminder_log for select to authenticated using (public.os_can('clients', 'read'));
revoke all on public.client_subscriptions, public.subscription_uses, public.reminder_settings, public.reminder_templates, public.reminder_log from anon;
revoke insert, update, delete on public.client_subscriptions, public.subscription_uses, public.reminder_settings, public.reminder_templates, public.reminder_log from authenticated;
grant select on public.client_subscriptions, public.subscription_uses, public.reminder_settings, public.reminder_templates, public.reminder_log to authenticated;
revoke all on public.client_subscriptions_v from anon;
grant select on public.client_subscriptions_v to authenticated;

revoke execute on function public.os_bookings_subscription_release() from public, anon, authenticated;
revoke execute on function public.os_sell_subscription(uuid, uuid, uuid, date, bigint, text, uuid) from public, anon;
revoke execute on function public.os_use_subscription(uuid, uuid) from public, anon;
revoke execute on function public.os_unuse_subscription(uuid) from public, anon;
revoke execute on function public.os_update_subscription(uuid, text, date, text) from public, anon;
revoke execute on function public.os_set_reminder_settings(uuid, boolean, boolean, boolean, int, boolean, boolean, int, int) from public, anon;
revoke execute on function public.os_set_reminder_template(text, text, text) from public, anon;
revoke execute on function public.os_reminders_dry_run(uuid) from public, anon;
grant execute on function public.os_sell_subscription(uuid, uuid, uuid, date, bigint, text, uuid) to authenticated, service_role;
grant execute on function public.os_use_subscription(uuid, uuid) to authenticated, service_role;
grant execute on function public.os_unuse_subscription(uuid) to authenticated, service_role;
grant execute on function public.os_update_subscription(uuid, text, date, text) to authenticated, service_role;
grant execute on function public.os_set_reminder_settings(uuid, boolean, boolean, boolean, int, boolean, boolean, int, int) to authenticated, service_role;
grant execute on function public.os_set_reminder_template(text, text, text) to authenticated, service_role;
grant execute on function public.os_reminders_dry_run(uuid) to authenticated, service_role;
