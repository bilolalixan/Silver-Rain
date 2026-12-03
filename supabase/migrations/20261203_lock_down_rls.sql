-- Lock down public access.
-- Before: every table allowed anyone (anon key) to read, write and delete.
-- After:  site content is public read-only; bookings and feedback are private.
-- All writes go through the server (service-role key), which bypasses RLS.

do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- Public read-only content
create policy "public read" on public.blog_posts     for select to anon, authenticated using (true);
create policy "public read" on public.branches       for select to anon, authenticated using (true);
create policy "public read" on public.gallery_photos for select to anon, authenticated using (true);
create policy "public read" on public.hero_slides    for select to anon, authenticated using (true);
create policy "public read" on public.packages       for select to anon, authenticated using (true);
create policy "public read" on public.reviews        for select to anon, authenticated using (true);
create policy "public read" on public.services       for select to anon, authenticated using (true);
create policy "public read" on public.site_content   for select to anon, authenticated using (true);
create policy "public read" on public.team_members   for select to anon, authenticated using (true);

-- bookings, feedback: no policies => only the service role can access them.

-- Defence in depth: browser roles may not write anything, nor read private tables.
revoke insert, update, delete, truncate on all tables in schema public from anon, authenticated;
revoke select on public.bookings, public.feedback from anon, authenticated;
