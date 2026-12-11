-- Telegram buttons under each booking (Забронировано / Отменено / Комментарий).
-- Who changed the status and when, the group message to update, and a log
-- of status changes and comments. Only the service role reads or writes it.

alter table public.bookings
  add column if not exists status_by text,
  add column if not exists status_at timestamptz,
  add column if not exists tg_message_id bigint;

create table if not exists public.booking_events (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  kind text not null check (kind in ('status', 'comment')),
  status text check (status in ('new', 'confirmed', 'cancelled')),
  body text,
  author text,
  source text not null default 'telegram' check (source in ('telegram', 'admin')),
  created_at timestamptz not null default now()
);

create index if not exists booking_events_booking_idx on public.booking_events (booking_id, created_at);

alter table public.booking_events enable row level security;
