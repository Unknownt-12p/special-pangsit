"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Search } from "lucide-react";
import { formatRupiah } from "@/lib/utils/format";
import type { Category, ProductWithRelations } from "@/types/database";

interface MenuSectionProps {
  categories: Category[];
  products: ProductWithRelations[];
  onSelectProduct: (product: ProductWithRelations) => void;
}

const FALLBACK_MENU_IMG =
  "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=400&q=80";

export function MenuSection({
  categories,
  products,
  onSelectProduct,
}: MenuSectionProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Only show categories that actually have at least one active product
  const visibleCategories = useMemo(() => {
    const productCatIds = new Set(products.map((p) => p.category_id));
    return categories.filter((c) => productCatIds.has(c.id));
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCategory =
        selectedSlug === "all" || item.category?.slug === selectedSlug;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.short_description || "").toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedSlug, searchQuery]);

  return (
    <section id="menu" className="py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-lg mx-auto mb-8">
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-dark">
          Eksplorasi <span className="text-brand-red">Menu.</span>
        </h2>
        <p className="text-xs sm:text-sm text-brand-gray mt-1.5">
          Pilih kategori minuman segar dan makanan lezat sesuai seleramu.
        </p>
      </div>

      {products.length > 0 && (
        <div className="mb-8 space-y-4">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSlug("all")}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                selectedSlug === "all"
                  ? "bg-brand-red text-brand-cream border-brand-red shadow-redGlow"
                  : "bg-white text-brand-gray border-brand-sunflower/40 hover:border-brand-red/40 hover:text-brand-red"
              }`}
            >
              Semua
            </button>
            {visibleCategories.map((cat) => {
              const active = selectedSlug === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedSlug(cat.slug)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? "bg-brand-red text-brand-cream border-brand-red shadow-redGlow"
                      : "bg-white text-brand-gray border-brand-sunflower/40 hover:border-brand-red/40 hover:text-brand-red"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="max-w-xs mx-auto relative">
            <Search className="w-3.5 h-3.5 text-brand-gray absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari menu favoritmu..."
              aria-label="Cari menu"
              className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white border border-brand-sunflower/45 text-xs text-brand-dark placeholder:text-brand-gray/70 focus:outline-none focus:border-brand-red"
            />
          </div>
        </div>
      )}

      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl bg-white border border-brand-sunflower/40 p-10 text-center max-w-md mx-auto shadow-card">
          <p className="font-display font-bold text-sm text-brand-dark">
            Belum ada menu yang sesuai
          </p>
          <p className="text-xs text-brand-gray mt-1">
            {products.length === 0
              ? "Menu sedang disiapkan oleh admin Special Pangsit."
              : "Coba ubah kata kunci pencarian atau pilih kategori lain."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredProducts.map((item) => (
            <article
              key={item.id}
              className={`bg-white rounded-3xl overflow-hidden border border-brand-sunflower/40 shadow-card transition duration-300 flex flex-col justify-between group ${
                item.is_available
                  ? "hover:border-brand-red/50 hover:shadow-soft hover:-translate-y-1"
                  : "opacity-80"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectProduct(item)}
                className="text-left flex flex-col justify-between flex-1 cursor-pointer"
              >
                <div className="w-full">
                  <div className="relative w-full aspect-square bg-brand-cream/60 overflow-hidden">
                    <Image
                      src={item.image_path || FALLBACK_MENU_IMG}
                      alt={item.image_alt || item.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 25vw"
                      className={`object-cover transition duration-500 ${
                        item.is_available
                          ? "group-hover:scale-105"
                          : "grayscale-[45%]"
                      }`}
                    />
                    {item.badge && item.is_available && (
                      <span className="absolute top-3 left-3 bg-brand-red text-brand-cream border border-brand-sunflower/45 text-[11px] font-semibold px-3 py-1 rounded-full shadow-sm">
                        {item.badge}
                      </span>
                    )}
                    {!item.is_available && (
                      <span className="absolute top-3 left-3 bg-brand-dark/90 text-brand-sunflower border border-brand-sunflower/40 text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                        Stok Habis
                      </span>
                    )}
                  </div>

                  <div className="px-4 pt-4">
                    <span className="block text-xs font-medium text-brand-spritz">
                      {item.category?.name || "Menu"}
                    </span>
                    <h3 className="font-display font-bold text-base text-brand-dark group-hover:text-brand-red transition mt-0.5 line-clamp-1">
                      {item.name}
                    </h3>
                    {item.short_description && (
                      <p className="text-[11px] text-brand-gray mt-1 line-clamp-2">
                        {item.short_description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="w-full px-4 pb-4 pt-3 flex items-center justify-between">
                  <span className="font-display font-extrabold text-sm text-brand-red">
                    {formatRupiah(item.base_price)}
                  </span>
                  <span className="text-xs font-semibold text-brand-gray group-hover:text-brand-red transition">
                    {item.is_available ? "+ Pesan" : "Lihat Detail"}
                  </span>
                </div>
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
