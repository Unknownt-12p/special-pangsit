-- ============================================================================
-- Special Pangsit - Schema & Table Privilege Grants
-- Jalankan file ini di Supabase SQL Editor agar role anon & authenticated
-- memiliki izin akses tabel sesuai kebijakan RLS.
-- ============================================================================

grant usage on schema public to anon, authenticated;

-- Public read access (row filtering tetap dikontrol oleh RLS)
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

-- Public review submission (status='pending' dipaksa oleh RLS)
grant insert on public.reviews to anon, authenticated;

-- Admin CRUD access (otorisasi admin dipaksa oleh RLS is_admin())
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

-- Profiles: hanya user terautentikasi yang dapat membaca/memperbarui nama (role diproteksi RLS)
revoke all on public.profiles from anon;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
