-- ════════════════════════════════════════════════════════════════
--  Santé Barley reseller shop — Supabase schema
--  Then run inventory.sql the same way (stock and sales tracking).
--  Run once in Supabase → SQL Editor → New query → paste → Run.
-- ════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ── Admins (who can open /admin) ───────────────────────────────
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ── Products ───────────────────────────────────────────────────
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null check (category in ('barley','drinks','beauty','essentials')),
  size text,
  price numeric(10,2) not null check (price >= 0),
  short_description text not null default '',
  description text not null default '',
  benefits jsonb not null default '[]'::jsonb,
  voice_script text not null default '',
  image_url text,
  accent text not null default '#4f9a37',
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order int not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
for each row execute function public.touch_updated_at();

-- ── Orders ─────────────────────────────────────────────────────
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  customer_name text not null,
  phone text not null,
  email text,
  address text,
  city text,
  notes text,
  delivery_method text not null check (delivery_method in ('delivery','pickup')),
  payment_method text not null check (payment_method in ('cod','gcash','maya')),
  status text not null default 'pending'
    check (status in ('pending','confirmed','shipped','completed','cancelled')),
  subtotal numeric(10,2) not null,
  shipping_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  unit_price numeric(10,2) not null,
  quantity int not null check (quantity > 0),
  line_total numeric(10,2) not null
);

create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists order_items_order_idx on public.order_items (order_id);

-- ── Row Level Security ─────────────────────────────────────────
-- Customers can only READ active products. Orders are written by the
-- server (service role), so the public can never read anyone's order.
alter table public.admins      enable row level security;
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins
  for select using (user_id = auth.uid());

drop policy if exists "public reads active products" on public.products;
create policy "public reads active products" on public.products
  for select using (is_active or public.is_admin());

drop policy if exists "admins manage products" on public.products;
create policy "admins manage products" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins read orders" on public.orders;
create policy "admins read orders" on public.orders
  for select using (public.is_admin());

drop policy if exists "admins update orders" on public.orders;
create policy "admins update orders" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins read order items" on public.order_items;
create policy "admins read order items" on public.order_items
  for select using (public.is_admin());

-- New Supabase projects don't open tables to the website by default, so grant
-- access here. The row level security rules above still decide who sees what.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.admins to authenticated;
grant select, update on public.orders to authenticated;
grant select on public.order_items to authenticated;
grant select, insert, update, delete
  on public.admins, public.products, public.orders, public.order_items to service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- ── Storage buckets ────────────────────────────────────────────
-- voice: cached AI narration mp3s (written by the server)
-- product-images: product photos uploaded from the Supabase dashboard
insert into storage.buckets (id, name, public)
values ('voice', 'voice', true), ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "admins upload product images" on storage.objects;
create policy "admins upload product images" on storage.objects
  for insert with check (bucket_id = 'product-images' and public.is_admin());

-- ── Seed products (PRICES ARE PLACEHOLDERS — edit them in /admin) ──
insert into public.products
  (slug, name, category, size, price, short_description, description, benefits, voice_script, accent, is_featured, sort_order)
