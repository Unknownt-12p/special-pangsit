"use client";

import { useState } from "react";
import { Menu, ShoppingCart, X } from "lucide-react";
import { BrandLogoMark } from "@/components/shared/BrandLogoMark";
import type { SiteSettings } from "@/types/database";

interface NavbarProps {
  settings: SiteSettings;
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: "#beranda", label: "Beranda" },
  { href: "#promo", label: "Promo" },
  { href: "#menu", label: "Menu" },
  { href: "#galeri", label: "Galeri" },
  { href: "#ulasan", label: "Ulasan" },
  { href: "#lokasi", label: "Lokasi" },
];

export function Navbar({ settings, cartCount, onOpenCart }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-brand-cream/90 backdrop-blur-md border-b border-brand-sunflower/35">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <a
          href="#beranda"
          className="flex items-center gap-2.5 font-display font-extrabold text-lg tracking-tight text-brand-red group"
        >
          <BrandLogoMark
            logoPath={settings.logo_path}
            logoAlt={settings.logo_alt}
            brandName={settings.brand_name}
            className="group-hover:scale-105 transition-transform"
          />
          <span>{settings.brand_name}</span>
        </a>

        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-7 text-xs font-semibold text-brand-gray"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-brand-red transition"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Buka Keranjang Pesanan"
            title="Keranjang Pesanan"
            className="relative bg-brand-red hover:bg-brand-darkRed text-brand-cream w-9 h-9 rounded-full flex items-center justify-center transition shadow-redGlow cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 rounded-full bg-brand-dark text-brand-sunflower text-[10px] font-bold flex items-center justify-center border border-brand-cream">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu Navigasi"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            className="md:hidden p-2 rounded-lg text-brand-dark hover:bg-brand-lightRed transition cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-menu"
          aria-label="Navigasi Mobile"
          className="md:hidden bg-brand-cream border-b border-brand-sunflower/35 px-4 pt-2 pb-4 space-y-2 text-sm font-medium text-brand-dark"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-1.5 hover:text-brand-red transition"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
