"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  FolderTree,
  Images,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  MessageSquareQuote,
  Radio,
  Settings,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { logoutAdminAction } from "@/lib/actions/auth";
import { ToastProvider } from "./ToastProvider";

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/categories", label: "Kategori", icon: FolderTree },
  { href: "/admin/products", label: "Menu / Produk", icon: UtensilsCrossed },
  { href: "/admin/promotions", label: "Promo", icon: Megaphone },
  { href: "/admin/announcements", label: "Ticker Info", icon: Radio },
  { href: "/admin/gallery", label: "Galeri", icon: Images },
  { href: "/admin/reviews", label: "Ulasan", icon: MessageSquareQuote },
  { href: "/admin/outlets", label: "Outlet", icon: MapPin },
  { href: "/admin/settings", label: "Pengaturan", icon: Settings },
];

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeItem = NAV_ITEMS.find((item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)
  );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#FAF7F2] text-brand-dark flex">
        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-brand-dark/50 lg:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-64 bg-brand-dark text-brand-cream flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div>
            <div className="h-16 px-5 border-b border-brand-cream/10 flex items-center justify-between">
              <Link
                href="/admin"
                className="flex items-center gap-2.5 font-display font-extrabold text-base text-brand-cream"
              >
                <span className="w-8 h-8 rounded-xl bg-brand-red text-brand-cream flex items-center justify-center text-xs font-extrabold ring-1 ring-brand-sunflower/50">
                  SP
                </span>
                <span>
                  Admin <span className="text-brand-sunflower">Panel</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Tutup sidebar"
                className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav aria-label="Menu Admin" className="p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                      isActive
                        ? "bg-brand-red text-brand-cream shadow-redGlow"
                        : "text-brand-cream/75 hover:bg-white/10 hover:text-brand-cream"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="p-4 border-t border-brand-cream/10 space-y-3">
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-brand-sunflower transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Lihat Website Publik</span>
            </Link>

            <form action={logoutAdminAction}>
              <button
                type="submit"
                className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl border border-brand-cream/15 hover:bg-brand-red hover:border-brand-red text-xs font-semibold text-brand-cream transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 bg-white border-b border-brand-sunflower/30 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka menu admin"
                className="lg:hidden p-2 rounded-xl border border-gray-200 text-brand-dark hover:bg-brand-cream cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-red">
                  Special Pangsit CMS
                </p>
                <h1 className="font-display font-bold text-sm sm:text-base text-brand-dark truncate">
                  {activeItem?.label || "Dashboard Admin"}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-right">
              <div className="hidden sm:block">
                <p className="text-xs font-bold text-brand-dark">{adminName}</p>
                <p className="text-[11px] text-brand-gray">{adminEmail}</p>
              </div>
              <span className="w-9 h-9 rounded-full bg-brand-lightRed text-brand-red font-display font-bold text-xs flex items-center justify-center border border-brand-red/20 shrink-0">
                {adminName.slice(0, 2).toUpperCase()}
              </span>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
