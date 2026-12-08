import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicStorefront } from "@/components/public/PublicStorefront";
import {
  getActiveAnnouncements,
  getActiveGalleryItems,
  getActiveMenuData,
  getActiveOutlets,
  getActivePromotions,
  getApprovedReviews,
  getSiteSettings,
} from "@/lib/queries/public";
import { getSupabaseEnv } from "@/lib/supabase/env";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: settings.seo_title,
    description: settings.seo_description,
    openGraph: {
      title: settings.seo_title,
      description: settings.seo_description,
      images: settings.og_image_path ? [{ url: settings.og_image_path }] : [],
      locale: "id_ID",
      type: "website",
    },
  };
}

function StorefrontSkeleton() {
  return (
    <div className="min-h-screen bg-brand-cream animate-pulse">
      <div className="h-16 border-b border-brand-sunflower/35 bg-brand-cream/90" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 space-y-4">
          <div className="h-6 w-36 rounded-full bg-brand-lightRed" />
          <div className="h-14 w-3/4 rounded-2xl bg-brand-sunflower/30" />
          <div className="h-16 w-full rounded-2xl bg-white/80" />
        </div>
        <div className="lg:col-span-6">
          <div className="aspect-[5/4] max-w-md ml-auto rounded-3xl bg-brand-lightRed" />
        </div>
      </div>
    </div>
  );
}

async function StorefrontContent() {
  const isConfigured = getSupabaseEnv().isConfigured;

  const [
    settings,
    announcements,
    promotions,
    menuData,
    galleryItems,
    reviews,
    outlets,
  ] = await Promise.all([
    getSiteSettings(),
    getActiveAnnouncements(),
    getActivePromotions(),
    getActiveMenuData(),
    getActiveGalleryItems(),
    getApprovedReviews(),
    getActiveOutlets(),
  ]);

  return (
    <PublicStorefront
      settings={settings}
      announcements={announcements}
      promotions={promotions}
      categories={menuData.categories}
      products={menuData.products}
      galleryItems={galleryItems}
      reviews={reviews}
      outlets={outlets}
      isSupabaseConfigured={isConfigured}
    />
  );
}

export default function PublicHomePage() {
  return (
    <Suspense fallback={<StorefrontSkeleton />}>
      <StorefrontContent />
    </Suspense>
  );
}
