-- Silver Rain OS · 09 — leads pipeline and Call Center.
--
-- Leads: an owner (manager), the next step and when it is due, notes, and one
-- lead per person: a repeat message from the same phone or chat is added to the
-- open lead instead of making a new one.
-- Call Center: every call (in or out, length, result, recording link), the
-- calls of one lead or client, and short call scripts for operators.
-- Telephony and Instagram/Telegram intake write through os_ingest_call and
-- os_add_lead with the service role; nothing here sends anything to anyone.

-- ── Leads: owner, next step, activity ──────────────────────────────────────
alter table public.leads add column if not exists next_action_at   timestamptz;
alter table public.leads add column if not exists next_action      text;
alter table public.leads add column if not exists channel          text;
alter table public.leads add column if not exists repeat_count     int not null default 0;
alter table public.leads add column if not exists last_activity_at timestamptz;
do $$ begin
  alter table public.leads add constraint leads_channel_check
    check (channel is null or channel in ('dm','comment','form','call','message','other'));
exception when duplicate_object then null; end $$;
create index if not exists leads_next_action_idx on public.leads (next_action_at)
  where next_action_at is not null and status in ('new','contacted','offered');
create index if not exists leads_phone_idx on public.leads (phone) where phone is not null;
create index if not exists leads_assigned_idx on public.leads (assigned_to, status);

alter table public.lead_events drop constraint if exists lead_events_kind_check;
alter table public.lead_events add constraint lead_events_kind_check
  check (kind in ('status','note','call','followup','assign','edit','repeat'));