values
  ('sante-barley-canister-stevia', 'Santé Barley Canister with Stevia', 'barley', '200 g', 2800, 'Pure New Zealand barley grass, lightly sweetened with stevia.', 'Santé''s best-seller in a family-size canister. Made from young barley grass grown in New Zealand and sweetened with stevia instead of sugar, so it''s easy to enjoy every day.', '["Young barley grass from New Zealand","Naturally contains chlorophyll, vitamins and minerals","Sweetened with stevia, not sugar","Mixes easily with water, milk or juice"]'::jsonb, 'Hi! This is the Santé Barley Canister with Stevia. It''s made from young barley grass grown in New Zealand, a natural source of chlorophyll, vitamins and minerals. It''s sweetened with stevia instead of sugar, so it tastes good without the guilt. Just mix it with water, milk or juice, following the directions on the pack, and make it part of your daily routine. Reminder: this is a food supplement, not a medicine, and it has no approved therapeutic claims.', '#4f9a37', true, 1),
  ('sante-barley-sachets-stevia', 'Santé Barley Powder Sachets with Stevia', 'barley', '3 g × 30 sachets', 2100, 'The same barley goodness in grab-and-go sachets.', 'Thirty single-serve sachets of Santé Barley with stevia. Perfect for work, school or travel: tear, mix and drink anywhere.', '["Pre-measured single servings","Easy to carry to work or school","Sweetened with stevia","One month''s supply in one box"]'::jsonb, 'Meet Santé Barley Powder in handy sachets. You get thirty single servings of New Zealand barley grass, sweetened with stevia. Just tear one open, mix it with water, and enjoy it at home, at work, or on the go. It''s the easiest way to keep your daily barley habit. Reminder: this is a food supplement, not a medicine, and it has no approved therapeutic claims.', '#3f8a3a', true, 2),
  ('sante-barley-canister-pure', 'Santé Barley Canister, No Added Sweetener', 'barley', '200 g', 2800, '100% barley grass with nothing added. Great for the health-conscious.', 'For those who want their barley pure. No sweetener at all — just young New Zealand barley grass powder.', '["No added sweetener","Pure young barley grass powder","Good for people watching their sugar","Family-size 200 g canister"]'::jsonb, 'This is Santé Barley with no added sweetener. It''s pure young barley grass from New Zealand, with nothing else added. If you''re watching your sugar or simply like the natural taste, this one is for you. Mix it with water or your favourite drink, following the directions on the pack. Reminder: this is a food supplement, not a medicine, and it has no approved therapeutic claims.', '#2f7a4a', true, 3),
  ('fusion-coffee', 'Santé Fusion Coffee', 'drinks', '15 g × 10 sachets', 450, 'A smooth instant coffee from Santé''s special drinks line.', 'Start your morning with Santé Fusion Coffee, an instant coffee mix in convenient sachets. Check the pack for the full ingredient list.', '["Instant — just add hot water","Ten single-serve sachets","Part of Santé''s special drinks line"]'::jsonb, 'Love your morning coffee? Try Santé Fusion Coffee. It comes in ten easy sachets: just add hot water, stir, and enjoy a smooth cup any time of day. Please check the pack for the full ingredients. Reminder: this is a food supplement, not a medicine, and it has no approved therapeutic claims.', '#7a4a2a', true, 5),
  ('boost-coffee', 'Santé Boost Coffee', 'drinks', '15 g × 10 sachets', 500, 'An instant coffee mix for busy days.', 'Santé Boost Coffee in ten sachets, made for busy mornings and long afternoons. Check the pack for the full ingredient list.', '["Instant — just add hot water","Ten single-serve sachets","Easy to bring to the office"]'::jsonb, 'This is Santé Boost Coffee, made for busy days. Each box has ten sachets, so you can bring one to work, to school, or anywhere you go. Just add hot water and enjoy. Please check the pack for the full ingredients. Reminder: this is a food supplement, not a medicine, and it has no approved therapeutic claims.', '#5a3420', false, 6),
  ('beauty-collagen', 'Santé Beauty Barley + Collagen Drink', 'beauty', null, 1400, 'A collagen drink from Santé''s beauty line.', 'A collagen drink mix from Santé Beauty, designed to fit into your daily self-care routine. Check the pack for serving directions.', '["Part of the Santé Beauty line","Easy drink mix","Fits your daily self-care routine"]'::jsonb, 'Say hello to Santé Beauty Collagen. It''s a collagen drink mix from Santé''s beauty line, made to fit easily into your daily self-care routine. Just follow the serving directions on the pack. Reminder: this is a food supplement, not a medicine, and it has no approved therapeutic claims.', '#d0708a', true, 11),
  ('fit-n-trim', 'Santé Fit N Trim', 'drinks', '7 g × 10 sachets', 770, 'A specialty drink in single sachets.', 'Santé Fit N Trim specialty drink, in ten single-serve sachets. Pair it with a balanced diet and regular exercise.', '["Ten single-serve sachets","Easy to prepare","Best with a balanced diet and exercise"]'::jsonb, 'This is Santé Fit N Trim, a specialty drink that comes in ten easy sachets. Enjoy it as part of a balanced diet and an active lifestyle. Just follow the directions on the pack. Reminder: this is a food supplement, not a medicine, and it has no approved therapeutic claims.', '#e08a2e', false, 8),
  ('moments-sanitary-napkin', 'Moments Anion Day Pads', 'essentials', '10 pads', 250, 'Everyday comfort from Santé Essentials.', 'Moments sanitary napkins for everyday comfort and confidence.', '["Ten pads per pack","Designed for everyday comfort"]'::jsonb, 'These are Moments Sanitary Napkins from Santé Essentials. Each pack has ten pads designed for everyday comfort, so you can go about your day with confidence.', '#8f7ad1', false, 12),
  ('moments-anion-night-pad', 'Moments Anion Night Pads', 'essentials', '5 pads', 200, 'Longer pads made for overnight use.', 'Moments Anion Night Pads, made for overnight protection.', '["Five pads per pack","Made for overnight use"]'::jsonb, 'These are Moments Anion Night Pads from Santé Essentials. They''re made for overnight use, so you can rest easy. Each pack has five pads.', '#4d5fb3', false, 13),
  ('moments-pantyliners', 'Moments Anion Pantyliners', 'essentials', '30 pads', 300, 'Light, everyday freshness.', 'Moments pantyliners for light, everyday freshness.', '["Thirty liners per pack","Light and comfortable"]'::jsonb, 'These are Moments Pantyliners from Santé Essentials. Thirty light, comfortable liners for everyday freshness.', '#b678c4', false, 14),
  ('sante-barley-sachets-10', 'Santé Barley Powder, 10 Sachets', 'barley', '3 g × 10 sachets', 740, 'A smaller box of barley sachets with stevia.', 'Ten single-serve sachets of certified organic New Zealand barley grass powder with stevia. For adults only; not intended for children, pregnant or lactating women.', '["Ten single-serve sachets", "Organic barley grass from New Zealand", "Sweetened with stevia", "Gluten-free"]'::jsonb, 'This is Santé Barley Powder in a box of ten sachets. It''s organic barley grass from New Zealand, with stevia. Mix one sachet into a glass of cold water, stir, and drink it right away. It''s for adults only, and not for children, pregnant or lactating women. Reminder: this is a food supplement, not a medicine, and it has no approved therapeutic claims.', '#2f9a3f', true, 4),
  ('choco-barley', 'Santé Choco Barley', 'drinks', '15 g × 10 sachets', 450, 'A smooth and creamy chocolate drink mix with barley.', 'A chocolate drink mix with organic New Zealand barley grass powder. Enjoy it hot or cold. May contain milk and milk proteins. Not recommended for pregnant or lactating women.', '["Smooth and creamy chocolate", "Enjoy it hot or iced", "With organic barley grass powder", "Ten single-serve sachets"]'::jsonb, 'This is Santé Choco Barley, a smooth and creamy chocolate drink with barley grass from New Zealand. For a hot drink, add hot water to one sachet and stir. For a cold one, dissolve it in a little warm water, then add cold water. It may contain milk, and it''s not recommended for pregnant or lactating women.', '#a9713a', true, 7),
  ('daily-c-plus', 'Santé Daily-C Plus', 'essentials', '100 capsules', 1050, 'Non-acidic vitamin C with zinc, in vegetable capsules.', 'Ascorbic acid (as sodium ascorbate) 500 mg with zinc 10 mg, in vegetable capsules. This is a registered medicine: read the leaflet and follow the label or your doctor''s advice. Keep out of reach of children.', '["500 mg vitamin C per capsule", "10 mg zinc per capsule", "Non-acidic (sodium ascorbate)", "100 vegetable capsules"]'::jsonb, 'This is Santé Daily-C Plus. Each vegetable capsule has five hundred milligrams of non-acidic vitamin C and ten milligrams of zinc. There are one hundred capsules in a box. Please read the leaflet, and follow the label or your doctor''s advice. Keep it out of reach of children.', '#e8702a', false, 9),
  ('natureal-toothpaste', 'Santé Naturéal Toothpaste, Fresh Mint', 'essentials', '100 mL', 450, 'Fresh mint toothpaste with barley, aloe vera and tea tree oil.', 'A fresh mint toothpaste with barley, aloe vera, tea tree oil and chamomile extracts. SLS-free, paraben-free and fluoride-free.', '["Fresh mint flavour", "With barley, aloe vera and chamomile", "SLS-free and paraben-free", "Fluoride-free"]'::jsonb, 'This is Santé Naturéal Toothpaste in fresh mint. It''s made with barley, aloe vera, tea tree oil and chamomile extracts, and it has no SLS, parabens or fluoride. Brush after each meal, or at least twice a day.', '#2f9a5f', true, 10)
