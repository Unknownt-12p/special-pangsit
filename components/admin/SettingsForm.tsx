"use client";

import { useState, useTransition } from "react";
import { updateSiteSettingsAction } from "@/lib/actions/settings";
import { DEFAULT_SITE_SETTINGS } from "@/lib/constants/defaults";
import { ImageUploader } from "./ImageUploader";
import { useToast } from "./ToastProvider";
import type { SiteSettings } from "@/types/database";

interface SettingsFormProps {
  initialSettings: SiteSettings | null;
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const base = initialSettings || DEFAULT_SITE_SETTINGS;

  const [brandName, setBrandName] = useState(base.brand_name);
  const [logoPath, setLogoPath] = useState<string | null>(base.logo_path);
  const [logoAlt, setLogoAlt] = useState(base.logo_alt || "");

  const [heroBadge, setHeroBadge] = useState(base.hero_badge);
  const [heroHeadline, setHeroHeadline] = useState(base.hero_headline);
  const [heroHighlight, setHeroHighlight] = useState(base.hero_highlight);
  const [heroDescription, setHeroDescription] = useState(base.hero_description);
  const [heroImagePath, setHeroImagePath] = useState<string | null>(
    base.hero_image_path
  );
  const [heroImageAlt, setHeroImageAlt] = useState(base.hero_image_alt || "");
  const [heroStickerTop, setHeroStickerTop] = useState(
    base.hero_sticker_top || ""
  );
  const [heroStickerBottom, setHeroStickerBottom] = useState(
    base.hero_sticker_bottom || ""
  );
  const [heroCtaLabel, setHeroCtaLabel] = useState(base.hero_cta_label || "");
  const [heroCtaUrl, setHeroCtaUrl] = useState(base.hero_cta_url || "");

  const [footerDescription, setFooterDescription] = useState(
    base.footer_description
  );
  const [instagramUrl, setInstagramUrl] = useState(base.instagram_url || "");
  const [tiktokUrl, setTiktokUrl] = useState(base.tiktok_url || "");
  const [whatsappUrl, setWhatsappUrl] = useState(base.whatsapp_url || "");
  const [copyrightText, setCopyrightText] = useState(base.copyright_text);
  const [creditText, setCreditText] = useState(base.credit_text || "");

