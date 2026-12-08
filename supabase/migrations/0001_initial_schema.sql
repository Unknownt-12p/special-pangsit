-- ============================================================================
-- Special Pangsit - Initial Database Schema, Indexes, RLS, and Storage
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Helper: updated_at trigger
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. profiles (Admin identity linked to auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Helper function to check admin role without RLS recursion
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. categories
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categories_active_sort
  on public.categories (is_active, sort_order);

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. products
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  short_description text,
  description text,
  base_price bigint not null check (base_price >= 0),
  image_path text,
  image_alt text,
  badge text,
  variant_title text,
  note_placeholder text,
  is_variant_required boolean not null default true,
  is_available boolean not null default true,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category_id on public.products (category_id);
create index if not exists idx_products_active_sort on public.products (is_active, is_available, sort_order);
create index if not exists idx_products_featured on public.products (is_featured) where is_active = true;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. product_variants
-- ----------------------------------------------------------------------------
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  price_adjustment bigint not null default 0,
  is_default boolean not null default false,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_product_variants_product_id
  on public.product_variants (product_id, is_active, sort_order);

drop trigger if exists trg_product_variants_updated_at on public.product_variants;
create trigger trg_product_variants_updated_at
  before update on public.product_variants
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. product_toppings
-- ----------------------------------------------------------------------------
create table if not exists public.product_toppings (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  additional_price bigint not null default 0 check (additional_price >= 0),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_product_toppings_product_id
  on public.product_toppings (product_id, is_active, sort_order);

drop trigger if exists trg_product_toppings_updated_at on public.product_toppings;
create trigger trg_product_toppings_updated_at
  before update on public.product_toppings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. promotions
-- ----------------------------------------------------------------------------
create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  placement text not null check (placement in ('card', 'wide_banner')),
  title text not null,
  description text,
  badge text,
  image_path text,
  image_alt text,
  cta_label text,
  cta_url text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_promotions_date_range check (
    starts_at is null or ends_at is null or ends_at >= starts_at
  )
);

create index if not exists idx_promotions_published_sort
  on public.promotions (is_published, placement, sort_order);

drop trigger if exists trg_promotions_updated_at on public.promotions;
create trigger trg_promotions_updated_at
  before update on public.promotions
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. announcements (Ticker)
-- ----------------------------------------------------------------------------
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_announcements_active_sort
  on public.announcements (is_active, sort_order);

drop trigger if exists trg_announcements_updated_at on public.announcements;
create trigger trg_announcements_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. gallery_items
-- ----------------------------------------------------------------------------
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  tag text,
  caption text,
  image_path text not null,
  image_alt text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_gallery_items_active_sort
  on public.gallery_items (is_active, sort_order);

drop trigger if exists trg_gallery_items_updated_at on public.gallery_items;
create trigger trg_gallery_items_updated_at
  before update on public.gallery_items
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. outlets
-- ----------------------------------------------------------------------------
create table if not exists public.outlets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  address text,
  whatsapp_number text,
  whatsapp_verified boolean not null default false,
  opening_hours text,
  maps_url text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_outlets_active_sort
  on public.outlets (is_active, sort_order);

drop trigger if exists trg_outlets_updated_at on public.outlets;
create trigger trg_outlets_updated_at
  before update on public.outlets
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 10. outlet_platform_links
-- ----------------------------------------------------------------------------
create table if not exists public.outlet_platform_links (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references public.outlets(id) on delete cascade,
  platform_name text not null,
  url text not null,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_outlet_platform_links_outlet_id
  on public.outlet_platform_links (outlet_id, is_active, sort_order);

drop trigger if exists trg_outlet_platform_links_updated_at on public.outlet_platform_links;
create trigger trg_outlet_platform_links_updated_at
  before update on public.outlet_platform_links
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 11. reviews
-- ----------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid references public.outlets(id) on delete set null,
  customer_name text not null,
  customer_label text not null default 'Pelanggan Reguler',
  message text not null,
  rating smallint null check (rating between 1 and 5),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reviews_status_created
  on public.reviews (status, is_featured, created_at desc);
create index if not exists idx_reviews_outlet_id
  on public.reviews (outlet_id);

drop trigger if exists trg_reviews_updated_at on public.reviews;
create trigger trg_reviews_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 12. site_settings (Singleton configuration table)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  singleton boolean not null default true unique check (singleton = true),
  brand_name text not null default 'Special Pangsit',
  logo_path text,
  logo_alt text default 'Logo Special Pangsit',
  hero_badge text not null default 'Buka Setiap Hari',
  hero_headline text not null default 'Kecil Bentuknya',
  hero_highlight text not null default 'Nampol Rasanya.',
  hero_description text not null default 'Pangsit lembut, chili oil medok, dan pedas yang bisa kamu atur. Teman enak buat jeda di tengah hari.',
  hero_image_path text,
  hero_image_alt text default 'Wonton Chili Oil',
  hero_sticker_top text default 'COBAIN',
  hero_sticker_bottom text default 'SI JAGOAN!',
  hero_cta_label text default 'Lihat Menu',
  hero_cta_url text default '#menu',
  footer_description text not null default 'Pangsit Chili Oil, Mie Jebew, dan Dimsum ayam berkualitas sejak September 2023. Resmi terdaftar NIB & bersertifikat Halal.',
  instagram_url text,
  tiktok_url text,
  whatsapp_url text default '#lokasi',
  copyright_text text not null default '© 2026 Special Pangsit. Hak Cipta Dilindungi.',
  credit_text text default 'Design Website By Aiel.',
  seo_title text not null default 'Special Pangsit - Bukan Tempat Nongkrong Biasa',
  seo_description text not null default 'Pangsit lembut, chili oil medok, dan pedas yang bisa kamu atur. Teman enak buat jeda di tengah hari.',
  og_image_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_toppings enable row level security;
alter table public.promotions enable row level security;
alter table public.announcements enable row level security;
alter table public.gallery_items enable row level security;
alter table public.outlets enable row level security;
alter table public.outlet_platform_links enable row level security;
alter table public.reviews enable row level security;
alter table public.site_settings enable row level security;

-- profiles: only own row or admin can select; no public insert/delete; role cannot be escalated
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_admin_only" on public.profiles;
create policy "profiles_update_admin_only"
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin() and role = 'admin');

-- categories
drop policy if exists "categories_public_select" on public.categories;
create policy "categories_public_select"
  on public.categories for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "categories_admin_all" on public.categories;
create policy "categories_admin_all"
  on public.categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- products
drop policy if exists "products_public_select" on public.products;
create policy "products_public_select"
  on public.products for select
  to anon, authenticated
  using (
    is_active = true
    and exists (
      select 1 from public.categories c
      where c.id = category_id and c.is_active = true
    )
  );

drop policy if exists "products_admin_all" on public.products;
create policy "products_admin_all"
  on public.products for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- product_variants
drop policy if exists "product_variants_public_select" on public.product_variants;
create policy "product_variants_public_select"
  on public.product_variants for select
  to anon, authenticated
  using (
    is_active = true
    and exists (
      select 1
      from public.products p
      join public.categories c on c.id = p.category_id
      where p.id = product_id
        and p.is_active = true
        and c.is_active = true
    )
  );

drop policy if exists "product_variants_admin_all" on public.product_variants;
create policy "product_variants_admin_all"
  on public.product_variants for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- product_toppings
drop policy if exists "product_toppings_public_select" on public.product_toppings;
create policy "product_toppings_public_select"
  on public.product_toppings for select
  to anon, authenticated
  using (
    is_active = true
    and exists (
      select 1
      from public.products p
      join public.categories c on c.id = p.category_id
      where p.id = product_id
        and p.is_active = true
        and c.is_active = true
    )
  );

drop policy if exists "product_toppings_admin_all" on public.product_toppings;
create policy "product_toppings_admin_all"
  on public.product_toppings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- promotions
drop policy if exists "promotions_public_select" on public.promotions;
create policy "promotions_public_select"
  on public.promotions for select
  to anon, authenticated
  using (
    is_published = true
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at >= now())
  );

