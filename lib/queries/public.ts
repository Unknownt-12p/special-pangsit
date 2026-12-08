import { cacheLife, cacheTag } from "next/cache";
import { DEFAULT_SITE_SETTINGS } from "@/lib/constants/defaults";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { resolveMediaUrl } from "@/lib/supabase/storage";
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

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("site-settings");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return DEFAULT_SITE_SETTINGS;

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("singleton", true)
    .maybeSingle<SiteSettings>();

  if (error || !data) {
    return DEFAULT_SITE_SETTINGS;
  }

  return {
    ...data,
    logo_path: resolveMediaUrl("site-assets", data.logo_path),
    hero_image_path: resolveMediaUrl("site-assets", data.hero_image_path),
    og_image_path: resolveMediaUrl("site-assets", data.og_image_path),
  };
}

export async function getActiveAnnouncements(): Promise<Announcement[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("announcements");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) return [];
  return data as Announcement[];
}

export async function getActivePromotions(): Promise<Promotion[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("promotions");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("promotions")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) return [];

  const now = Date.now();
  return (data as Promotion[])
    .filter((promo) => {
      if (promo.starts_at && new Date(promo.starts_at).getTime() > now) {
        return false;
      }
      if (promo.ends_at && new Date(promo.ends_at).getTime() < now) {
        return false;
      }
      return true;
    })
    .map((promo) => ({
      ...promo,
      image_path: resolveMediaUrl("promotion-images", promo.image_path),
    }));
}

export async function getActiveMenuData(): Promise<{
  categories: Category[];
  products: ProductWithRelations[];
}> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories", "products");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return { categories: [], products: [] };

  const [catRes, prodRes] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase
      .from("products")
      .select(
        `
        *,
        category:categories!inner(id, name, slug, is_active),
        variants:product_variants(*),
        toppings:product_toppings(*)
      `
      )
      .eq("is_active", true)
      .eq("categories.is_active", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
  ]);

  const categories = (catRes.data as Category[] | null) ?? [];
  const rawProducts = (prodRes.data as ProductWithRelations[] | null) ?? [];

  const products: ProductWithRelations[] = rawProducts.map((product) => ({
    ...product,
    image_path: resolveMediaUrl("menu-images", product.image_path),
    variants: (product.variants ?? [])
      .filter((v) => v.is_active)
      .sort((a, b) => a.sort_order - b.sort_order),
    toppings: (product.toppings ?? [])
      .filter((t) => t.is_active)
      .sort((a, b) => a.sort_order - b.sort_order),
  }));

  return { categories, products };
}

export async function getActiveGalleryItems(): Promise<GalleryItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("gallery");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("gallery_items")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) return [];

  return (data as GalleryItem[]).map((item) => ({
    ...item,
    image_path: resolveMediaUrl("gallery-images", item.image_path) || "",
  }));
}

export async function getApprovedReviews(): Promise<Review[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("reviews");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("reviews")
    .select("*, outlet:outlets(id, name, slug)")
    .eq("status", "approved")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(12);

  if (error || !data) return [];
  return data as Review[];
}

export async function getActiveOutlets(): Promise<OutletWithLinks[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("outlets");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("outlets")
    .select("*, platform_links:outlet_platform_links(*)")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error || !data) return [];

  return (data as OutletWithLinks[]).map((outlet) => ({
    ...outlet,
    platform_links: (outlet.platform_links ?? [])
      .filter((l) => l.is_active)
      .sort((a, b) => a.sort_order - b.sort_order),
  }));
}
