"use client";

import { useMemo, useState, useTransition } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  createCategoryAction,
  deleteCategoryAction,
  toggleCategoryActiveAction,
  updateCategoryAction,
} from "@/lib/actions/categories";
import { slugify } from "@/lib/utils/format";
import { ConfirmDialog } from "./ConfirmDialog";
import { StatusBadge } from "./StatusBadge";
import { useToast } from "./ToastProvider";
import type { Category } from "@/types/database";

interface CategoriesManagerProps {
  initialCategories: Category[];
}

export function CategoriesManager({
  initialCategories,
}: CategoriesManagerProps) {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Category | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q)
    );
  }, [categories, search]);

  function openCreate() {
    setEditing(null);
    setName("");
    setSlug("");
    setSlugTouched(false);
    setDescription("");
    setSortOrder(categories.length + 1);
    setIsActive(true);
    setFormOpen(true);
  }

  function openEdit(cat: Category) {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setSlugTouched(true);
    setDescription(cat.description || "");
    setSortOrder(cat.sort_order);
    setIsActive(cat.is_active);
    setFormOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        name,
        slug,
        description: description || null,
        sort_order: sortOrder,
        is_active: isActive,
      };

      const res = editing
        ? await updateCategoryAction(editing.id, payload)
        : await createCategoryAction(payload);

      if (!res.ok || !res.data) {
        showToast("error", res.message);
        return;
      }

      if (editing) {
        setCategories((prev) =>
          prev
            .map((c) => (c.id === editing.id ? res.data! : c))
            .sort((a, b) => a.sort_order - b.sort_order)
        );
      } else {
        setCategories((prev) =>
          [...prev, res.data!].sort((a, b) => a.sort_order - b.sort_order)
        );
      }

      showToast("success", res.message);
      setFormOpen(false);
    });
  }

  function handleToggleActive(cat: Category) {
    startTransition(async () => {
      const next = !cat.is_active;
      const res = await toggleCategoryActiveAction(cat.id, next);
      if (!res.ok) {
        showToast("error", res.message);
        return;
      }
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, is_active: next } : c))
      );
      showToast("success", res.message);
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteCategoryAction(deleteTarget.id);
      if (!res.ok) {
        showToast("error", res.message);
        setDeleteTarget(null);
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      showToast("success", res.message);
      setDeleteTarget(null);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-xs w-full">
          <Search className="w-3.5 h-3.5 text-brand-gray absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kategori..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
          />
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-red hover:bg-brand-darkRed text-brand-cream text-xs font-bold shadow-redGlow transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kategori</span>
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl p-5 border border-brand-sunflower/45 shadow-card space-y-4"
        >
          <h3 className="font-display font-bold text-sm text-brand-dark">
            {editing ? `Edit Kategori: ${editing.name}` : "Tambah Kategori Baru"}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Nama Kategori *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!slugTouched) setSlug(slugify(val));
                }}
                placeholder="Contoh: Pangsit/Wonton"
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Slug *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="pangsit-wonton"
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs font-mono focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-brand-dark">
                Deskripsi (Opsional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Deskripsi singkat kategori..."
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Urutan Tampil
              </label>
              <input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="flex items-end pb-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-brand-dark cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-brand-red"
                />
                <span>Kategori Aktif</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-brand-gray hover:bg-gray-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-4 py-2 rounded-xl bg-brand-red hover:bg-brand-darkRed disabled:opacity-60 text-brand-cream text-xs font-bold cursor-pointer"
            >
              {isPending ? "Menyimpan..." : "Simpan Kategori"}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-brand-sunflower/35 shadow-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-brand-gray">
            Belum ada kategori yang ditemukan.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-brand-cream/70 border-b border-brand-sunflower/30 text-brand-gray uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3">Urutan</th>
                  <th className="px-4 py-3">Nama</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((cat) => (
                  <tr key={cat.id} className="hover:bg-brand-cream/30">
                    <td className="px-4 py-3 font-mono text-brand-gray">
                      {cat.sort_order}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-brand-dark">{cat.name}</p>
                      {cat.description && (
                        <p className="text-[11px] text-brand-gray line-clamp-1">
                          {cat.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-brand-gray">
                      {cat.slug}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleToggleActive(cat)}
                        className="cursor-pointer"
                      >
                        <StatusBadge
                          variant={cat.is_active ? "success" : "neutral"}
                        >
                          {cat.is_active ? "Aktif" : "Nonaktif"}
                        </StatusBadge>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          aria-label={`Edit ${cat.name}`}
                          className="p-1.5 rounded-lg border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          aria-label={`Hapus ${cat.name}`}
                          className="p-1.5 rounded-lg border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Kategori"
        description={`Yakin ingin menghapus kategori "${deleteTarget?.name}"?`}
        loading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