on conflict (slug) do nothing;

-- On the 2026 pricelist but hidden until they have photos and descriptions.
insert into public.products (slug, name, category, price, sort_order, is_active) values
  ('sante-barley-capsule', 'Santé Barley Powder Capsule', 'barley', 1050, 15, false),
  ('beauty-facial-foam-wash', 'Santé Beauty Facial Foam Wash', 'beauty', 1375, 16, false),
  ('beauty-mild-exfoliating-toner', 'Santé Beauty Mild Exfoliating Toner', 'beauty', 1375, 17, false),
  ('beauty-glass-skin-night-serum', 'Santé Beauty Glass Skin Night Serum', 'beauty', 1595, 18, false),
  ('beauty-moisturizing-sunscreen', 'Santé Beauty Moisturizing Sunscreen', 'beauty', 1375, 19, false),
  ('beauty-travel-set', 'Santé Beauty Travel Set', 'beauty', 2035, 20, false)
on conflict (slug) do nothing;

-- Not for sale yet: hidden from the shop. Turn them back on in /admin.
update public.products set is_active = false
where slug in ('beauty-collagen', 'moments-sanitary-napkin', 'moments-anion-night-pad', 'moments-pantyliners');

-- ── Make yourself (or Mom) an admin ────────────────────────────
-- 1. Supabase → Authentication → Users → Add user (email + password)
-- 2. Run this with that email:
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'mom@example.com';

-- ── Live order updates in the dashboard ───────────────────────
-- (RLS still applies, so only admins receive these events.)
do $$ begin
  alter publication supabase_realtime add table public.orders;
exception when duplicate_object then null; end $$;
