import Image from "next/image";
import { Sparkles, Ticket, ExternalLink } from "lucide-react";
import { isExternalHttpUrl, sanitizeExternalUrl } from "@/lib/utils/format";
import type { Promotion } from "@/types/database";

interface PromotionsSectionProps {
  promotions: Promotion[];
}

export function PromotionsSection({ promotions }: PromotionsSectionProps) {
  if (promotions.length === 0) return null;

  const cardPromos = promotions.filter((p) => p.placement === "card");
  const wideBanners = promotions.filter((p) => p.placement === "wide_banner");

  return (
    <section id="promo" className="py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-dark">
          Promo &amp; <span className="text-brand-red">Update.</span>
        </h2>
        <p className="text-xs sm:text-sm text-brand-gray mt-1">
          Jangan lewatkan penawaran spesial dan info terbaru dari Special Pangsit.
        </p>
      </div>

      {cardPromos.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          {cardPromos.map((promo, index) => {
            const safeUrl = sanitizeExternalUrl(promo.cta_url);
            const isExternal = isExternalHttpUrl(safeUrl);
            const badgeColor =
              index % 2 === 0 ? "bg-brand-red" : "bg-brand-spritz";

            return (
              <article
                key={promo.id}
                className="relative h-52 rounded-2xl overflow-hidden group shadow-card border border-brand-sunflower/40 bg-brand-dark"
              >
                {promo.image_path ? (
                  <Image
                    src={promo.image_path}
                    alt={promo.image_alt || promo.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover group-hover:scale-105 transition duration-500"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-brand-deepRed to-brand-spritz" />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/90 via-brand-dark/45 to-transparent p-6 flex flex-col justify-end text-brand-cream">
                  {promo.badge && (
                    <span
                      className={`w-fit ${badgeColor} border border-brand-sunflower/45 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2`}
                    >
                      {promo.badge}
                    </span>
                  )}
                  <h3 className="font-display font-bold text-xl">
                    {promo.title}
                  </h3>
                  {promo.description && (
                    <p className="text-xs text-brand-cream/85 mt-1 line-clamp-2">
                      {promo.description}
                    </p>
                  )}
                  {safeUrl && promo.cta_label && (
                    <a
                      href={safeUrl}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-brand-sunflower hover:underline w-fit"
                    >
                      {promo.cta_label}
                      {isExternal && <ExternalLink className="w-3 h-3" />}
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {wideBanners.length > 0 && (
        <div className="space-y-4">
          {wideBanners.map((banner) => {
            const safeUrl = sanitizeExternalUrl(banner.cta_url) || "#lokasi";
            const isExternal = isExternalHttpUrl(safeUrl);

            return (
              <div
                key={banner.id}
                className="rounded-2xl bg-gradient-to-r from-brand-deepRed via-brand-red to-brand-spritz p-6 sm:p-7 text-brand-cream flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-redGlow border border-brand-sunflower/35"
              >
                <div className="space-y-1.5">
                  {banner.badge && (
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider bg-brand-dark/25 border border-brand-sunflower/40 px-2.5 py-1 rounded-full text-brand-sunflower">
                      <Sparkles className="w-3 h-3" /> {banner.badge}
                    </span>
                  )}
                  <h3 className="font-display font-bold text-lg sm:text-xl">
                    {banner.title}
                  </h3>
                  {banner.description && (
                    <p className="text-xs text-brand-cream/90 max-w-xl">
                      {banner.description}
                    </p>
                  )}
                </div>

                {banner.cta_label && (
                  <a
                    href={safeUrl}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className="shrink-0 bg-brand-cream text-brand-darkRed hover:bg-white text-xs font-bold px-5 py-2.5 rounded-full transition flex items-center gap-2 shadow-sm"
                  >
                    <Ticket className="w-4 h-4 text-brand-red" />
                    {banner.cta_label}
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
