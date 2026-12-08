import { requireAdminPage } from "@/lib/supabase/auth";
import type {
  Announcement,
  Category,
  GalleryItem,
  OutletWithLinks,
  ProductWithRelations,
  Promotion,
  Review,
  SiteSettings,
} from "@/types/database";

export async function getAdminOverviewStats() {
  const { supabase } = await requireAdminPage();

  const [
    productsRes,
    categoriesRes,
    promotionsRes,
    pendingReviewsRes,
    outletsRes,
    unverifiedOutletsRes,
  ] = await Promise.all([
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("categories")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("promotions")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true),
    supabase
      .from("reviews")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("outlets")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("outlets")
      .select("id, name")
      .eq("whatsapp_verified", false),
  ]);

  return {
    activeProducts: productsRes.count ?? 0,
    activeCategories: categoriesRes.count ?? 0,
    activePromotions: promotionsRes.count ?? 0,
    pendingReviews: pendingReviewsRes.count ?? 0,
    activeOutlets: outletsRes.count ?? 0,
    unverifiedOutlets:
      (unverifiedOutletsRes.data as Array<{ id: string; name: string }> | null) ??
      [],
  };
}

export async function getAdminCategories(): Promise<Category[]> {
  const { supabase } = await requireAdminPage();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  return (data as Category[]) ?? [];
}

export async function getAdminProducts(): Promise<ProductWithRelations[]> {
  const { supabase } = await requireAdminPage();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      category:categories(id, name, slug, is_active),
      variants:product_variants(*),
      toppings:product_toppings(*)
    `
    )
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  return (data as ProductWithRelations[]) ?? [];
}

export async function getAdminProductById(
  id: string
): Promise<ProductWithRelations | null> {
  const { supabase } = await requireAdminPage();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      category:categories(id, name, slug, is_active),
      variants:product_variants(*),
      toppings:product_toppings(*)
    `
    )
    .eq("id", id)
    .maybeSingle<ProductWithRelations>();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    ...data,
    variants: [...(data.variants ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    ),
    toppings: [...(data.toppings ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    ),
  };
}

export async function getAdminPromotions(): Promise<Promotion[]> {
  const { supabase } = await requireAdminPage();
  const { data, error } = await supabase
    .from("promotions")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data as Promotion[]) ?? [];
}

export async function getAdminAnnouncements(): Promise<Announcement[]> {
  const { supabase } = await requireAdminPage();
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data as Announcement[]) ?? [];
}

export async function getAdminGalleryItems(): Promise<GalleryItem[]> {
  const { supabase } = await requireAdminPage();
  const { data, error } = await supabase
    .from("gallery_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data as GalleryItem[]) ?? [];
}

export async function getAdminReviews(): Promise<Review[]> {
  const { supabase } = await requireAdminPage();
  const { data, error } = await supabase
    .from("reviews")
    .select("*, outlet:outlets(id, name, slug)")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data as Review[]) ?? [];
}

export async function getAdminOutlets(): Promise<OutletWithLinks[]> {
  const { supabase } = await requireAdminPage();
  const { data, error } = await supabase
    .from("outlets")
    .select("*, platform_links:outlet_platform_links(*)")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  return ((data as OutletWithLinks[]) ?? []).map((o) => ({
    ...o,
    platform_links: [...(o.platform_links ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    ),
  }));
}

export async function getAdminSiteSettings(): Promise<SiteSettings | null> {
  const { supabase } = await requireAdminPage();
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("singleton", true)
    .maybeSingle<SiteSettings>();

  if (error) throw new Error(error.message);
  return data;
}