drop policy if exists "promotions_admin_all" on public.promotions;
create policy "promotions_admin_all"
  on public.promotions for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- announcements
drop policy if exists "announcements_public_select" on public.announcements;
create policy "announcements_public_select"
  on public.announcements for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "announcements_admin_all" on public.announcements;
create policy "announcements_admin_all"
  on public.announcements for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- gallery_items
drop policy if exists "gallery_items_public_select" on public.gallery_items;
create policy "gallery_items_public_select"
  on public.gallery_items for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "gallery_items_admin_all" on public.gallery_items;
create policy "gallery_items_admin_all"
  on public.gallery_items for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- outlets
drop policy if exists "outlets_public_select" on public.outlets;
create policy "outlets_public_select"
  on public.outlets for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "outlets_admin_all" on public.outlets;
create policy "outlets_admin_all"
  on public.outlets for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- outlet_platform_links
drop policy if exists "outlet_platform_links_public_select" on public.outlet_platform_links;
create policy "outlet_platform_links_public_select"
  on public.outlet_platform_links for select
  to anon, authenticated
  using (
    is_active = true
    and exists (
      select 1 from public.outlets o
      where o.id = outlet_id and o.is_active = true
    )
  );

drop policy if exists "outlet_platform_links_admin_all" on public.outlet_platform_links;
create policy "outlet_platform_links_admin_all"
  on public.outlet_platform_links for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- reviews