  const [seoTitle, setSeoTitle] = useState(base.seo_title);
  const [seoDescription, setSeoDescription] = useState(base.seo_description);
  const [ogImagePath, setOgImagePath] = useState<string | null>(
    base.og_image_path
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateSiteSettingsAction({
        brand_name: brandName,
        logo_path: logoPath,
        logo_alt: logoAlt || null,
        hero_badge: heroBadge,
        hero_headline: heroHeadline,
        hero_highlight: heroHighlight,
        hero_description: heroDescription,
        hero_image_path: heroImagePath,
        hero_image_alt: heroImageAlt || null,
        hero_sticker_top: heroStickerTop || null,
        hero_sticker_bottom: heroStickerBottom || null,
        hero_cta_label: heroCtaLabel || null,
        hero_cta_url: heroCtaUrl || null,
        footer_description: footerDescription,
        instagram_url: instagramUrl || null,
        tiktok_url: tiktokUrl || null,
        whatsapp_url: whatsappUrl || null,
        copyright_text: copyrightText,
        credit_text: creditText || null,
        seo_title: seoTitle,
        seo_description: seoDescription,
        og_image_path: ogImagePath,
      });

      if (!res.ok) {
        showToast("error", res.message);
        return;
      }

      showToast("success", res.message);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Brand Identity */}
      <section className="bg-white rounded-2xl p-6 border border-brand-sunflower/40 shadow-card space-y-4">
        <h3 className="font-display font-bold text-sm text-brand-dark">
          Identitas Merek &amp; Logo
        </h3>
        <ImageUploader
          label="Logo Website"
          bucket="site-assets"
          folder="branding"
          value={logoPath}
          onChange={setLogoPath}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              Nama Merek *
            </label>
            <input
              type="text"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              Alt Text Logo
            </label>
            <input
              type="text"
              value={logoAlt}
              onChange={(e) => setLogoAlt(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="bg-white rounded-2xl p-6 border border-brand-sunflower/40 shadow-card space-y-4">
        <h3 className="font-display font-bold text-sm text-brand-dark">
          Konten Hero / Beranda
        </h3>
        <ImageUploader
          label="Gambar Hero"
          bucket="site-assets"
          folder="hero"
          value={heroImagePath}
          onChange={setHeroImagePath}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              Badge Hero *
            </label>
            <input
              type="text"
              required
              value={heroBadge}
              onChange={(e) => setHeroBadge(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              Alt Text Gambar Hero
            </label>
            <input
              type="text"
              value={heroImageAlt}
              onChange={(e) => setHeroImageAlt(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              Headline Utama *
            </label>
            <input
              type="text"
              required
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              Teks Highlight (Merah) *
            </label>
            <input
              type="text"
              required
              value={heroHighlight}
              onChange={(e) => setHeroHighlight(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-bold text-brand-dark">
              Deskripsi Hero *
            </label>
            <textarea
              rows={2}
              required
              value={heroDescription}
              onChange={(e) => setHeroDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              Stiker Bulat Baris Atas
            </label>
            <input
              type="text"
              value={heroStickerTop}
              onChange={(e) => setHeroStickerTop(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              Stiker Bulat Baris Bawah
            </label>
            <input
              type="text"
              value={heroStickerBottom}
              onChange={(e) => setHeroStickerBottom(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              Label Tombol CTA
            </label>
            <input
              type="text"
              value={heroCtaLabel}
              onChange={(e) => setHeroCtaLabel(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              URL Tombol CTA
            </label>
            <input
              type="text"
              value={heroCtaUrl}
              onChange={(e) => setHeroCtaUrl(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
        </div>
      </section>

      {/* Footer & Socials */}
      <section className="bg-white rounded-2xl p-6 border border-brand-sunflower/40 shadow-card space-y-4">
        <h3 className="font-display font-bold text-sm text-brand-dark">
          Footer &amp; Media Sosial
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-bold text-brand-dark">
              Deskripsi Singkat Usaha *
            </label>
            <textarea
              rows={2}
              required
              value={footerDescription}
              onChange={(e) => setFooterDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              URL Instagram
            </label>
            <input
              type="url"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              placeholder="https://instagram.com/..."
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              URL TikTok
            </label>
            <input
              type="url"
              value={tiktokUrl}
              onChange={(e) => setTiktokUrl(e.target.value)}
              placeholder="https://tiktok.com/@..."
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              URL Ikon WhatsApp Footer
            </label>
            <input
              type="text"
              value={whatsappUrl}
              onChange={(e) => setWhatsappUrl(e.target.value)}
              placeholder="#lokasi atau https://wa.me/..."
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              Teks Copyright *
            </label>
            <input
              type="text"
              required
              value={copyrightText}
              onChange={(e) => setCopyrightText(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-bold text-brand-dark">
              Teks Kredit (Opsional)
            </label>
            <input
              type="text"
              value={creditText}
              onChange={(e) => setCreditText(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
        </div>
      </section>

      {/* SEO */}
      <section className="bg-white rounded-2xl p-6 border border-brand-sunflower/40 shadow-card space-y-4">
        <h3 className="font-display font-bold text-sm text-brand-dark">
          Metadata SEO &amp; Open Graph
        </h3>
        <ImageUploader
          label="Open Graph Image"
          bucket="site-assets"
          folder="seo"
          value={ogImagePath}
          onChange={setOgImagePath}
        />
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              SEO Title *
            </label>
            <input
              type="text"
              required
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-dark">
              SEO Meta Description *
            </label>
            <textarea
              rows={2}
              required
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-3 rounded-xl bg-brand-red hover:bg-brand-darkRed disabled:opacity-60 text-brand-cream text-xs font-bold shadow-redGlow transition cursor-pointer"
        >
          {isPending ? "Menyimpan Pengaturan..." : "Simpan Semua Pengaturan"}
        </button>
      </div>
    </form>
  );
}
