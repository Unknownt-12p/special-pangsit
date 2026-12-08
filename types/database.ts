export type ReviewStatus = "pending" | "approved" | "rejected";
export type PromotionPlacement = "card" | "wide_banner";

export interface Profile {
  id: string;
  full_name: string | null;
  role: "admin";
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  name: string;
  price_adjustment: number;
  is_default: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductTopping {
  id: string;
  product_id: string;
  name: string;
  additional_price: number;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  base_price: number;
  image_path: string | null;
  image_alt: string | null;
  badge: string | null;
  variant_title: string | null;
  note_placeholder: string | null;
  is_variant_required: boolean;
  is_available: boolean;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductWithRelations extends Product {
  category: Pick<Category, "id" | "name" | "slug" | "is_active"> | null;
  variants: ProductVariant[];
  toppings: ProductTopping[];
}

export interface Promotion {
  id: string;
  placement: PromotionPlacement;
  title: string;
  description: string | null;
  badge: string | null;
  image_path: string | null;
  image_alt: string | null;
  cta_label: string | null;
  cta_url: string | null;
  starts_at: string | null;
  ends_at: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Announcement {
  id: string;
  message: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  tag: string | null;
  caption: string | null;
  image_path: string;
  image_alt: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OutletPlatformLink {
  id: string;
  outlet_id: string;
  platform_name: string;
  url: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Outlet {
  id: string;
  name: string;
  slug: string;
  address: string | null;
  whatsapp_number: string | null;
  whatsapp_verified: boolean;
  opening_hours: string | null;
  maps_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface OutletWithLinks extends Outlet {
  platform_links: OutletPlatformLink[];
}

export interface Review {
  id: string;
  outlet_id: string | null;
  customer_name: string;
  customer_label: string;
  message: string;
  rating: number | null;
  status: ReviewStatus;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  outlet?: Pick<Outlet, "id" | "name" | "slug"> | null;
}

export interface SiteSettings {
  id: string;
  singleton: boolean;
  brand_name: string;
  logo_path: string | null;
  logo_alt: string | null;
  hero_badge: string;
  hero_headline: string;
  hero_highlight: string;
  hero_description: string;
  hero_image_path: string | null;
  hero_image_alt: string | null;
  hero_sticker_top: string | null;
  hero_sticker_bottom: string | null;
  hero_cta_label: string | null;
  hero_cta_url: string | null;
  footer_description: string;
  instagram_url: string | null;
  tiktok_url: string | null;
  whatsapp_url: string | null;
  copyright_text: string;
  credit_text: string | null;
  seo_title: string;
  seo_description: string;
  og_image_path: string | null;
  created_at: string;
  updated_at: string;
}

export type StorageBucket =
  | "menu-images"
  | "promotion-images"
  | "gallery-images"
  | "site-assets";

export interface CartItem {
  key: string;
  productId: string;
  productName: string;
  variantId: string | null;
  variantName: string | null;
  variantAdjustment: number;
  toppings: Array<{
    id: string;
    name: string;
    additionalPrice: number;
  }>;
  notes: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  message: string;
  data?: T;
  fieldErrors?: Record<string, string[]>;
}
