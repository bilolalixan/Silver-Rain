-- Galereya rasmlari ("Biz haqimizda" sahifasidagi "Bizning makonimiz" albomi)
create table if not exists gallery_photos (
  id uuid primary key default gen_random_uuid(),
  image text not null,
  alt_ru text default '',
  branch text default 'Silver Rain',
  order_index int default 0,
  active boolean default true,
  created_at timestamptz default now()
);
alter table gallery_photos enable row level security;
create policy "Public read gallery_photos" on gallery_photos for select using (true);
create policy "Public write gallery_photos" on gallery_photos for all using (true) with check (true);

-- Filiallar (manzil, telefon, ish vaqti, rasmlar)
create table if not exists branches (
  id uuid primary key default gen_random_uuid(),
  slug text default '',
  name text default '',
  address_ru text default '', address_uz text default '', address_en text default '',
  landmark_ru text default '', landmark_uz text default '', landmark_en text default '',
  phone text default '',
  hours_ru text default '', hours_uz text default '', hours_en text default '',
  lat double precision default 41.3,
  lng double precision default 69.3,
  telegram text default '',
  whatsapp text default '',
  photos text[] default '{}',
  order_index int default 0,
  active boolean default true,
  created_at timestamptz default now()
);
alter table branches enable row level security;
create policy "Public read branches" on branches for select using (true);
create policy "Public write branches" on branches for all using (true) with check (true);
