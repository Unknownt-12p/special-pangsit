"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { formatRupiah } from "@/lib/utils/format";
import {
  calculateItemSubtotal,
  calculateItemUnitPrice,
} from "@/lib/utils/pricing";
import type {
  CartItem,
  ProductTopping,
  ProductVariant,
  ProductWithRelations,
} from "@/types/database";

interface ProductDetailModalProps {
  product: ProductWithRelations | null;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80";

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  if (!product) return null;

  return (
    <ProductDetailModalContent
      key={product.id}
      product={product}
      onClose={onClose}
      onAddToCart={onAddToCart}
    />
  );
}

function ProductDetailModalContent({
  product,
  onClose,
  onAddToCart,
}: {
  product: ProductWithRelations;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}) {
  const defaultVariant = useMemo(() => {
    if (product.variants.length === 0) return null;
    return (
      product.variants.find((v) => v.is_default) ||
      (product.is_variant_required ? product.variants[0] : null)
    );
  }, [product]);

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    defaultVariant
  );
  const [selectedToppings, setSelectedToppings] = useState<ProductTopping[]>(
    []
  );
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const variantAdjustment = selectedVariant?.price_adjustment ?? 0;
  const unitPrice = calculateItemUnitPrice(
    product.base_price,
    variantAdjustment,
    selectedToppings.map((t) => ({ additionalPrice: t.additional_price }))
  );
  const totalPrice = calculateItemSubtotal(unitPrice, quantity);

  const missingRequiredVariant =
    product.is_variant_required &&
    product.variants.length > 0 &&
    !selectedVariant;

  function toggleTopping(topping: ProductTopping) {
    setSelectedToppings((prev) =>
      prev.some((t) => t.id === topping.id)
        ? prev.filter((t) => t.id !== topping.id)
        : [...prev, topping]
    );
  }

  function handleConfirm() {
    if (!product.is_available || missingRequiredVariant) return;

    const sortedToppings = [...selectedToppings].sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    const trimmedNotes = notes.trim();
    const key = [
      product.id,
      selectedVariant?.id || "none",
      sortedToppings.map((t) => t.id).join(","),
      trimmedNotes,
    ].join("::");

    onAddToCart({
      key,
      productId: product.id,
      productName: product.name,
      variantId: selectedVariant?.id ?? null,
      variantName: selectedVariant?.name ?? null,
      variantAdjustment,
      toppings: sortedToppings.map((t) => ({
        id: t.id,
        name: t.name,
        additionalPrice: t.additional_price,
      })),
      notes: trimmedNotes,
      basePrice: product.base_price,
      unitPrice,
      quantity,
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/65 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-[28px] max-w-md w-full overflow-hidden shadow-2xl border border-brand-sunflower/40 my-auto">
        {/* Header */}
        <div className="relative bg-brand-red h-52 sm:h-56 w-full overflow-hidden">
          <Image
            src={product.image_path || FALLBACK_IMG}
            alt={product.image_alt || product.name}
            fill
            sizes="448px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-darkRed/90 via-brand-red/25 to-brand-dark/30" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal produk"
            className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-brand-dark/45 hover:bg-brand-dark/70 text-brand-cream flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <span className="absolute bottom-4 left-5 z-10 bg-brand-cream text-brand-red text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm border border-brand-sunflower/50">
            {product.category?.name || "MENU"}
          </span>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[60vh] overflow-y-auto custom-scrollbar">
          <div>
            <div className="flex items-start justify-between gap-3">
              <h3
                id="pm-title"
                className="font-display font-extrabold text-lg sm:text-xl text-brand-dark leading-tight"
              >
                {product.name}
              </h3>
              <span className="font-display font-extrabold text-base sm:text-lg text-brand-red shrink-0">
                {formatRupiah(product.base_price)}
              </span>
            </div>
            {(product.description || product.short_description) && (
              <p className="text-xs text-brand-gray mt-1.5 leading-relaxed">
                {product.description || product.short_description}
              </p>
            )}
            {!product.is_available && (
              <p className="mt-2 text-xs font-semibold text-brand-darkRed bg-brand-lightRed px-3 py-2 rounded-xl border border-brand-red/25">
                Maaf, menu ini sedang tidak tersedia / habis.
              </p>
            )}
          </div>

          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <label className="block font-display font-bold text-xs text-brand-dark">
                {product.variant_title || "Pilih Varian"}
                {product.is_variant_required && (
                  <span className="text-brand-red ml-1">*</span>
                )}
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {product.variants.map((variant) => {
                  const isSelected = selectedVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() =>
                        setSelectedVariant((prev) =>
                          prev?.id === variant.id && !product.is_variant_required
                            ? null
                            : variant
                        )
                      }
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition text-center cursor-pointer ${
                        isSelected
                          ? "border-brand-red bg-brand-lightRed text-brand-darkRed"
                          : "border-brand-sunflower/40 bg-white text-brand-dark hover:border-brand-red/40"
                      }`}
                    >
                      <span>{variant.name}</span>
                      {variant.price_adjustment !== 0 && (
                        <span className="block text-[10px] font-bold text-brand-red mt-0.5">
                          {variant.price_adjustment > 0 ? "+" : ""}
                          {formatRupiah(variant.price_adjustment)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {product.toppings.length > 0 && (
            <div className="space-y-2.5">
              <label className="block font-display font-bold text-xs text-brand-dark">
                Extra Topping (Opsional)
              </label>
              <div className="space-y-2">
                {product.toppings.map((topping) => {
                  const checked = selectedToppings.some(
                    (t) => t.id === topping.id
                  );
                  return (
                    <label
                      key={topping.id}
                      className={`cursor-pointer flex items-center justify-between px-3.5 py-2.5 rounded-xl border transition ${
                        checked
                          ? "border-brand-red bg-brand-lightRed/60"
                          : "border-brand-sunflower/40 bg-white hover:border-brand-red/40"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTopping(topping)}
                          className="w-4 h-4 rounded-sm accent-brand-red cursor-pointer"
                        />
                        <span className="text-xs font-medium text-brand-dark">
                          {topping.name}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-brand-red">
                        +{formatRupiah(topping.additional_price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label
              htmlFor="pm-notes"
              className="block font-display font-bold text-xs text-brand-dark"
            >
              Catatan
            </label>
            <input
              type="text"
              id="pm-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={150}
              placeholder={
                product.note_placeholder || "Contoh: Daun bawang dipisah..."
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-sunflower/45 text-xs text-brand-dark placeholder:text-brand-gray/60 focus:outline-none focus:border-brand-red"
            />
          </div>
        </div>

        {/* Sticky Bottom Bar */}
        <div className="px-5 sm:px-6 py-4 bg-brand-cream/70 border-t border-brand-sunflower/35 flex items-center gap-3">
          <div className="flex items-center justify-between bg-white border border-brand-sunflower/45 rounded-full px-3 py-2 w-28 shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Kurangi jumlah"
              className="w-6 h-6 flex items-center justify-center text-brand-gray hover:text-brand-red font-bold text-base transition cursor-pointer"
            >
              -
            </button>
            <span className="font-display font-bold text-sm text-brand-dark">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Tambah jumlah"
              className="w-6 h-6 flex items-center justify-center text-brand-gray hover:text-brand-red font-bold text-base transition cursor-pointer"
            >
              +
            </button>
          </div>

          <button
            type="button"
            disabled={!product.is_available || missingRequiredVariant}
            onClick={handleConfirm}
            className="flex-1 bg-brand-red hover:bg-brand-darkRed disabled:opacity-50 disabled:cursor-not-allowed text-brand-cream font-display font-bold text-xs sm:text-sm py-3 px-4 rounded-full shadow-redGlow transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {product.is_available ? (
              <>
                <span>Tambah</span>
                <span>•</span>
                <span>{formatRupiah(totalPrice)}</span>
              </>
            ) : (
              <span>Stok Habis</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
