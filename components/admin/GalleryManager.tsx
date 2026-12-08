"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  createGalleryItemAction,
  deleteGalleryItemAction,
  toggleGalleryItemActiveAction,
  updateGalleryItemAction,
} from "@/lib/actions/gallery";
import { resolveMediaUrl } from "@/lib/supabase/storage";
import { ConfirmDialog } from "./ConfirmDialog";
import { ImageUploader } from "./ImageUploader";
import { StatusBadge } from "./StatusBadge";
import { useToast } from "./ToastProvider";
import type { GalleryItem } from "@/types/database";

interface GalleryManagerProps {
  initialItems: GalleryItem[];
}

export function GalleryManager({ initialItems }: GalleryManagerProps) {
  const { showToast } = useToast();
  const [items, setItems] = useState<GalleryItem[]>(initialItems);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("");
  const [caption, setCaption] = useState("");
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [imageAlt, setImageAlt] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  function openCreate() {
    setEditing(null);
    setTitle("");
    setTag("");
    setCaption("");
    setImagePath(null);
    setImageAlt("");
    setSortOrder(items.length + 1);
    setIsActive(true);
    setFormOpen(true);
  }

  function openEdit(item: GalleryItem) {
    setEditing(item);
    setTitle(item.title);
    setTag(item.tag || "");
    setCaption(item.caption || "");
    setImagePath(item.image_path);
    setImageAlt(item.image_alt || "");
    setSortOrder(item.sort_order);
    setIsActive(item.is_active);
    setFormOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!imagePath) {
      showToast("error", "Silakan unggah foto galeri terlebih dahulu.");
      return;
    }

    startTransition(async () => {
      const payload = {
        title,
        tag: tag || null,
        caption: caption || null,
        image_path: imagePath,
        image_alt: imageAlt || title,
        sort_order: sortOrder,
        is_active: isActive,
      };

      const res = editing
        ? await updateGalleryItemAction(editing.id, payload)
        : await createGalleryItemAction(payload);

      if (!res.ok || !res.data) {
        showToast("error", res.message);
        return;
      }

      if (editing) {
        setItems((prev) =>
          prev
            .map((g) => (g.id === editing.id ? res.data! : g))
            .sort((a, b) => a.sort_order - b.sort_order)
        );
      } else {
        setItems((prev) =>
          [...prev, res.data!].sort((a, b) => a.sort_order - b.sort_order)
        );
      }

      showToast("success", res.message);
      setFormOpen(false);
    });
  }

  function handleToggle(item: GalleryItem) {
    startTransition(async () => {
      const next = !item.is_active;
      const res = await toggleGalleryItemActiveAction(item.id, next);
      if (!res.ok) {
        showToast("error", res.message);
        return;
      }
      setItems((prev) =>
        prev.map((g) => (g.id === item.id ? { ...g, is_active: next } : g))
      );
      showToast("success", res.message);
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteGalleryItemAction(deleteTarget.id);
      if (!res.ok) {
        showToast("error", res.message);
        setDeleteTarget(null);
        return;
      }
      setItems((prev) => prev.filter((g) => g.id !== deleteTarget.id));
      showToast("success", res.message);
      setDeleteTarget(null);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-red hover:bg-brand-darkRed text-brand-cream text-xs font-bold shadow-redGlow transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Foto Galeri</span>
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl p-6 border border-brand-sunflower/45 shadow-card space-y-4"
        >
          <h3 className="font-display font-bold text-sm text-brand-dark">
            {editing ? `Edit Galeri: ${editing.title}` : "Tambah Foto Galeri"}
          </h3>

          <ImageUploader
            label="Foto Galeri *"
            bucket="gallery-images"
            folder="gallery"
            value={imagePath}
            onChange={setImagePath}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Judul *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Tag / Kategori
              </label>
              <input
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="Contoh: Interior / Cozy Space"
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-brand-dark">
                Caption (Opsional)
              </label>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Alt Text
              </label>
              <input
                type="text"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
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
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-brand-dark cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 accent-brand-red"
            />
            <span>Tampilkan di Galeri Publik</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-brand-gray cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-4 py-2 rounded-xl bg-brand-red hover:bg-brand-darkRed text-brand-cream text-xs font-bold cursor-pointer"
            >
              {isPending ? "Menyimpan..." : "Simpan Galeri"}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl p-8 text-center text-xs text-brand-gray border border-brand-sunflower/35">
            Belum ada foto galeri.
          </div>
        ) : (
          items.map((item) => {
            const imgUrl = resolveMediaUrl("gallery-images", item.image_path);
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl overflow-hidden border border-brand-sunflower/35 shadow-card flex flex-col justify-between"
              >
                <div className="relative h-44 bg-brand-cream">
                  {imgUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imgUrl}
                      alt={item.image_alt || item.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  {item.tag && (
                    <span className="absolute top-3 left-3 bg-brand-red text-brand-cream text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      {item.tag}
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-3">
                  <div>
                    <p className="font-bold text-xs text-brand-dark line-clamp-1">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-brand-gray mt-0.5">
                      Urutan #{item.sort_order}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleToggle(item)}
                      className="cursor-pointer"
                    >
                      <StatusBadge
                        variant={item.is_active ? "success" : "neutral"}
                      >
                        {item.is_active ? "Aktif" : "Nonaktif"}
                      </StatusBadge>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        aria-label={`Edit ${item.title}`}
                        className="p-1.5 rounded-lg border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Hapus ${item.title}`}
                        className="p-1.5 rounded-lg border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Foto Galeri"
        description={`Yakin ingin menghapus "${deleteTarget?.title}"?`}
        loading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
