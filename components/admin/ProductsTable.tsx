"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  deleteProductAction,
  toggleProductFlagAction,
} from "@/lib/actions/products";
import { resolveMediaUrl } from "@/lib/supabase/storage";
import { formatRupiah } from "@/lib/utils/format";
import { ConfirmDialog } from "./ConfirmDialog";
import { StatusBadge } from "./StatusBadge";
import { useToast } from "./ToastProvider";
import type { Category, ProductWithRelations } from "@/types/database";

interface ProductsTableProps {
  initialProducts: ProductWithRelations[];
  categories: Category[];
}

export function ProductsTable({
  initialProducts,
  categories,
}: ProductsTableProps) {
  const { showToast } = useToast();
  const [products, setProducts] =
    useState<ProductWithRelations[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] =
    useState<ProductWithRelations | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat =
        categoryFilter === "all" || p.category_id === categoryFilter;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, search, categoryFilter]);

  function handleToggle(
    product: ProductWithRelations,
    field: "is_active" | "is_available" | "is_featured"
  ) {
    startTransition(async () => {
      const next = !product[field];
      const res = await toggleProductFlagAction(product.id, field, next);
      if (!res.ok) {
        showToast("error", res.message);
        return;
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, [field]: next } : p))
      );
      showToast("success", res.message);
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteProductAction(deleteTarget.id);
      if (!res.ok) {
        showToast("error", res.message);
        setDeleteTarget(null);
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast("success", res.message);
      setDeleteTarget(null);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <div className="relative max-w-xs w-full">
            <Search className="w-3.5 h-3.5 text-brand-gray absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama produk..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter kategori"
            className="px-3.5 py-2 rounded-xl bg-white border border-brand-sunflower/45 text-xs text-brand-dark focus:outline-none focus:border-brand-red"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-red hover:bg-brand-darkRed text-brand-cream text-xs font-bold shadow-redGlow transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Produk</span>
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-brand-sunflower/35 shadow-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-brand-gray">
            Tidak ada produk yang cocok.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-brand-cream/70 border-b border-brand-sunflower/30 text-brand-gray uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3">Produk</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Harga</th>
                  <th className="px-4 py-3">Varian / Topping</th>
                  <th className="px-4 py-3">Ketersediaan</th>
                  <th className="px-4 py-3">Publikasi</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((product) => {
                  const thumb = resolveMediaUrl("menu-images", product.image_path);
                  return (
                    <tr key={product.id} className="hover:bg-brand-cream/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-brand-cream overflow-hidden shrink-0 border border-brand-sunflower/35">
                            {thumb && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={thumb}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-brand-dark">
                              {product.name}
                            </p>
                            {product.badge && (
                              <span className="text-[10px] font-semibold text-brand-red">
                                {product.badge}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-brand-gray">
                        {product.category?.name || "-"}
                      </td>
                      <td className="px-4 py-3 font-bold text-brand-dark">
                        {formatRupiah(product.base_price)}
                      </td>
                      <td className="px-4 py-3 text-brand-gray">
                        {product.variants.length} varian •{" "}
                        {product.toppings.length} topping
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleToggle(product, "is_available")}
                          className="cursor-pointer"
                        >
                          <StatusBadge
                            variant={product.is_available ? "success" : "warning"}
                          >
                            {product.is_available ? "Tersedia" : "Habis"}
                          </StatusBadge>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleToggle(product, "is_active")}
                          className="cursor-pointer"
                        >
                          <StatusBadge
                            variant={product.is_active ? "success" : "neutral"}
                          >
                            {product.is_active ? "Aktif" : "Nonaktif"}
                          </StatusBadge>
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            aria-label={`Edit ${product.name}`}
                            className="p-1.5 rounded-lg border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            aria-label={`Hapus ${product.name}`}
                            className="p-1.5 rounded-lg border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Produk"
        description={`Yakin ingin menghapus "${deleteTarget?.name}" beserta seluruh varian dan toppingnya?`}
        loading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
