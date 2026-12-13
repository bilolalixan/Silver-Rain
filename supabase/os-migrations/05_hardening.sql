-- Silver Rain OS · 05 — tighten after the Supabase security advisor (Dec 14).
-- Helpers used only inside other OS functions are not callable from the API.
revoke execute on function public.os_upsert_client(text, text, text) from authenticated;
revoke execute on function public.os_shift_expected_cash(uuid) from authenticated;
-- Fixed search_path on the two small helpers.
alter function public.os_normalize_phone(text) set search_path = '';
alter function public.os_leads_touch() set search_path = '';
