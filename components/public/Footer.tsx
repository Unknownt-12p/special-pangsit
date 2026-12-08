"use client";

import { useState, useTransition } from "react";
import { Music2, Phone, Star, CheckCircle2 } from "lucide-react";
import { BrandLogoMark } from "@/components/shared/BrandLogoMark";
import { submitPublicReviewAction } from "@/lib/actions/reviews";
import { isExternalHttpUrl, sanitizeExternalUrl } from "@/lib/utils/format";
import type { OutletWithLinks, SiteSettings } from "@/types/database";

interface FooterProps {
  settings: SiteSettings;
  outlets: OutletWithLinks[];
}

export function Footer({ settings, outlets }: FooterProps) {
  const [customerName, setCustomerName] = useState("");
  const [outletId, setOutletId] = useState(outlets[0]?.id || "");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const igUrl = sanitizeExternalUrl(settings.instagram_url);
  const tiktokUrl = sanitizeExternalUrl(settings.tiktok_url);
  const waUrl = sanitizeExternalUrl(settings.whatsapp_url) || "#lokasi";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!outletId) {
      setFeedback({
        type: "error",
        text: "Pilih outlet terlebih dahulu.",
      });
      return;
    }

    startTransition(async () => {
      const res = await submitPublicReviewAction({
        outlet_id: outletId,
        customer_name: customerName,
        message,
        rating,
        website_url: honeypot,
      });

      if (res.ok) {
        setFeedback({ type: "success", text: res.message });
        setCustomerName("");
        setMessage("");
        setRating(5);
      } else {
        setFeedback({ type: "error", text: res.message });
      }
    });
  }

  return (
    <footer className="bg-brand-dark text-brand-cream border-t-4 border-brand-red pt-14 pb-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-brand-cream/10">
          {/* Brand Info */}
          <div className="md:col-span-4 space-y-3">
            <a
              href="#beranda"
              className="inline-flex items-center gap-2.5 font-display font-extrabold text-lg tracking-tight text-brand-cream group"
            >
              <span className="bg-brand-cream p-0.5 rounded-xl shadow-sm">
                <BrandLogoMark
                  logoPath={settings.logo_path}
                  logoAlt={settings.logo_alt}
                  brandName={settings.brand_name}
                  className="group-hover:scale-105 transition-transform"
                />
              </span>
              <span>{settings.brand_name}</span>
            </a>

            <p className="text-xs text-brand-cream/75 leading-relaxed max-w-xs">
              {settings.footer_description}
            </p>

            <div className="flex items-center gap-3 pt-1">
              {igUrl && (
                <a
                  href={igUrl}
                  target={isExternalHttpUrl(igUrl) ? "_blank" : undefined}
                  rel={
                    isExternalHttpUrl(igUrl) ? "noopener noreferrer" : undefined
                  }
                  aria-label="Instagram"
                  className="w-8 h-8 rounded-full bg-brand-cream/10 hover:bg-brand-red text-brand-cream flex items-center justify-center transition"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
              )}
              {tiktokUrl && (
                <a
                  href={tiktokUrl}
                  target={isExternalHttpUrl(tiktokUrl) ? "_blank" : undefined}
                  rel={
                    isExternalHttpUrl(tiktokUrl)
                      ? "noopener noreferrer"
                      : undefined
                  }
                  aria-label="TikTok"
                  className="w-8 h-8 rounded-full bg-brand-cream/10 hover:bg-brand-red text-brand-cream flex items-center justify-center transition"
                >
                  <Music2 className="w-4 h-4" />
                </a>
              )}
              <a
                href={waUrl}
                target={isExternalHttpUrl(waUrl) ? "_blank" : undefined}
                rel={
                  isExternalHttpUrl(waUrl) ? "noopener noreferrer" : undefined
                }
                aria-label="WhatsApp"
                className="w-8 h-8 rounded-full bg-brand-cream/10 hover:bg-brand-red text-brand-cream flex items-center justify-center transition"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3 space-y-2.5">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-brand-sunflower">
              Navigasi
            </h4>
            <ul className="space-y-2 text-xs text-brand-cream/75">
              <li>
                <a href="#beranda" className="hover:text-brand-sunflower transition">
                  Beranda
                </a>
              </li>
              <li>
                <a href="#promo" className="hover:text-brand-sunflower transition">
                  Promo &amp; Update
                </a>
              </li>
              <li>
                <a href="#menu" className="hover:text-brand-sunflower transition">
                  Eksplorasi Menu
                </a>
              </li>
              <li>
                <a href="#galeri" className="hover:text-brand-sunflower transition">
                  Galeri Kami
                </a>
              </li>
              <li>
                <a href="#lokasi" className="hover:text-brand-sunflower transition">
                  Lokasi Cabang
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Review Form */}
          <div className="md:col-span-5">
            <div className="bg-brand-cream text-brand-dark rounded-2xl p-5 border border-brand-sunflower/35 space-y-3 shadow-lg">
              <div>
                <h4 className="font-display font-bold text-xs uppercase tracking-wider text-brand-red">
                  Kirim Ulasan Singkat
                </h4>
                <p className="text-xs text-brand-gray mt-1">
                  Punya masukan atau pengalaman seru di {settings.brand_name}? Tulis di bawah ini!
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-2.5">
                {/* Honeypot */}
                <input
                  type="text"
                  name="website_url"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama kamu..."
                    aria-label="Nama pengulas"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-brand-sunflower/45 text-xs text-brand-dark placeholder:text-brand-gray/60 focus:outline-none focus:border-brand-red"
                  />

                  <div
                    className="flex items-center gap-0.5 px-2.5 py-1.5 rounded-xl bg-white border border-brand-sunflower/45"
                    aria-label="Pilih rating"
                  >
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setRating(starVal)}
                        aria-label={`Rating ${starVal} bintang`}
                        className="p-0.5 cursor-pointer"
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            starVal <= rating
                              ? "fill-brand-sunflower text-brand-spritz"
                              : "text-brand-gray/30"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={outletId}
                    onChange={(e) => setOutletId(e.target.value)}
                    aria-label="Pilih cabang"
                    disabled={outlets.length === 0}
                    className="px-3 py-2 rounded-xl bg-white border border-brand-sunflower/45 text-xs text-brand-dark focus:outline-none focus:border-brand-red disabled:opacity-60"
                  >
                    {outlets.length === 0 ? (
                      <option value="">Outlet belum tersedia</option>
                    ) : (
                      outlets.map((outlet) => (
                        <option key={outlet.id} value={outlet.id}>
                          {outlet.name}
                        </option>
                      ))
                    )}
                  </select>

                  <input
                    type="text"
                    required
                    minLength={5}
                    maxLength={500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tulis ulasan..."
                    aria-label="Isi ulasan"
                    className="px-3.5 py-2 rounded-xl bg-white border border-brand-sunflower/45 text-xs text-brand-dark placeholder:text-brand-gray/60 focus:outline-none focus:border-brand-red"
                  />
                </div>

                {feedback && (
                  <p
                    role="status"
                    className={`text-[11px] font-medium px-3 py-2 rounded-xl flex items-center gap-1.5 ${
                      feedback.type === "success"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-brand-lightRed text-brand-darkRed border border-brand-red/25"
                    }`}
                  >
                    {feedback.type === "success" && (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{feedback.text}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isPending || outlets.length === 0}
                  className="w-full py-2.5 rounded-xl bg-brand-red hover:bg-brand-darkRed disabled:opacity-50 text-brand-cream text-xs font-bold transition shadow-redGlow cursor-pointer"
                >
                  {isPending ? "Mengirim Ulasan..." : "Kirim Ulasan"}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-brand-cream/60">
          <p>{settings.copyright_text}</p>
          {settings.credit_text && <p>{settings.credit_text}</p>}
        </div>
      </div>
    </footer>
  );
}
