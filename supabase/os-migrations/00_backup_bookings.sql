-- Silver Rain OS · 00 — copy of bookings and booking_events before 02 touches them.
-- Kept in a schema the API does not expose. Drop it once OS has run well for a while:
--   drop schema os_backup cascade;
create schema if not exists os_backup;
revoke all on schema os_backup from public, anon, authenticated;
create table if not exists os_backup.bookings_20261214 as table public.bookings;
create table if not exists os_backup.booking_events_20261214 as table public.booking_events;
