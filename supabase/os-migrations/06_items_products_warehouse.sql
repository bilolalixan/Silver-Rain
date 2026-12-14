-- Silver Rain OS · 06: booking lines, editing a booking, adding a branch, client extra phone,
-- product catalogue (packages, bar, subscriptions, cosmetics) and the warehouse.
-- Safe to run twice. Existing bookings keep their totals until a line is added to them.

-- ── Product catalogue ──
do $$ begin
  create type public.os_product_kind as enum ('package', 'service', 'bar', 'subscription', 'retail', 'other');
exception when duplicate_object then null; end $$;

create table if not exists public.product_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  kind        public.os_product_kind not null default 'other',
  order_index int not null default 0,
  active      boolean not null default true
);
create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),
  category_id  uuid not null references public.product_categories(id),
  name         text not null,
  price        bigint not null default 0 check (price >= 0),
  unit         text not null default 'dona',
  duration_min int check (duration_min is null or duration_min > 0),   -- packages: how long the room is taken
  track_stock  boolean not null default false,                          -- bar and cosmetics are counted in the warehouse
  min_qty      int not null default 0,                                  -- warn when stock falls to this
  comment      text,
  active       boolean not null default true,
  created_at   timestamptz not null default now(),
  unique (category_id, name)
);

-- ── Warehouse: every change of stock is one row; stock = sum of qty ──
do $$ begin
  create type public.os_stock_kind as enum ('incoming', 'sale', 'booking', 'writeoff', 'inventory');
exception when duplicate_object then null; end $$;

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
  product_id  uuid references public.products(id),
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now()
);
create index if not exists booking_items_booking_idx on public.booking_items (booking_id);
alter table public.booking_items add column if not exists product_id uuid references public.products(id);

create table if not exists public.stock_movements (
  id              uuid primary key default gen_random_uuid(),
  branch_id       uuid not null references public.branches(id),
  product_id      uuid not null references public.products(id),
  qty             int not null check (qty <> 0),          -- + in, − out
  kind            public.os_stock_kind not null,
  unit_cost       bigint,
  booking_id      uuid references public.bookings(id) on delete set null,
  booking_item_id uuid references public.booking_items(id) on delete cascade,  -- removing the line returns the stock
  note            text,
  created_by      uuid default auth.uid(),
  created_at      timestamptz not null default now()
);
create index if not exists stock_movements_branch_product_idx on public.stock_movements (branch_id, product_id);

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
  p_service_id uuid default null, p_package_id text default null, p_product_id uuid default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_branch uuid; v_id uuid; v_total bigint; v_has boolean; v_state public.os_booking_state;
  v_p record; v_title text := trim(p_title); v_price bigint := p_price; v_kind public.os_item_kind := p_kind; v_qty int := greatest(coalesce(p_qty, 1), 1); v_track boolean := false;
