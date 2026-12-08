"use client";

import { useState } from "react";
import {
  Clock,
  ExternalLink,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShoppingBag,
  X,
} from "lucide-react";
import {
  formatWhatsappDisplay,
  sanitizeExternalUrl,
} from "@/lib/utils/format";
import type { OutletPlatformLink, OutletWithLinks } from "@/types/database";

interface LocationsSectionProps {
  outlets: OutletWithLinks[];
  onOrderViaWhatsApp: (outletId: string) => void;
}

const PLATFORM_DOT_CLASSES: Record<string, string> = {
  gofood: "bg-brand-red",
  grabfood: "bg-emerald-500",
  shopeefood: "bg-brand-spritz",
};

function getPlatformDotClass(platformName: string): string {
  const key = platformName.toLowerCase().replace(/\s+/g, "");
  return PLATFORM_DOT_CLASSES[key] || "bg-brand-sunflower";
}

export function LocationsSection({
  outlets,
  onOrderViaWhatsApp,
}: LocationsSectionProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<{
    outlet: OutletWithLinks;
    link: OutletPlatformLink;
  } | null>(null);

  return (
    <section
      id="lokasi"
      className="py-16 bg-white border-t border-brand-sunflower/35"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-lg mx-auto mb-10">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-dark">
            Temukan <span className="text-brand-red">Kami.</span>
          </h2>
          <p className="text-xs sm:text-sm text-brand-gray mt-1.5">
            Kunjungi cabang Special Pangsit terdekat atau pesan langsung lewat aplikasi &amp; WhatsApp cabang tujuan.
          </p>
        </div>

        {outlets.length === 0 ? (
          <div className="rounded-3xl bg-brand-cream/70 border border-brand-sunflower/45 p-8 text-center max-w-md mx-auto">
            <p className="font-display font-bold text-sm text-brand-dark">
              Data outlet sedang diperbarui
            </p>
            <p className="text-xs text-brand-gray mt-1">
              Silakan tambahkan atau aktifkan outlet melalui dashboard admin.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {outlets.map((outlet, index) => {
              const safeMapsUrl = sanitizeExternalUrl(outlet.maps_url);
              const waVerified =
                outlet.whatsapp_verified && Boolean(outlet.whatsapp_number);

              return (
                <article
                  key={outlet.id}
                  className="bg-brand-cream/70 rounded-3xl p-6 sm:p-7 border border-brand-sunflower/45 shadow-card flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className={`w-10 h-10 rounded-xl ${
                          index % 2 === 0 ? "bg-brand-red" : "bg-brand-spritz"
                        } text-brand-cream flex items-center justify-center shrink-0 shadow-sm`}
                      >
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-lg text-brand-dark">
                          {outlet.name}
                        </h3>
                        <span className="text-[11px] font-semibold text-emerald-600">
                          ● Outlet Aktif
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs text-brand-gray mb-6">
                      {outlet.address && (
                        <p className="flex items-start gap-2">
                          <Navigation className="w-4 h-4 text-brand-red shrink-0 mt-0.5" />
                          <span>{outlet.address}</span>
                        </p>
                      )}
                      {outlet.opening_hours && (
                        <p className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-brand-red shrink-0" />
                          <span>{outlet.opening_hours}</span>
                        </p>
                      )}
                      <p className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-brand-red shrink-0" />
                        {waVerified ? (
                          <span className="font-semibold text-brand-dark">
                            Admin WA: {formatWhatsappDisplay(outlet.whatsapp_number)}
                          </span>
                        ) : (
                          <span className="font-medium text-brand-spritz">
                            Nomor WA belum dikonfirmasi admin
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-brand-gray">
                      Pesan &amp; Rute {outlet.name}:
                    </p>

                    {safeMapsUrl ? (
                      <a
                        href={safeMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 rounded-xl bg-brand-red hover:bg-brand-darkRed text-brand-cream text-xs font-bold flex items-center justify-center gap-1.5 shadow-redGlow transition"
                      >
                        <MapIcon className="w-3.5 h-3.5" /> Buka Google Maps
                      </a>
                    ) : (
                      <div className="w-full py-2.5 rounded-xl bg-white/70 border border-brand-sunflower/40 text-brand-gray text-xs font-medium flex items-center justify-center gap-1.5">
                        <MapIcon className="w-3.5 h-3.5" /> Tautan Maps belum tersedia
                      </div>
                    )}

                    {outlet.platform_links.length > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        {outlet.platform_links.map((link) => (
                          <button
                            key={link.id}
                            type="button"
                            onClick={() => setSelectedPlatform({ outlet, link })}
                            className="py-2 px-3 rounded-xl bg-white border border-brand-sunflower/45 hover:border-brand-red/60 text-xs font-semibold text-brand-dark flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${getPlatformDotClass(
                                link.platform_name
                              )}`}
                            />
                            {link.platform_name}
                          </button>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onOrderViaWhatsApp(outlet.id)}
                      className="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold text-emerald-700 flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                      Pesan via WA {outlet.name}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Platform Info Modal */}
      {selectedPlatform && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="platform-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedPlatform(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/55 backdrop-blur-sm p-4"
        >
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border border-brand-sunflower/45 relative">
            <button
              type="button"
              onClick={() => setSelectedPlatform(null)}
              aria-label="Tutup"
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-brand-cream text-brand-gray hover:text-brand-red flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="w-12 h-12 rounded-full bg-brand-lightRed text-brand-red flex items-center justify-center mx-auto mb-3 ring-1 ring-brand-red/20">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3
              id="platform-modal-title"
              className="font-display font-bold text-lg text-brand-dark"
            >
              {selectedPlatform.outlet.name} •{" "}
              {selectedPlatform.link.platform_name}
            </h3>
            <p className="text-xs text-brand-gray mt-1.5 leading-relaxed">
              Anda memilih pemesanan melalui{" "}
              {selectedPlatform.link.platform_name} untuk{" "}
              {selectedPlatform.outlet.name}. Anda juga bisa langsung memesan ke
              WhatsApp cabang.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              {sanitizeExternalUrl(selectedPlatform.link.url) && (
                <a
                  href={sanitizeExternalUrl(selectedPlatform.link.url)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl bg-brand-spritz hover:opacity-95 text-brand-cream text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <span>Buka {selectedPlatform.link.platform_name}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  const outletId = selectedPlatform.outlet.id;
                  setSelectedPlatform(null);
                  onOrderViaWhatsApp(outletId);
                }}
                className="w-full py-2.5 rounded-xl bg-brand-red text-brand-cream text-xs font-bold hover:bg-brand-darkRed shadow-redGlow transition cursor-pointer"
              >
                Pesan via WA {selectedPlatform.outlet.name}
              </button>
              <button
                type="button"
                onClick={() => setSelectedPlatform(null)}
                className="w-full py-2 rounded-xl bg-brand-cream text-brand-gray border border-brand-sunflower/40 text-xs font-semibold hover:bg-brand-lightRed hover:text-brand-darkRed transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
