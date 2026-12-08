import { z } from "zod";
import { normalizeWhatsappNumber, sanitizeExternalUrl } from "@/lib/utils/format";

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => {
    if (!val) return null;
    return val;
  })
  .refine(
    (val) => {
      if (!val) return true;
      return sanitizeExternalUrl(val) !== null;
    },
    { message: "URL harus diawali http://, https://, atau #anchor yang valid." }
  );

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter.").max(60),
  slug: z
    .string()
    .trim()
    .min(2, "Slug minimal 2 karakter.")
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."),
  description: z.string().trim().max(300).optional().nullable(),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_active: z.boolean().default(true),
});

export const productSchema = z.object({
  category_id: z.string().uuid("Pilih kategori yang valid."),
  name: z.string().trim().min(2, "Nama produk minimal 2 karakter.").max(100),
  slug: z
    .string()
    .trim()
    .min(2, "Slug minimal 2 karakter.")
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."),
  short_description: z.string().trim().max(200).optional().nullable(),
  description: z.string().trim().max(1000).optional().nullable(),
  base_price: z.coerce
    .number()
    .int("Harga harus bilangan bulat Rupiah.")
    .min(0, "Harga tidak boleh negatif.")
    .max(100000000),
  image_path: z.string().trim().optional().nullable(),
  image_alt: z.string().trim().max(150).optional().nullable(),
  badge: z.string().trim().max(40).optional().nullable(),
  variant_title: z.string().trim().max(100).optional().nullable(),
  note_placeholder: z.string().trim().max(120).optional().nullable(),
  is_variant_required: z.boolean().default(true),
  is_available: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export const productVariantSchema = z.object({
  product_id: z.string().uuid(),
  name: z.string().trim().min(1, "Nama varian wajib diisi.").max(80),
  price_adjustment: z.coerce.number().int().min(-1000000).max(10000000).default(0),
  is_default: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export const productToppingSchema = z.object({
  product_id: z.string().uuid(),
  name: z.string().trim().min(1, "Nama topping wajib diisi.").max(80),
  additional_price: z.coerce
    .number()
    .int("Harga tambahan harus bilangan bulat Rupiah.")
    .min(0, "Harga tambahan tidak boleh negatif.")
    .max(10000000)
    .default(0),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export const promotionSchema = z
  .object({
    placement: z.enum(["card", "wide_banner"]),
    title: z.string().trim().min(2, "Judul promo minimal 2 karakter.").max(120),
    description: z.string().trim().max(400).optional().nullable(),
    badge: z.string().trim().max(40).optional().nullable(),
    image_path: z.string().trim().optional().nullable(),
    image_alt: z.string().trim().max(150).optional().nullable(),
    cta_label: z.string().trim().max(50).optional().nullable(),
    cta_url: optionalUrlSchema,
    starts_at: z.string().trim().optional().nullable(),
    ends_at: z.string().trim().optional().nullable(),
    is_published: z.boolean().default(false),
    sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  })
  .refine(
    (data) => {
      if (data.starts_at && data.ends_at) {
        return new Date(data.ends_at) >= new Date(data.starts_at);
      }
      return true;
    },
    {
      message: "Tanggal berakhir harus sama dengan atau setelah tanggal mulai.",
      path: ["ends_at"],
    }
  );

export const announcementSchema = z.object({
  message: z.string().trim().min(3, "Pesan ticker minimal 3 karakter.").max(180),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_active: z.boolean().default(true),
});

export const galleryItemSchema = z.object({
  title: z.string().trim().min(2, "Judul galeri minimal 2 karakter.").max(120),
  tag: z.string().trim().max(40).optional().nullable(),
  caption: z.string().trim().max(300).optional().nullable(),
  image_path: z.string().trim().min(1, "Gambar galeri wajib diunggah."),
  image_alt: z.string().trim().max(150).optional().nullable(),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_active: z.boolean().default(true),
});

export const outletSchema = z.object({
  name: z.string().trim().min(2, "Nama outlet minimal 2 karakter.").max(100),
  slug: z
    .string()
    .trim()
    .min(2, "Slug minimal 2 karakter.")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."),
  address: z.string().trim().max(350).optional().nullable(),
  whatsapp_number: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((val) => (val ? val : null))
    .refine(
      (val) => {
        if (!val) return true;
        return normalizeWhatsappNumber(val).valid;
      },
      { message: "Nomor WhatsApp tidak valid. Gunakan format 08xxx atau 628xxx." }
    ),
  whatsapp_verified: z.boolean().default(false),
  opening_hours: z.string().trim().max(120).optional().nullable(),
  maps_url: optionalUrlSchema,
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export const outletPlatformLinkSchema = z.object({
  outlet_id: z.string().uuid(),
  platform_name: z.string().trim().min(2, "Nama platform wajib diisi.").max(50),
  url: z
    .string()
    .trim()
    .min(1, "URL wajib diisi.")
    .refine((val) => sanitizeExternalUrl(val) !== null, {
      message: "Masukkan URL http:// atau https:// yang valid.",
    }),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export const publicReviewSchema = z.object({
  outlet_id: z.string().uuid("Pilih cabang yang valid."),
  customer_name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama maksimal 80 karakter."),
  message: z
    .string()
    .trim()
    .min(5, "Ulasan minimal 5 karakter.")
    .max(500, "Ulasan maksimal 500 karakter."),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  // Honeypot field for basic spam protection
  website_url: z.string().max(0, "Spam terdeteksi.").optional().default(""),
});

export const reviewModerationSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]),
  is_featured: z.boolean().default(false),
  customer_label: z.string().trim().min(2).max(60).default("Pelanggan Reguler"),
});

export const siteSettingsSchema = z.object({
  brand_name: z.string().trim().min(2, "Nama merek wajib diisi.").max(80),
  logo_path: z.string().trim().optional().nullable(),
  logo_alt: z.string().trim().max(120).optional().nullable(),
  hero_badge: z.string().trim().min(2).max(80),
  hero_headline: z.string().trim().min(2).max(120),
  hero_highlight: z.string().trim().min(2).max(120),
  hero_description: z.string().trim().min(5).max(400),
  hero_image_path: z.string().trim().optional().nullable(),
  hero_image_alt: z.string().trim().max(120).optional().nullable(),
  hero_sticker_top: z.string().trim().max(30).optional().nullable(),
  hero_sticker_bottom: z.string().trim().max(30).optional().nullable(),
  hero_cta_label: z.string().trim().max(50).optional().nullable(),
  hero_cta_url: optionalUrlSchema,
  footer_description: z.string().trim().min(5).max(400),
  instagram_url: optionalUrlSchema,
  tiktok_url: optionalUrlSchema,
  whatsapp_url: optionalUrlSchema,
  copyright_text: z.string().trim().min(2).max(140),
  credit_text: z.string().trim().max(100).optional().nullable(),
  seo_title: z.string().trim().min(2).max(120),
  seo_description: z.string().trim().min(5).max(300),
  og_image_path: z.string().trim().optional().nullable(),
});