-- Add a lead. A new message from a phone or chat that already has an open lead
-- (last 30 days) goes onto that lead as "wrote again" and returns its id.
drop function if exists public.os_add_lead(text, text, text, text, uuid, text, jsonb);
create or replace function public.os_add_lead(
  p_name text, p_phone text, p_source text, p_message text default null,
  p_branch_id uuid default null, p_channel_ref text default null, p_utm jsonb default '{}'::jsonb,
  p_channel text default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid; v_client uuid; v_staff uuid := auth.uid();
  v_phone text := public.os_normalize_phone(p_phone);
  v_ref text := nullif(trim(p_channel_ref), '');
  v_talking boolean := p_source in ('call','walk_in') and auth.uid() is not null;
begin
  if v_staff is not null and not public.os_can_branch('leads', 'create', p_branch_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_phone is not null and length(v_phone) < 7 then v_phone := null; end if;

  select l.id into v_id from public.leads l
   where l.status in ('new','contacted','offered') and l.created_at > now() - interval '30 days'
     and ((v_phone is not null and l.phone = v_phone)
          or (v_ref is not null and l.source = p_source and l.channel_ref = v_ref))
   order by (v_phone is not null and l.phone = v_phone) desc, l.created_at desc limit 1;

  if v_id is not null then
    -- A chat that later shares its phone: the lead gets the phone and a client card.
    if v_phone is not null then
      update public.leads
         set phone = v_phone, client_id = coalesce(client_id, public.os_upsert_client(v_phone, p_name, p_source))
       where id = v_id and phone is null;
    end if;
    update public.leads
       set repeat_count = repeat_count + 1, last_activity_at = now(),
           message = coalesce(message, p_message),
           name = case when name = '' then coalesce(trim(p_name), '') else name end,
           branch_id = coalesce(branch_id, p_branch_id),
           first_response_at = coalesce(first_response_at, case when v_talking then now() end),
           status = case when v_talking and status = 'new' then 'contacted'::public.os_lead_status else status end,
           assigned_to = coalesce(assigned_to, v_staff)
     where id = v_id;
    insert into public.lead_events (lead_id, kind, body, created_by)
    values (v_id, 'repeat', concat_ws(': ', p_source, nullif(trim(p_message), '')), v_staff);
    return v_id;
  end if;

  if v_phone is not null then
    v_client := public.os_upsert_client(v_phone, p_name, p_source);
  end if;
  insert into public.leads (branch_id, client_id, name, phone, source, channel, channel_ref, message, utm, assigned_to,
                            first_response_at, status, last_activity_at)
  values (p_branch_id, v_client, coalesce(trim(p_name), ''), v_phone, p_source, p_channel,
          v_ref, p_message, coalesce(p_utm, '{}'::jsonb), v_staff,
          case when v_talking then now() end,
          case when v_talking then 'contacted'::public.os_lead_status else 'new' end, now())
  returning id into v_id;
  return v_id;
end $$;

-- Change a lead's name, phone, branch, request or channel. A new phone also
-- makes (or finds) the client card.
create or replace function public.os_update_lead(
  p_id uuid, p_name text, p_phone text, p_branch_id uuid, p_message text, p_channel text default null
) returns void language plpgsql security definer set search_path = '' as $$
declare v_old public.leads; v_phone text := public.os_normalize_phone(p_phone); v_client uuid;
begin
  select * into v_old from public.leads where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('leads', 'update', v_old.branch_id)
     or (p_branch_id is not null and not public.os_can_branch('leads', 'update', p_branch_id)) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_phone is not null and length(v_phone) < 7 then raise exception 'bad_phone'; end if;
  v_client := v_old.client_id;
  if v_phone is not null and v_phone is distinct from v_old.phone then
    v_client := public.os_upsert_client(v_phone, p_name, v_old.source);
  end if;
  update public.leads
     set name = coalesce(trim(p_name), ''), phone = v_phone, client_id = v_client,
         branch_id = p_branch_id, message = nullif(trim(p_message), ''),
         channel = nullif(p_channel, ''), last_activity_at = now()
   where id = p_id;
  insert into public.lead_events (lead_id, kind, body, created_by) values (p_id, 'edit', 'Ma''lumotlar o''zgartirildi', auth.uid());
end $$;

-- Give a lead to a staff member (null = nobody).
create or replace function public.os_assign_lead(p_id uuid, p_staff_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_branch uuid; v_name text;
begin
  select branch_id into v_branch from public.leads where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('leads', 'update', v_branch) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_staff_id is not null then
    select full_name into v_name from public.staff where id = p_staff_id and active;
    if not found then raise exception 'not_found'; end if;
  end if;
  update public.leads set assigned_to = p_staff_id, last_activity_at = now() where id = p_id;
  insert into public.lead_events (lead_id, kind, body, created_by)
  values (p_id, 'assign', coalesce(v_name, 'Mas''ul olib tashlandi'), auth.uid());
end $$;

-- Next step and when (null time = no step).
create or replace function public.os_set_lead_followup(p_id uuid, p_at timestamptz, p_what text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_branch uuid;
begin
  select branch_id into v_branch from public.leads where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('leads', 'update', v_branch) then raise exception 'forbidden' using errcode = '42501'; end if;
  update public.leads
     set next_action_at = p_at,
         next_action = case when p_at is null then null else coalesce(nullif(trim(p_what), ''), 'Qayta bog''lanish') end,
         assigned_to = coalesce(assigned_to, auth.uid()), last_activity_at = now()
   where id = p_id;
  insert into public.lead_events (lead_id, kind, body, created_by)
  values (p_id, 'followup',
          case when p_at is null then 'Keyingi qadam olib tashlandi'
               else concat_ws(' · ', to_char(p_at at time zone 'Asia/Tashkent', 'DD.MM HH24:MI'), nullif(trim(p_what), '')) end,
          auth.uid());
end $$;

create or replace function public.os_add_lead_note(p_id uuid, p_body text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_branch uuid;
begin
  if coalesce(trim(p_body), '') = '' then raise exception 'reason_required'; end if;
  select branch_id into v_branch from public.leads where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('leads', 'update', v_branch) then raise exception 'forbidden' using errcode = '42501'; end if;
  update public.leads set last_activity_at = now() where id = p_id;
  insert into public.lead_events (lead_id, kind, body, created_by) values (p_id, 'note', left(trim(p_body), 2000), auth.uid());
end $$;

-- Status change also closes the next step once the lead is booked or lost.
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
         assigned_to = coalesce(assigned_to, auth.uid()),
         next_action_at = case when p_status in ('booked','lost') then null else next_action_at end,
         next_action = case when p_status in ('booked','lost') then null else next_action end,
         last_activity_at = now()
   where id = p_id;
  insert into public.lead_events (lead_id, kind, status, body, created_by)
  values (p_id, 'status', p_status, nullif(trim(p_note), ''), auth.uid());
end $$;

-- ── Calls ──────────────────────────────────────────────────────────────────
create table if not exists public.calls (
  id               uuid primary key default gen_random_uuid(),
  branch_id        uuid references public.branches(id),
  lead_id          uuid references public.leads(id) on delete set null,
  client_id        uuid references public.clients(id) on delete set null,
  staff_id         uuid references public.staff(id) on delete set null,
  direction        text not null check (direction in ('in','out')),
  phone            text,
  started_at       timestamptz not null default now(),
  duration_sec     int not null default 0 check (duration_sec >= 0 and duration_sec < 86400),
  result           text not null check (result in
                     ('answered','missed','no_answer','busy','wrong_number','callback','booked','not_interested')),
  note             text,
  recording_url    text check (recording_url is null or recording_url ~ '^https://'),
  provider         text not null default 'manual',
  provider_call_id text,
  created_at       timestamptz not null default now(),
  unique (provider, provider_call_id)
);
create index if not exists calls_started_idx on public.calls (started_at desc);
create index if not exists calls_lead_idx on public.calls (lead_id, started_at desc);
create index if not exists calls_client_idx on public.calls (client_id, started_at desc);
create index if not exists calls_staff_idx on public.calls (staff_id, started_at desc);

-- One call into the journal and onto its lead. An incoming call from a number
-- with no open lead opens one (source "call"). A follow-up time can be set in
-- the same step.
create or replace function public.os_call_apply(
  p_call public.calls, p_next_at timestamptz, p_open_lead boolean
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_lead uuid := p_call.lead_id; v_talked boolean := p_call.result in ('answered','callback','booked','not_interested');
  v_label text;
begin
  if v_lead is null and p_call.phone is not null then
    select id into v_lead from public.leads
     where phone = p_call.phone and status in ('new','contacted','offered') and created_at > now() - interval '30 days'
     order by created_at desc limit 1;
  end if;
  if v_lead is null and p_open_lead and p_call.direction = 'in' then
    insert into public.leads (branch_id, client_id, name, phone, source, channel, message, assigned_to, status,
                              first_response_at, last_activity_at)
    select p_call.branch_id, p_call.client_id, coalesce(c.full_name, ''), p_call.phone, 'call', 'call',
           case when v_talked then p_call.note else 'O''tkazib yuborilgan qo''ng''iroq' end,
           p_call.staff_id, case when v_talked then 'contacted'::public.os_lead_status else 'new' end,
           case when v_talked then p_call.started_at end, now()
      from (select 1) x left join public.clients c on c.id = p_call.client_id
    returning id into v_lead;
  end if;
  p_call.lead_id := v_lead;
  if p_call.client_id is null and v_lead is not null then
    p_call.client_id := (select client_id from public.leads where id = v_lead);
  end if;

  insert into public.calls values (p_call.*)
  on conflict (provider, provider_call_id) do update
     set duration_sec = excluded.duration_sec, result = excluded.result,
         recording_url = coalesce(excluded.recording_url, public.calls.recording_url),
         staff_id = coalesce(excluded.staff_id, public.calls.staff_id)
  returning id into p_call.id;

  if v_lead is not null then
    v_label := concat_ws(' · ',
      case p_call.direction when 'in' then 'Kiruvchi' else 'Chiquvchi' end,
      case p_call.result when 'answered' then 'Gaplashildi' when 'missed' then 'O''tkazib yuborildi'
        when 'no_answer' then 'Javob bermadi' when 'busy' then 'Band' when 'wrong_number' then 'Noto''g''ri raqam'
        when 'callback' then 'Qayta qo''ng''iroq so''radi' when 'booked' then 'Bron qilindi'
        else 'Qiziqmadi' end,
      case when p_call.duration_sec > 0 then (p_call.duration_sec / 60) || ' daq ' || (p_call.duration_sec % 60) || ' son' end,
      nullif(trim(p_call.note), ''));
    insert into public.lead_events (lead_id, kind, body, created_by) values (v_lead, 'call', v_label, p_call.staff_id);
    update public.leads
       set first_response_at = coalesce(first_response_at, case when v_talked then p_call.started_at end),
           status = case when v_talked and status = 'new' then 'contacted'::public.os_lead_status else status end,
           assigned_to = coalesce(assigned_to, p_call.staff_id),
           next_action_at = case when p_next_at is not null then p_next_at else next_action_at end,
           next_action = case when p_next_at is not null then 'Qayta qo''ng''iroq' else next_action end,
           last_activity_at = now()
     where id = v_lead;
  end if;
  return p_call.id;
end $$;

-- An operator writes down a call.
create or replace function public.os_log_call(
  p_phone text, p_direction text, p_result text, p_duration_sec int default 0, p_note text default null,
  p_lead_id uuid default null, p_next_at timestamptz default null, p_branch_id uuid default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_call public.calls; v_phone text := public.os_normalize_phone(p_phone); v_lead public.leads;
begin
  if p_lead_id is not null then
    select * into v_lead from public.leads where id = p_lead_id;
    if not found then raise exception 'not_found'; end if;
    if not public.os_can_branch('leads', 'update', v_lead.branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
    v_phone := coalesce(v_phone, v_lead.phone);
  elsif not public.os_can_branch('leads', 'create', p_branch_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_phone is null or length(v_phone) < 7 then raise exception 'bad_phone'; end if;
  if p_direction not in ('in','out') or p_result not in
     ('answered','missed','no_answer','busy','wrong_number','callback','booked','not_interested') then
    raise exception 'bad_kind';
  end if;
  v_call.id := gen_random_uuid();
  v_call.branch_id := coalesce(v_lead.branch_id, p_branch_id);
  v_call.lead_id := p_lead_id;
  v_call.client_id := coalesce(v_lead.client_id, public.os_upsert_client(v_phone, null, 'call'));
  v_call.staff_id := auth.uid();
  v_call.direction := p_direction;
  v_call.phone := v_phone;
  v_call.started_at := now() - make_interval(secs => greatest(coalesce(p_duration_sec, 0), 0));
  v_call.duration_sec := greatest(coalesce(p_duration_sec, 0), 0);
  v_call.result := p_result;
  v_call.note := nullif(left(trim(p_note), 2000), '');
  v_call.provider := 'manual';
  v_call.created_at := now();
  return public.os_call_apply(v_call, p_next_at, true);
end $$;

-- From the telephony webhook (server only). Same call sent twice updates it.
create or replace function public.os_ingest_call(
  p_provider text, p_provider_call_id text, p_direction text, p_phone text, p_started_at timestamptz,
  p_duration_sec int, p_result text, p_recording_url text default null, p_staff_phone text default null,
  p_branch_id uuid default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_call public.calls; v_phone text := public.os_normalize_phone(p_phone);
begin
  if coalesce(trim(p_provider), '') = '' or coalesce(trim(p_provider_call_id), '') = '' then raise exception 'not_found'; end if;
  v_call.id := gen_random_uuid();
  v_call.branch_id := p_branch_id;
  v_call.staff_id := (select id from public.staff where public.os_normalize_phone(phone) = public.os_normalize_phone(p_staff_phone) and active limit 1);
  v_call.client_id := (select id from public.clients where phone = v_phone);
  v_call.direction := p_direction;
  v_call.phone := v_phone;
  v_call.started_at := coalesce(p_started_at, now());
  v_call.duration_sec := greatest(coalesce(p_duration_sec, 0), 0);
  v_call.result := p_result;
  v_call.recording_url := case when p_recording_url ~ '^https://' then p_recording_url end;
  v_call.provider := p_provider;
  v_call.provider_call_id := p_provider_call_id;
  v_call.created_at := now();
  return public.os_call_apply(v_call, null, v_phone is not null and length(v_phone) >= 7);
end $$;

-- ── Call scripts ───────────────────────────────────────────────────────────
create table if not exists public.call_scripts (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  body        text not null,
  kind        text not null default 'any' check (kind in ('in','out','any')),
  sort        int not null default 0,
  active      boolean not null default true,
  updated_by  uuid references public.staff(id) on delete set null,
  updated_at  timestamptz not null default now()
);
insert into public.call_scripts (title, kind, sort, body)
select * from (values
  ('Kiruvchi qo''ng''iroq', 'in', 1,
   E'1. Salomlashing: "Silver Rain, assalomu alaykum, ismim ... . Sizga qanday yordam bera olaman?"\n2. Ismini so''rang va yozib oling.\n3. Nima qiziqtiradi: hammom, massaj, SPA dasturi, sertifikat yoki abonement?\n4. Qaysi filial qulay va qachon kelmoqchi?\n5. Bo''sh vaqtni taklif qiling va bron qiling.\n6. Yakunlang: manzil, vaqt va oldindan kelish (10-15 daqiqa) haqida ayting.'),
  ('Saytdan kelgan so''rovga qo''ng''iroq', 'out', 2,
   E'1. "Assalomu alaykum, Silver Rain''dan qo''ng''iroq qilyapman. Saytda ... ga so''rov qoldirgansiz."\n2. Tanlagan vaqti hali qulaymi, tekshiring.\n3. Narx va davomiylikni ayting, savollarga javob bering.\n4. Bronni tasdiqlang yoki boshqa vaqt taklif qiling.\n5. Javob bo''lmasa, "Qayta qo''ng''iroq" va vaqtini belgilang.'),
  ('Kelmagan mijozga qo''ng''iroq', 'out', 3,
   E'1. "Assalomu alaykum, Silver Rain''dan. Bugun sizni kutgan edik, hammasi joyidami?"\n2. Sababini so''rang, bosim qilmang.\n3. Boshqa qulay vaqtni taklif qiling.\n4. Natijani yozing: qayta bron, qiziqmadi yoki keyinroq qo''ng''iroq.')
) as v(title, kind, sort, body)
where not exists (select 1 from public.call_scripts);

create or replace function public.os_set_call_script(
  p_id uuid, p_title text, p_body text, p_kind text default 'any', p_active boolean default true, p_sort int default 0
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid := p_id;
begin
  if not public.os_can('settings', 'update') then raise exception 'forbidden' using errcode = '42501'; end if;
  if coalesce(trim(p_title), '') = '' or coalesce(trim(p_body), '') = '' then raise exception 'reason_required'; end if;
  if p_kind not in ('in','out','any') then raise exception 'bad_kind'; end if;
  if v_id is null then
    insert into public.call_scripts (title, body, kind, active, sort, updated_by)
    values (trim(p_title), trim(p_body), p_kind, coalesce(p_active, true), coalesce(p_sort, 0), auth.uid()) returning id into v_id;
  else
    update public.call_scripts
       set title = trim(p_title), body = trim(p_body), kind = p_kind, active = coalesce(p_active, true),
           sort = coalesce(p_sort, 0), updated_by = auth.uid(), updated_at = now()
     where id = v_id;
    if not found then raise exception 'not_found'; end if;
  end if;
  return v_id;
end $$;

drop trigger if exists audit on public.call_scripts;
create trigger audit after insert or update or delete on public.call_scripts
  for each row execute function public.os_audit();

-- ── Row Level Security ─────────────────────────────────────────────────────
alter table public.calls        enable row level security;
alter table public.call_scripts enable row level security;
revoke all on public.calls, public.call_scripts from anon;
revoke insert, update, delete on public.calls, public.call_scripts from authenticated;

drop policy if exists "os read" on public.calls;
create policy "os read" on public.calls for select to authenticated
  using (public.os_can('leads', 'read')
         and (branch_id is null or branch_id in (select public.os_branch_ids())));
drop policy if exists "os read" on public.call_scripts;
create policy "os read" on public.call_scripts for select to authenticated
  using (public.os_can('leads', 'read') or public.os_can('settings', 'read'));

revoke execute on function public.os_add_lead(text, text, text, text, uuid, text, jsonb, text) from public, anon;
grant  execute on function public.os_add_lead(text, text, text, text, uuid, text, jsonb, text) to authenticated, service_role;
revoke execute on function public.os_update_lead(uuid, text, text, uuid, text, text) from public, anon;
grant  execute on function public.os_update_lead(uuid, text, text, uuid, text, text) to authenticated, service_role;
revoke execute on function public.os_assign_lead(uuid, uuid) from public, anon;
grant  execute on function public.os_assign_lead(uuid, uuid) to authenticated, service_role;
revoke execute on function public.os_set_lead_followup(uuid, timestamptz, text) from public, anon;
grant  execute on function public.os_set_lead_followup(uuid, timestamptz, text) to authenticated, service_role;
revoke execute on function public.os_add_lead_note(uuid, text) from public, anon;
grant  execute on function public.os_add_lead_note(uuid, text) to authenticated, service_role;
revoke execute on function public.os_call_apply(public.calls, timestamptz, boolean) from public, anon, authenticated;
grant  execute on function public.os_call_apply(public.calls, timestamptz, boolean) to service_role;
revoke execute on function public.os_log_call(text, text, text, int, text, uuid, timestamptz, uuid) from public, anon;
grant  execute on function public.os_log_call(text, text, text, int, text, uuid, timestamptz, uuid) to authenticated, service_role;
revoke execute on function public.os_ingest_call(text, text, text, text, timestamptz, int, text, text, text, uuid) from public, anon, authenticated;
grant  execute on function public.os_ingest_call(text, text, text, text, timestamptz, int, text, text, text, uuid) to service_role;
revoke execute on function public.os_set_call_script(uuid, text, text, text, boolean, int) from public, anon;
grant  execute on function public.os_set_call_script(uuid, text, text, text, boolean, int) to authenticated, service_role;
