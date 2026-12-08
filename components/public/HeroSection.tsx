"use client";

import Image from "next/image";
import { Utensils } from "lucide-react";
import { formatRupiah, sanitizeExternalUrl } from "@/lib/utils/format";
import type { ProductWithRelations, SiteSettings } from "@/types/database";

interface HeroSectionProps {
  settings: SiteSettings;
  featuredProduct: ProductWithRelations | null;
  onOpenProduct: (product: ProductWithRelations) => void;
}

const FALLBACK_HERO_IMAGE =
  "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=85";

export function HeroSection({
  settings,
  featuredProduct,
  onOpenProduct,
}: HeroSectionProps) {
  const ctaUrl = sanitizeExternalUrl(settings.hero_cta_url) || "#menu";
  const heroImg =
    settings.hero_image_path ||
    featuredProduct?.image_path ||
    FALLBACK_HERO_IMAGE;

  return (
    <section id="beranda" className="hero-glow pt-10 pb-16 md:py-20 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lightRed border border-brand-red/20 text-[11px] font-bold tracking-wider uppercase text-brand-darkRed">
              <span className="w-2 h-2 rounded-full bg-brand-red" />
              <span>{settings.hero_badge}</span>
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[52px] leading-[1.12] tracking-tight text-brand-dark">
              {settings.hero_headline} <br />
              <span className="text-brand-red">{settings.hero_highlight}</span>
            </h1>

            <p className="text-sm sm:text-base text-brand-gray leading-relaxed max-w-md">
              {settings.hero_description}
            </p>

            {/* Quick Links */}
            <div className="pt-2 space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-gray">
                Pesan Cepat via Aplikasi:
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="#lokasi"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-brand-sunflower/50 bg-white hover:border-brand-red/50 text-xs font-semibold text-brand-dark shadow-sm transition"
                >
                  <span className="w-2 h-2 rounded-full bg-brand-red" /> GoFood
                </a>
                <a
                  href="#lokasi"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-brand-sunflower/50 bg-white hover:border-emerald-400 text-xs font-semibold text-brand-dark shadow-sm transition"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" /> GrabFood
                </a>
                <a
                  href="#lokasi"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-brand-sunflower/50 bg-white hover:border-brand-spritz text-xs font-semibold text-brand-dark shadow-sm transition"
                >
                  <span className="w-2 h-2 rounded-full bg-brand-spritz" /> ShopeeFood
                </a>
                <a
                  href={ctaUrl}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-brand-red hover:bg-brand-darkRed text-brand-cream text-xs font-bold shadow-redGlow transition"
                >
                  <Utensils className="w-3.5 h-3.5" />
                  {settings.hero_cta_label || "Lihat Menu"}
                </a>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md aspect-square sm:aspect-[5/4] rounded-tl-[56px] rounded-br-[56px] rounded-tr-3xl rounded-bl-3xl overflow-hidden shadow-2xl ring-2 ring-brand-sunflower/45 group bg-brand-lightRed">
              <Image
                src={heroImg}
                alt={settings.hero_image_alt || settings.brand_name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 448px"
                className="object-cover group-hover:scale-105 transition duration-700"
              />

              {(settings.hero_sticker_top || settings.hero_sticker_bottom) && (
                <div className="absolute top-5 right-5 z-10 w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-full bg-brand-red text-brand-cream border-2 border-brand-sunflower/80 shadow-lg flex flex-col items-center justify-center text-center leading-tight p-2 rotate-6 group-hover:rotate-12 transition-transform">
                  {settings.hero_sticker_top && (
                    <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider">
                      {settings.hero_sticker_top}
                    </span>
                  )}
                  {settings.hero_sticker_bottom && (
                    <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-brand-sunflower">
                      {settings.hero_sticker_bottom}
                    </span>
                  )}
                </div>
              )}

              {featuredProduct && (
                <button
                  type="button"
                  onClick={() => onOpenProduct(featuredProduct)}
                  className="cursor-pointer text-left absolute bottom-5 left-5 right-5 sm:right-auto z-10 bg-brand-cream/95 backdrop-blur-md rounded-2xl px-4 py-3 shadow-lg border border-brand-sunflower/50 flex items-center justify-between gap-5 hover:scale-[1.02] transition"
                >
                  <div className="min-w-0">
                    <h2 className="font-display font-extrabold text-sm sm:text-base text-brand-dark leading-tight truncate">
                      {featuredProduct.name}
                    </h2>
                    <p className="text-[11px] text-brand-gray mt-0.5 line-clamp-1">
                      {featuredProduct.short_description ||
                        featuredProduct.description ||
                        "Racikan spesial dapur kami."}
                    </p>
                  </div>
                  <span className="font-display font-extrabold text-xs sm:text-sm text-brand-red shrink-0">
                    {formatRupiah(featuredProduct.base_price)}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
