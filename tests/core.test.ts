import { describe, expect, it } from "vitest";
import {
  formatRupiah,
  normalizeWhatsappNumber,
  sanitizeExternalUrl,
  slugify,
} from "../lib/utils/format";
import {
  calculateCartTotal,
  calculateItemSubtotal,
  calculateItemUnitPrice,
} from "../lib/utils/pricing";
import {
  buildWhatsAppCheckoutUrl,
  buildWhatsAppOrderMessage,
} from "../lib/utils/whatsapp";
import {
  productSchema,
  promotionSchema,
  publicReviewSchema,
} from "../lib/validations/schemas";
import type { CartItem } from "../types/database";

describe("Pricing utilities", () => {
  it("calculates unit price with variant adjustment and toppings", () => {
    const unit = calculateItemUnitPrice(15000, 2000, [
      { additionalPrice: 2000 },
      { additionalPrice: 3000 },
    ]);
    expect(unit).toBe(22000);
  });

  it("enforces minimum quantity of 1 for item subtotal", () => {
    expect(calculateItemSubtotal(15000, 0)).toBe(15000);
    expect(calculateItemSubtotal(15000, 3)).toBe(45000);
  });

  it("calculates grand total across cart items", () => {
    const items: Pick<CartItem, "unitPrice" | "quantity">[] = [
      { unitPrice: 17000, quantity: 2 },
      { unitPrice: 22000, quantity: 1 },
    ];
    expect(calculateCartTotal(items)).toBe(56000);
  });
});

describe("Format & sanitization utilities", () => {
  it("normalizes Indonesian WhatsApp numbers", () => {
    expect(normalizeWhatsappNumber("0812-3456-7890")).toEqual({
      valid: true,
      normalized: "6281234567890",
    });
    expect(normalizeWhatsappNumber("+62 899 629 3084")).toEqual({
      valid: true,
      normalized: "628996293084",
    });
    expect(normalizeWhatsappNumber("123")).toEqual({
      valid: false,
      normalized: "123",
    });
  });

  it("sanitizes URLs and blocks unsafe protocols", () => {
    expect(sanitizeExternalUrl("https://maps.app.goo.gl/abc")).toBe(
      "https://maps.app.goo.gl/abc"
    );
    expect(sanitizeExternalUrl("#menu")).toBe("#menu");
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeExternalUrl("data:text/html,hi")).toBeNull();
  });

  it("formats Rupiah and slugifies strings", () => {
    expect(formatRupiah(15000)).toBe("Rp 15.000");
    expect(slugify("Pangsit Chili Oil!")).toBe("pangsit-chili-oil");
  });
});

describe("WhatsApp checkout generation", () => {
  const sampleItems: CartItem[] = [
    {
      key: "item-1",
      productId: "p1",
      productName: "Pangsit Chili Oil",
      variantId: "v1",
      variantName: "Pedas Level 2",
      variantAdjustment: 0,
      toppings: [{ id: "t1", name: "Extra Chili Oil", additionalPrice: 2000 }],
      notes: "Daun bawang dipisah",
      basePrice: 15000,
      unitPrice: 17000,
      quantity: 2,
    },
  ];

  it("rejects checkout when outlet WhatsApp number is not verified", () => {
    const res = buildWhatsAppCheckoutUrl({
      brandName: "Special Pangsit",
      outlet: {
        name: "Outlet Kuningan",
        whatsapp_number: "6281234567890",
        whatsapp_verified: false,
      },
      customerName: "Budi",
      pickupMethod: "Takeaway",
      paymentMethod: "QRIS",
      items: sampleItems,
    });
    expect(res.ok).toBe(false);
  });

  it("generates encoded WhatsApp checkout URL for verified outlet", () => {
    const res = buildWhatsAppCheckoutUrl({
      brandName: "Special Pangsit",
      outlet: {
        name: "Outlet Kuningan",
        whatsapp_number: "081234567890",
        whatsapp_verified: true,
      },
      customerName: "Budi",
      pickupMethod: "Dine In",
      paymentMethod: "Tunai (Cash)",
      items: sampleItems,
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.url.startsWith("https://wa.me/6281234567890?text=")).toBe(
        true
      );
      expect(res.message).toContain("*Pangsit Chili Oil* (2x) - Rp 34.000");
      expect(res.message).toContain("Varian: Pedas Level 2");
      expect(res.message).toContain("Topping: Extra Chili Oil");
      expect(res.message).toContain("Catatan: Daun bawang dipisah");
      expect(res.message).toContain("*Total Pesanan: Rp 34.000*");
    }
  });

  it("builds message with all required fields", () => {
    const msg = buildWhatsAppOrderMessage({
      outlet: {
        name: "Outlet Ciawigebang",
        whatsapp_number: "628997630220",
        whatsapp_verified: true,
      },
      customerName: "Siti",
      pickupMethod: "Delivery",
      paymentMethod: "Transfer Bank",
      items: sampleItems,
    });
    expect(msg).toContain("Outlet Ciawigebang");
    expect(msg).toContain("Siti");
    expect(msg).toContain("Delivery");
    expect(msg).toContain("Transfer Bank");
  });
});

describe("Zod validation schemas", () => {
  it("rejects honeypot spam on public review submission", () => {
    const res = publicReviewSchema.safeParse({
      outlet_id: "11111111-1111-4111-8111-111111111111",
      customer_name: "Andi",
      message: "Pangsitnya enak sekali!",
      rating: 5,
      website_url: "https://spam.example",
    });
    expect(res.success).toBe(false);
  });

  it("validates integer base_price for products", () => {
    const res = productSchema.safeParse({
      category_id: "11111111-1111-4111-8111-111111111111",
      name: "Wonton Rebus",
      slug: "wonton-rebus",
      base_price: 15000.5,
    });
    expect(res.success).toBe(false);
  });

  it("rejects promotions where ends_at is earlier than starts_at", () => {
    const res = promotionSchema.safeParse({
      placement: "card",
      title: "Promo Akhir Pekan",
      starts_at: "2026-12-10T10:00",
      ends_at: "2026-12-09T10:00",
    });
    expect(res.success).toBe(false);
  });
});
