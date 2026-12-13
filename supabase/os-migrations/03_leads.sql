-- Silver Rain OS · 03 — leads: every enquiry in one list, none forgotten.
--
-- Sources: the site form (automatic, from bookings), Telegram and Instagram
-- (through /api/os/leads with a secret key, e.g. from ChatPlace), and calls
-- (the operator adds them in one click). A lead nobody answered for 15
-- minutes is flagged and sent to the manager's Telegram once.

do $$ begin
  create type public.os_lead_status as enum ('new','contacted','offered','booked','lost');
exception when duplicate_object then null; end $$;

create table if not exists public.leads (
  id                uuid primary key default gen_random_uuid(),
  branch_id         uuid references public.branches(id),
  client_id         uuid references public.clients(id),
  name              text not null default '',
  phone             text,
  source            text not null default 'other'
                    check (source in ('site','telegram','instagram','call','walk_in','whatsapp','other')),
  channel_ref       text,                  -- chat / conversation id in the source app
  message           text,
  status            public.os_lead_status not null default 'new',
  lost_reason       text,
  assigned_to       uuid references public.staff(id) on delete set null,
  booking_id        uuid references public.bookings(id) on delete set null,
  utm               jsonb not null default '{}'::jsonb,
  first_response_at timestamptz,           -- when someone first answered
  alerted_at        timestamptz,           -- when the "unanswered" alert went out
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists leads_status_idx on public.leads (status, created_at desc);
create index if not exists leads_unanswered_idx on public.leads (created_at) where first_response_at is null;
create unique index if not exists leads_booking_unique on public.leads (booking_id) where booking_id is not null;

create table if not exists public.lead_events (
  id          uuid primary key default gen_random_uuid(),
  lead_id     uuid not null references public.leads(id) on delete cascade,
  kind        text not null check (kind in ('status','note','call')),
  status      public.os_lead_status,
  body        text,
  created_by  uuid references public.staff(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists lead_events_lead_idx on public.lead_events (lead_id, created_at);

-- Every site booking request also lands in the leads list (needs an answer).
create or replace function public.os_lead_from_booking()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.source = 'site' then
    begin
      insert into public.leads (branch_id, client_id, name, phone, source, message, booking_id)
      values (new.branch_id, new.client_id, coalesce(new.name, ''), public.os_normalize_phone(new.phone), 'site',
              concat_ws(' · ', new.service, nullif(concat_ws(' ', new.date, new.time), ''), new.message), new.id)
      on conflict do nothing;
    exception when others then null;   -- never fail the site's booking
    end;
  end if;
  return new;
end $$;
drop trigger if exists os_lead on public.bookings;
create trigger os_lead after insert on public.bookings
  for each row execute function public.os_lead_from_booking();

-- A site booking confirmed (in OS or by the Telegram button) counts as an answer.
create or replace function public.os_lead_follow_booking()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.state is distinct from old.state then
    update public.leads l
       set status = case when new.state in ('cancelled','no_show') then 'lost'::public.os_lead_status
                         when new.state = 'requested' then l.status else 'booked' end,
           lost_reason = case when new.state in ('cancelled','no_show') then coalesce(l.lost_reason, 'Bron bekor qilindi') else l.lost_reason end,
           first_response_at = coalesce(l.first_response_at, case when new.state <> 'requested' then now() end),
           updated_at = now()
     where l.booking_id = new.id;
  end if;
  return new;
end $$;
drop trigger if exists os_lead_follow on public.bookings;
create trigger os_lead_follow after update on public.bookings
  for each row execute function public.os_lead_follow_booking();

create or replace function public.os_leads_touch()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists touch on public.leads;
create trigger touch before update on public.leads for each row execute function public.os_leads_touch();
drop trigger if exists audit on public.leads;
create trigger audit after insert or update or delete on public.leads
  for each row execute function public.os_audit();

-- Add a lead (operator: a call; the webhook: Telegram / Instagram).
create or replace function public.os_add_lead(
  p_name text, p_phone text, p_source text, p_message text default null,
  p_branch_id uuid default null, p_channel_ref text default null, p_utm jsonb default '{}'::jsonb
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_client uuid; v_staff uuid := auth.uid();
begin
  -- Staff need leads:create; the server's webhook calls this with the service role (no auth.uid()).
  if v_staff is not null and not public.os_can_branch('leads', 'create', p_branch_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if public.os_normalize_phone(p_phone) is not null then
    v_client := public.os_upsert_client(p_phone, p_name, p_source);
  end if;
  insert into public.leads (branch_id, client_id, name, phone, source, channel_ref, message, utm, assigned_to,
                            first_response_at, status)
  values (p_branch_id, v_client, coalesce(trim(p_name), ''), public.os_normalize_phone(p_phone), p_source,
          p_channel_ref, p_message, coalesce(p_utm, '{}'::jsonb), v_staff,
          -- an operator writing down a call is already talking to the client
          case when p_source in ('call','walk_in') and v_staff is not null then now() end,
          case when p_source in ('call','walk_in') and v_staff is not null then 'contacted'::public.os_lead_status else 'new' end)
  returning id into v_id;
  return v_id;
end $$;

-- Move a lead along: contacted / offered / booked / lost (lost needs a reason).
create or replace function public.os_set_lead_status(p_id uuid, p_status public.os_lead_status, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_branch uuid;
begin
  select branch_id into v_branch from public.leads where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('leads', 'update', v_branch) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_status = 'lost' and coalesce(trim(p_note), '') = '' then raise exception 'reason_required'; end if;
  update public.leads
     set status = p_status,
         lost_reason = case when p_status = 'lost' then p_note else lost_reason end,
         first_response_at = coalesce(first_response_at, case when p_status <> 'new' then now() end),
         assigned_to = coalesce(assigned_to, auth.uid())
   where id = p_id;
  insert into public.lead_events (lead_id, kind, status, body, created_by)
  values (p_id, 'status', p_status, nullif(trim(p_note), ''), auth.uid());
end $$;

-- A lead that turned into a booking in the OS.
create or replace function public.os_link_lead_booking(p_lead_id uuid, p_booking_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_branch uuid;
begin
  select branch_id into v_branch from public.bookings where id = p_booking_id;
  if not public.os_can_branch('leads', 'update', v_branch) then raise exception 'forbidden' using errcode = '42501'; end if;
  update public.leads
     set booking_id = p_booking_id, status = 'booked', branch_id = coalesce(branch_id, v_branch),
         first_response_at = coalesce(first_response_at, now()), assigned_to = coalesce(assigned_to, auth.uid())
   where id = p_lead_id and booking_id is null;
  insert into public.lead_events (lead_id, kind, status, body, created_by)
  values (p_lead_id, 'status', 'booked', 'Bron yaratildi', auth.uid());
end $$;

-- Leads still unanswered after p_minutes that have not been alerted yet.
-- Marks them alerted and returns them, so each one is sent only once.
create or replace function public.os_take_overdue_leads(p_minutes int default 15)
returns setof public.leads language sql security definer set search_path = '' as $$
  update public.leads set alerted_at = now()
   where first_response_at is null and status = 'new' and alerted_at is null
     and created_at < now() - make_interval(mins => p_minutes)
     and created_at > now() - interval '2 days'      -- old backlog is not re-announced
  returning *;
$$;

-- ── Row Level Security ─────────────────────────────────────────────────────
alter table public.leads       enable row level security;
alter table public.lead_events enable row level security;
revoke all on public.leads, public.lead_events from anon;
revoke insert, update, delete on public.leads, public.lead_events from authenticated;  -- writes go through the functions

drop policy if exists "os read" on public.leads;
create policy "os read" on public.leads for select to authenticated
  using (public.os_can('leads', 'read')
         and (branch_id is null or branch_id in (select public.os_branch_ids())));

drop policy if exists "os read" on public.lead_events;
create policy "os read" on public.lead_events for select to authenticated
  using (exists (select 1 from public.leads l where l.id = lead_id));

-- Functions: only signed-in staff (their own checks apply) and the server.
revoke execute on function public.os_add_lead(text, text, text, text, uuid, text, jsonb) from public, anon;
grant execute on function public.os_add_lead(text, text, text, text, uuid, text, jsonb) to authenticated, service_role;
revoke execute on function public.os_set_lead_status(uuid, public.os_lead_status, text) from public, anon;
grant execute on function public.os_set_lead_status(uuid, public.os_lead_status, text) to authenticated, service_role;
revoke execute on function public.os_lead_from_booking() from public, anon;
grant execute on function public.os_lead_from_booking() to authenticated, service_role;
revoke execute on function public.os_lead_follow_booking() from public, anon;
grant execute on function public.os_lead_follow_booking() to authenticated, service_role;
revoke execute on function public.os_take_overdue_leads(int) from public, anon, authenticated;
grant execute on function public.os_take_overdue_leads(int) to service_role;
revoke execute on function public.os_link_lead_booking(uuid, uuid) from public, anon;
grant execute on function public.os_link_lead_booking(uuid, uuid) to authenticated, service_role;