drop policy if exists "reviews_public_select_approved" on public.reviews;
create policy "reviews_public_select_approved"
  on public.reviews for select
  to anon, authenticated
  using (status = 'approved');

drop policy if exists "reviews_public_insert_pending" on public.reviews;
create policy "reviews_public_insert_pending"
  on public.reviews for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and is_featured = false
    and char_length(trim(customer_name)) between 2 and 80
    and char_length(trim(message)) between 5 and 500
  );

drop policy if exists "reviews_admin_all" on public.reviews;
create policy "reviews_admin_all"
  on public.reviews for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- site_settings
drop policy if exists "site_settings_public_select" on public.site_settings;
create policy "site_settings_public_select"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "site_settings_admin_all" on public.site_settings;
create policy "site_settings_admin_all"
  on public.site_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- SUPABASE STORAGE BUCKETS & POLICIES
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('menu-images', 'menu-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('promotion-images', 'promotion-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('gallery-images', 'gallery-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('site-assets', 'site-assets', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "storage_public_read" on storage.objects;
create policy "storage_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('menu-images', 'promotion-images', 'gallery-images', 'site-assets'));

drop policy if exists "storage_admin_insert" on storage.objects;
create policy "storage_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('menu-images', 'promotion-images', 'gallery-images', 'site-assets')
    and public.is_admin()
  );

drop policy if exists "storage_admin_update" on storage.objects;
create policy "storage_admin_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('menu-images', 'promotion-images', 'gallery-images', 'site-assets')
    and public.is_admin()
  )
  with check (
    bucket_id in ('menu-images', 'promotion-images', 'gallery-images', 'site-assets')
    and public.is_admin()
  );

drop policy if exists "storage_admin_delete" on storage.objects;
create policy "storage_admin_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('menu-images', 'promotion-images', 'gallery-images', 'site-assets')
    and public.is_admin()
  );


-- ============================================================================
-- SCHEMA & TABLE PRIVILEGE GRANTS (Required for RLS evaluation)
-- ============================================================================

grant usage on schema public to anon, authenticated;

grant select on
  public.categories,
  public.products,
  public.product_variants,
  public.product_toppings,
  public.promotions,
  public.announcements,
  public.gallery_items,
  public.outlets,
  public.outlet_platform_links,
  public.reviews,
  public.site_settings
to anon, authenticated;

grant insert on public.reviews to anon, authenticated;

grant insert, update, delete on
  public.categories,
  public.products,
  public.product_variants,
  public.product_toppings,
  public.promotions,
  public.announcements,
  public.gallery_items,
  public.outlets,
  public.outlet_platform_links,
  public.site_settings
to authenticated;

grant update, delete on public.reviews to authenticated;

revoke all on public.profiles from anon;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
