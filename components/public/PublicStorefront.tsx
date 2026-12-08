"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { AnnouncementTicker } from "./AnnouncementTicker";
import { PromotionsSection } from "./PromotionsSection";
import { MenuSection } from "./MenuSection";
import { GalleryCarousel } from "./GalleryCarousel";
import { TestimonialsSection } from "./TestimonialsSection";
import { LocationsSection } from "./LocationsSection";
import { Footer } from "./Footer";
import { ProductDetailModal } from "./ProductDetailModal";
import { CartDrawer } from "./CartDrawer";
import { calculateItemUnitPrice } from "@/lib/utils/pricing";
import type {
  Announcement,
  CartItem,
  Category,
  GalleryItem,
  OutletWithLinks,
  ProductWithRelations,
  Promotion,
  Review,
  SiteSettings,
} from "@/types/database";

const CART_STORAGE_KEY = "special_pangsit_cart_v1";
const CART_EVENT = "special_pangsit_cart_change";

function subscribeToCart(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CART_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CART_EVENT, callback);
  };
}

function getCartSnapshot(): string {
  try {
    return window.localStorage.getItem(CART_STORAGE_KEY) || "[]";
  } catch {
    return "[]";
  }
}

function getServerCartSnapshot(): string {
  return "[]";
}

function writeCartStorage(items: CartItem[]) {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function reconcileCart(
  rawJson: string,
  products: ProductWithRelations[]
): CartItem[] {
  try {
    const parsed = JSON.parse(rawJson) as CartItem[];
    if (!Array.isArray(parsed)) return [];
    const productMap = new Map(products.map((p) => [p.id, p]));

    return parsed
      .filter((item) => {
        const p = productMap.get(item.productId);
        return Boolean(p && p.is_available);
      })
      .map((item) => {
        const p = productMap.get(item.productId)!;
        const matchedVariant = item.variantId
          ? p.variants.find((v) => v.id === item.variantId)
          : null;
        const matchedToppings = item.toppings
          .map((t) => p.toppings.find((pt) => pt.id === t.id))
          .filter((t): t is NonNullable<typeof t> => Boolean(t));

        const variantAdj = matchedVariant?.price_adjustment ?? 0;
        const unitPrice = calculateItemUnitPrice(
          p.base_price,
          variantAdj,
          matchedToppings.map((t) => ({
            additionalPrice: t.additional_price,
          }))
        );

        return {
          ...item,
          productName: p.name,
          variantName: matchedVariant?.name ?? item.variantName,
          variantAdjustment: variantAdj,
          toppings: matchedToppings.map((t) => ({
            id: t.id,
            name: t.name,
            additionalPrice: t.additional_price,
          })),
          basePrice: p.base_price,
          unitPrice,
          quantity: Math.max(1, Math.trunc(item.quantity)),
        };
      });
  } catch {
    return [];
  }
}

interface PublicStorefrontProps {
  settings: SiteSettings;
  announcements: Announcement[];
  promotions: Promotion[];
  categories: Category[];
  products: ProductWithRelations[];
  galleryItems: GalleryItem[];
  reviews: Review[];
  outlets: OutletWithLinks[];
  isSupabaseConfigured: boolean;
}

export function PublicStorefront({
  settings,
  announcements,
  promotions,
  categories,
  products,
  galleryItems,
  reviews,
  outlets,
  isSupabaseConfigured,
}: PublicStorefrontProps) {
  const rawCartJson = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerCartSnapshot
  );

  const cartItems = useMemo(
    () => reconcileCart(rawCartJson, products),
    [rawCartJson, products]
  );

  const [activeProduct, setActiveProduct] =
    useState<ProductWithRelations | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedOutletId, setSelectedOutletId] = useState<string>(
    outlets[0]?.id || ""
  );

  const featuredProduct = useMemo(() => {
    return (
      products.find((p) => p.is_featured && p.is_available) ||
      products.find((p) => p.is_available) ||
      null
    );
  }, [products]);

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  function handleAddToCart(newItem: CartItem) {
    const existingIdx = cartItems.findIndex((i) => i.key === newItem.key);
    const next =
      existingIdx > -1
        ? cartItems.map((item, idx) =>
            idx === existingIdx
              ? { ...item, quantity: item.quantity + newItem.quantity }
              : item
          )
        : [...cartItems, newItem];

    writeCartStorage(next);
    setActiveProduct(null);
    setIsCartOpen(true);
  }

  function handleChangeCartQty(key: string, delta: number) {
    const next = cartItems
      .map((item) =>
        item.key === key
          ? { ...item, quantity: item.quantity + delta }
          : item
      )
      .filter((item) => item.quantity > 0);
    writeCartStorage(next);
  }

  function handleOrderViaOutlet(outletId: string) {
    setSelectedOutletId(outletId);
    setIsCartOpen(true);
  }

  return (
    <>
      {!isSupabaseConfigured && (
        <div className="bg-brand-dark text-brand-sunflower text-xs px-4 py-2 text-center border-b border-brand-red">
          Database Supabase belum dikonfigurasi. Tambahkan{" "}
          <code className="font-mono bg-white/10 px-1.5 py-0.5 rounded">
            .env.local
          </code>{" "}
          dan jalankan migration/seed sesuai README untuk memuat konten dinamis.
        </div>
      )}

      <Navbar
        settings={settings}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main>
        <HeroSection
          settings={settings}
          featuredProduct={featuredProduct}
          onOpenProduct={(p) => setActiveProduct(p)}
        />

        <AnnouncementTicker announcements={announcements} />

        <PromotionsSection promotions={promotions} />

        <MenuSection
          categories={categories}
          products={products}
          onSelectProduct={(p) => setActiveProduct(p)}
        />

        <GalleryCarousel items={galleryItems} />

        <TestimonialsSection reviews={reviews} />

        <LocationsSection
          outlets={outlets}
          onOrderViaWhatsApp={handleOrderViaOutlet}
        />
      </main>

      <Footer settings={settings} outlets={outlets} />

      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onChangeQuantity={handleChangeCartQty}
        outlets={outlets}
        selectedOutletId={selectedOutletId}
        onSelectOutletId={setSelectedOutletId}
        brandName={settings.brand_name}
      />
    </>
  );
}