begin
  select branch_id, total, state into v_branch, v_total, v_state from public.bookings where id = p_booking_id;
  if not found then raise exception 'not_found'; end if;
  if not public.os_can_branch('bookings', 'update', v_branch) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_product_id is not null then
    select p.name, p.price, p.track_stock, c.kind as ckind into v_p
    from public.products p join public.product_categories c on c.id = p.category_id where p.id = p_product_id and p.active;
    if not found then raise exception 'not_found'; end if;
    v_track := v_p.track_stock;
    v_title := coalesce(nullif(v_title, ''), v_p.name);
    v_price := coalesce(nullif(p_price, 0), v_p.price);
    if p_kind is null or p_kind = 'other' then
      v_kind := case v_p.ckind when 'package' then 'package' when 'service' then 'service' else 'other' end;
    end if;
  end if;
  if coalesce(v_title, '') = '' or v_price is null or v_price < 0 then raise exception 'bad_amount'; end if;
  -- First line on an old booking: keep its earlier sum as a line, so nothing is lost.
  select exists (select 1 from public.booking_items where booking_id = p_booking_id) into v_has;
  if not v_has and coalesce(v_total, 0) > 0 then
    insert into public.booking_items (booking_id, branch_id, kind, title, qty, price)
    select p_booking_id, v_branch, 'other', coalesce(nullif(trim(service), ''), 'Avvalgi summa'), 1, v_total
    from public.bookings where id = p_booking_id;
  end if;
  insert into public.booking_items (booking_id, branch_id, kind, title, qty, price, service_id, package_id, product_id)
  values (p_booking_id, v_branch, coalesce(v_kind, 'other'), v_title, v_qty, v_price, p_service_id, p_package_id, p_product_id)
  returning id into v_id;
  -- Bar and cosmetics leave the warehouse with the booking.
  if v_track and v_branch is not null and v_state not in ('cancelled', 'no_show') then
    insert into public.stock_movements (branch_id, product_id, qty, kind, booking_id, booking_item_id, note)
    values (v_branch, p_product_id, -v_qty, 'booking', p_booking_id, v_id, 'Bron');
  end if;
  insert into public.booking_events (booking_id, kind, status, body, author, source)
  values (p_booking_id, 'comment', null, 'OS: qator qo''shildi — ' || v_title,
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


-- A cancelled or no-show booking puts its bar and cosmetics back into stock.
create or replace function public.os_bookings_stock_release()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.state in ('cancelled', 'no_show') and old.state is distinct from new.state then
    delete from public.stock_movements where booking_id = new.id and kind = 'booking';
  end if;
  return null;
end $$;
drop trigger if exists os_stock_release on public.bookings;
create trigger os_stock_release after update on public.bookings
  for each row execute function public.os_bookings_stock_release();

-- Incoming stock, a sale over the counter, or a write-off (qty is always given positive).
create or replace function public.os_stock_move(
  p_branch_id uuid, p_product_id uuid, p_qty int, p_kind public.os_stock_kind, p_note text default null, p_unit_cost bigint default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not public.os_can_branch('warehouse', 'create', p_branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_qty is null or p_qty <= 0 then raise exception 'bad_amount'; end if;
  if p_kind not in ('incoming', 'sale', 'writeoff') then raise exception 'bad_kind'; end if;
  if p_kind = 'writeoff' and coalesce(trim(p_note), '') = '' then raise exception 'reason_required'; end if;
  if not exists (select 1 from public.products where id = p_product_id and track_stock) then raise exception 'not_found'; end if;
  insert into public.stock_movements (branch_id, product_id, qty, kind, unit_cost, note)
  values (p_branch_id, p_product_id, case when p_kind = 'incoming' then p_qty else -p_qty end, p_kind, p_unit_cost, nullif(trim(p_note), ''))
  returning id into v_id;
  return v_id;
end $$;

-- Inventory count: the difference to the counted amount is written as one row.
create or replace function public.os_inventory(p_branch_id uuid, p_product_id uuid, p_counted int, p_note text default null)
returns int language plpgsql security definer set search_path = '' as $$
declare v_now int; v_diff int;
begin
  if not public.os_can_branch('warehouse', 'update', p_branch_id) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_counted is null or p_counted < 0 then raise exception 'bad_amount'; end if;
  select coalesce(sum(qty), 0) into v_now from public.stock_movements where branch_id = p_branch_id and product_id = p_product_id;
  v_diff := p_counted - v_now;
  if v_diff <> 0 then
    insert into public.stock_movements (branch_id, product_id, qty, kind, note)
    values (p_branch_id, p_product_id, v_diff, 'inventory', coalesce(nullif(trim(p_note), ''), 'Inventarizatsiya'));
  end if;
  return v_diff;
end $$;

-- ── Permissions for the two new modules ──
alter table public.role_permissions drop constraint if exists role_permissions_module_check;
alter table public.role_permissions add constraint role_permissions_module_check check (module in
  ('dashboard','bookings','leads','clients','cash','finance','staff','settings','reports','products','warehouse'));
insert into public.role_permissions (role, module, action)
select r::public.os_role, m, a from (values
  ('owner','products','read'),('owner','products','create'),('owner','products','update'),('owner','products','delete'),
  ('owner','warehouse','read'),('owner','warehouse','create'),('owner','warehouse','update'),
  ('manager','products','read'),('manager','products','create'),('manager','products','update'),
  ('manager','warehouse','read'),('manager','warehouse','create'),('manager','warehouse','update'),
  ('admin','products','read'),('admin','warehouse','read'),('admin','warehouse','create'),
  ('operator','products','read'),
  ('accountant','products','read'),('accountant','warehouse','read'),
  ('storekeeper','products','read'),('storekeeper','warehouse','read'),('storekeeper','warehouse','create'),('storekeeper','warehouse','update')
) as v(r, m, a)
on conflict do nothing;

-- ── Catalogue from the price lists of the system in use (Dec 2026) ──
insert into public.product_categories (slug, name, kind, order_index) values
  ('packages', 'Paketlar va sertifikatlar', 'package', 1),
  ('bar', 'Bar', 'bar', 2),
  ('subscriptions', 'Abonementlar', 'subscription', 3),
  ('retail', 'Kosmetika (sotuv)', 'retail', 4)
on conflict (slug) do nothing;

insert into public.products (category_id, name, price, duration_min, track_stock)
select c.id, v.name, v.price, v.dur, c.kind in ('bar', 'retail')
from (values
  ('packages','1000000',1000000,null),('packages','1350000',1350000,null),('packages','Asian jorney',1850000,null),
  ('packages','He&She',5600000,null),('packages','Imperial 3 hours',5700000,180),('packages','Imperial 4 hours',7200000,240),
  ('packages','Imperial extra 1 person',1800000,null),('packages','Massage 60 min',750000,60),('packages','Pealing',650000,null),
  ('packages','Prestige 3 hours',4100000,180),('packages','Prestige 4 hours',5200000,240),('packages','Prestige extra 1 person',1250000,null),
  ('packages','Ritual pomegranate',4400000,null),('packages','Ritual provence',4300000,null),('packages','Rituals of bali',1600000,null),
  ('packages','Rituals of sacura',6950000,null),('packages','Signature 3 hours',2200000,180),('packages','Signature 4 hours',2750000,240),
  ('packages','Signature extra 1 person',650000,null),('packages','Spa care chocolate',4800000,null),('packages','The duo',4200000,null),
  ('packages','The one',1200000,null),('packages','The trio',5700000,null),
  ('bar','Americano',25000,null),('bar','Cappuccino',30000,null),('bar','Chocolate set',100000,null),('bar','Chortoq',15000,null),
  ('bar','Coca Cola',15000,null),('bar','Fanta',15000,null),('bar','Fresh a/c',30000,null),('bar','Fresh apple',35000,null),
  ('bar','Fresh carrot',25000,null),('bar','Fresh orange',45000,null),('bar','Honey set',80000,null),('bar','Latte',35000,null),
  ('bar','Lemonade',40000,null),('bar','Redbull',30000,null),('bar','Античай',45000,null),('bar','Боржоми',20000,null),
  ('bar','Мин. вода',15000,null),('bar','Фруктовый ассорти',150000,null),('bar','Чай Jasmin',30000,null),('bar','Чай с лимоном',25000,null),
  ('bar','Чай с медом',35000,null),('bar','Чай фруктовый',35000,null),('bar','Чайный сет',100000,null),
  ('subscriptions','Курс массажа-10',5000000,null),
  ('retail','amenit shampoo 30ml',50000,null),('retail','amenit shower cream 30ml',50000,null),('retail','aromatic shower oil 200 ml',450000,null),
  ('retail','athletics refreshing gel for legs and feet 200ml',550000,null),('retail','atletics revitalizing cleanser 200ml',400000,null),
  ('retail','comfort cleansing milk 200ml',330000,null),('retail','comfort lotion 200ml',450000,null),
  ('retail','delicious scrub cinnamon and ginger escape 200ml',650000,null),('retail','eau de parfum secrets de sothys 50ml',1250000,null),
  ('retail','eye and lip make up removing fluid 100ml',350000,null),('retail','hands and feet sublimation scrub 100ml',550000,null),
  ('retail','homme age defying fluid 50ml',550000,null),('retail','homme energizing cleaner 125ml',600000,null),
  ('retail','homme hair and body gel 200ml',350000,null),('retail','hydra nourishing body lotion 200ml',550000,null),
  ('retail','hydrating youth cream 50ml',1100000,null),('retail','indonesia exfoliant body wax 200ml',650000,null),
  ('retail','invigorating shower gel lemon pertitgrain escape 200ml',350000,null),('retail','lemon and petitgrain scented water',550000,null),
  ('retail','lemon petitgrain escape body lotion 200ml',450000,null),('retail','micellar cleansing water 200ml',450000,null),
  ('retail','Multi purpuse oil face body beard eden park 100ml',650000,null),
  ('retail','nopurishing body elixir cinnamon and lotus escape 100ml',400000,null),
  ('retail','nopurishing body elixir lemon and ginger escape 100ml',400000,null),
  ('retail','nopurishing body elixir orange blossom and cedar wood escape 100ml',400000,null),
  ('retail','nopurishing body elixir- cherry blossom and lotus escape',400000,null),
  ('retail','oriental exfoliating paste amber and myrh 200ml',650000,null),('retail','purity cleansing milk 200ml',330000,null),
  ('retail','purity lotion 200ml',450000,null),('retail','relaxing body scrub cherry blossom and lotus escape 200ml',650000,null),
  ('retail','renovation night cream 50ml',1200000,null),('retail','shower cream cherry blossom and lotus escape 200ml',350000,null),
  ('retail','shower foam amber and myrrh escape 150ml',400000,null),('retail','silhouette exfoliant 200ml',750000,null),
  ('retail','vitality cleansing milk 200ml',330000,null)
) as v(cat, name, price, dur)
join public.product_categories c on c.slug = v.cat
on conflict (category_id, name) do nothing;

-- ── Access ──
alter table public.booking_items enable row level security;
drop policy if exists "os read" on public.booking_items;
create policy "os read" on public.booking_items for select to authenticated
  using (public.os_can_branch('bookings', 'read', branch_id) and branch_id in (select public.os_branch_ids()));
revoke all on public.booking_items from anon;
revoke insert, update, delete on public.booking_items from authenticated;
grant select on public.booking_items to authenticated;

alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.stock_movements enable row level security;
drop policy if exists "os read" on public.product_categories;
create policy "os read" on public.product_categories for select to authenticated using (public.os_is_staff());
drop policy if exists "os write" on public.product_categories;
create policy "os write" on public.product_categories for all to authenticated
  using (public.os_can('products', 'update')) with check (public.os_can('products', 'update'));
drop policy if exists "os read" on public.products;
create policy "os read" on public.products for select to authenticated using (public.os_is_staff());
drop policy if exists "os insert" on public.products;
create policy "os insert" on public.products for insert to authenticated with check (public.os_can('products', 'create'));
drop policy if exists "os update" on public.products;
create policy "os update" on public.products for update to authenticated
  using (public.os_can('products', 'update')) with check (public.os_can('products', 'update'));
drop policy if exists "os read" on public.stock_movements;
create policy "os read" on public.stock_movements for select to authenticated
  using (public.os_can_branch('warehouse', 'read', branch_id) and branch_id in (select public.os_branch_ids()));
revoke all on public.product_categories, public.products, public.stock_movements from anon;
revoke delete on public.products from authenticated;
revoke insert, update, delete on public.stock_movements from authenticated;
grant select on public.stock_movements to authenticated;

revoke execute on function public.os_booking_items_total() from public, anon, authenticated;
revoke execute on function public.os_bookings_stock_release() from public, anon, authenticated;
revoke execute on function public.os_stock_move(uuid, uuid, int, public.os_stock_kind, text, bigint) from public, anon;
revoke execute on function public.os_inventory(uuid, uuid, int, text) from public, anon;
grant execute on function public.os_stock_move(uuid, uuid, int, public.os_stock_kind, text, bigint) to authenticated, service_role;
grant execute on function public.os_inventory(uuid, uuid, int, text) to authenticated, service_role;
revoke execute on function public.os_add_booking_item(uuid, public.os_item_kind, text, int, bigint, uuid, text, uuid) from public, anon;
revoke execute on function public.os_remove_booking_item(uuid) from public, anon;
revoke execute on function public.os_update_booking(uuid, timestamptz, int, uuid, uuid[], int, text, text, int) from public, anon;
revoke execute on function public.os_add_branch(text, text, text) from public, anon;
grant execute on function public.os_add_booking_item(uuid, public.os_item_kind, text, int, bigint, uuid, text, uuid) to authenticated, service_role;
grant execute on function public.os_remove_booking_item(uuid) to authenticated, service_role;
grant execute on function public.os_update_booking(uuid, timestamptz, int, uuid, uuid[], int, text, text, int) to authenticated, service_role;
grant execute on function public.os_add_branch(text, text, text) to authenticated, service_role;
