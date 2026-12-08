import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  FolderTree,
  MapPin,
  Megaphone,
  MessageSquareQuote,
  UtensilsCrossed,
} from "lucide-react";
import { getAdminOverviewStats } from "@/lib/queries/admin";

export default async function AdminDashboardPage() {
  const stats = await getAdminOverviewStats();

  const cards = [
    {
      label: "Produk Aktif",
      value: stats.activeProducts,
      href: "/admin/products",
      icon: UtensilsCrossed,
      accent: "bg-brand-lightRed text-brand-red",
    },
    {
      label: "Kategori Aktif",
      value: stats.activeCategories,
      href: "/admin/categories",
      icon: FolderTree,
      accent: "bg-amber-50 text-brand-spritz",
    },
    {
      label: "Promo Terbit",
      value: stats.activePromotions,
      href: "/admin/promotions",
      icon: Megaphone,
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Ulasan Pending",
      value: stats.pendingReviews,
      href: "/admin/reviews",
      icon: MessageSquareQuote,
      accent: "bg-brand-cream text-brand-dark",
    },
    {
      label: "Outlet Aktif",
      value: stats.activeOutlets,
      href: "/admin/outlets",
      icon: MapPin,
      accent: "bg-brand-lightRed text-brand-darkRed",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display font-extrabold text-xl text-brand-dark">
          Ringkasan Konten Website
        </h2>
        <p className="text-xs text-brand-gray mt-1">
          Data real-time langsung dari database Supabase Special Pangsit.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="bg-white rounded-2xl p-5 border border-brand-sunflower/35 shadow-card hover:border-brand-red/50 transition group"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.accent}`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <ArrowRight className="w-4 h-4 text-brand-gray/50 group-hover:text-brand-red transition" />
              </div>
              <p className="font-display font-extrabold text-2xl text-brand-dark mt-4">
                {card.value}
              </p>
              <p className="text-xs font-medium text-brand-gray mt-0.5">
                {card.label}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Verification Reminder */}
      {(stats.unverifiedOutlets.length > 0 || stats.pendingReviews > 0) && (
        <div className="bg-brand-cream rounded-2xl p-5 border border-brand-sunflower/70 space-y-3">
          <div className="flex items-center gap-2 text-brand-darkRed font-display font-bold text-sm">
            <AlertTriangle className="w-4 h-4 text-brand-spritz" />
            <span>Perlu Verifikasi Admin Sebelum Go-Live</span>
          </div>

          <ul className="space-y-2 text-xs text-brand-dark">
            {stats.unverifiedOutlets.length > 0 && (
              <li className="flex flex-wrap items-center justify-between gap-2 bg-white/80 rounded-xl px-3.5 py-2.5 border border-brand-sunflower/40">
                <span>
                  Nomor WhatsApp belum diverifikasi untuk outlet:{" "}
                  <strong>
                    {stats.unverifiedOutlets.map((o) => o.name).join(", ")}
                  </strong>
                  . Checkout WA untuk outlet tersebut dinonaktifkan sementara.
                </span>
                <Link
                  href="/admin/outlets"
                  className="text-brand-red font-bold hover:underline shrink-0"
                >
                  Konfirmasi Outlet →
                </Link>
              </li>
            )}

            {stats.pendingReviews > 0 && (
              <li className="flex flex-wrap items-center justify-between gap-2 bg-white/80 rounded-xl px-3.5 py-2.5 border border-brand-sunflower/40">
                <span>
                  Terdapat <strong>{stats.pendingReviews}</strong> ulasan
                  berstatus pending menunggu persetujuan.
                </span>
                <Link
                  href="/admin/reviews"
                  className="text-brand-red font-bold hover:underline shrink-0"
                >
                  Moderasi Ulasan →
                </Link>
              </li>
            )}
          </ul>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl p-5 border border-brand-sunflower/35 shadow-card space-y-3">
        <h3 className="font-display font-bold text-sm text-brand-dark">
          Aksi Cepat
        </h3>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/products/new"
            className="px-4 py-2 rounded-xl bg-brand-red hover:bg-brand-darkRed text-brand-cream text-xs font-bold shadow-redGlow transition"
          >
            + Tambah Produk Baru
          </Link>
          <Link
            href="/admin/categories"
            className="px-4 py-2 rounded-xl bg-brand-cream hover:bg-brand-lightRed border border-brand-sunflower/45 text-brand-dark text-xs font-semibold transition"
          >
            Kelola Kategori
          </Link>
          <Link
            href="/admin/promotions"
            className="px-4 py-2 rounded-xl bg-brand-cream hover:bg-brand-lightRed border border-brand-sunflower/45 text-brand-dark text-xs font-semibold transition"
          >
            Kelola Promo
          </Link>
          <Link
            href="/admin/settings"
            className="px-4 py-2 rounded-xl bg-brand-cream hover:bg-brand-lightRed border border-brand-sunflower/45 text-brand-dark text-xs font-semibold transition"
          >
            Pengaturan Website &amp; Hero
          </Link>
        </div>
      </div>
    </div>
  );
}
