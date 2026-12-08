"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  createPromotionAction,
  deletePromotionAction,
  togglePromotionPublishedAction,
  updatePromotionAction,
} from "@/lib/actions/promotions";
import { resolveMediaUrl } from "@/lib/supabase/storage";
import { ConfirmDialog } from "./ConfirmDialog";
import { ImageUploader } from "./ImageUploader";
import { StatusBadge } from "./StatusBadge";
import { useToast } from "./ToastProvider";
import type { Promotion, PromotionPlacement } from "@/types/database";

interface PromotionsManagerProps {
  initialPromotions: Promotion[];
}

function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function PromotionsManager({
  initialPromotions,
}: PromotionsManagerProps) {
  const { showToast } = useToast();
  const [promotions, setPromotions] = useState<Promotion[]>(initialPromotions);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Promotion | null>(null);
  const [isPending, startTransition] = useTransition();

  const [placement, setPlacement] = useState<PromotionPlacement>("card");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [badge, setBadge] = useState("");
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [imageAlt, setImageAlt] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);

  function openCreate() {
    setEditing(null);
    setPlacement("card");
    setTitle("");
    setDescription("");
    setBadge("");
    setImagePath(null);
    setImageAlt("");
    setCtaLabel("");
    setCtaUrl("");
    setStartsAt("");
    setEndsAt("");
    setIsPublished(true);
    setSortOrder(promotions.length + 1);
    setFormOpen(true);
  }

  function openEdit(promo: Promotion) {
    setEditing(promo);
    setPlacement(promo.placement);
    setTitle(promo.title);
    setDescription(promo.description || "");
    setBadge(promo.badge || "");
    setImagePath(promo.image_path);
    setImageAlt(promo.image_alt || "");
    setCtaLabel(promo.cta_label || "");
    setCtaUrl(promo.cta_url || "");
    setStartsAt(toDatetimeLocalValue(promo.starts_at));
    setEndsAt(toDatetimeLocalValue(promo.ends_at));
    setIsPublished(promo.is_published);
    setSortOrder(promo.sort_order);
    setFormOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        placement,
        title,
        description: description || null,
        badge: badge || null,
        image_path: imagePath,
        image_alt: imageAlt || title,
        cta_label: ctaLabel || null,
        cta_url: ctaUrl || null,
        starts_at: startsAt || null,
        ends_at: endsAt || null,
        is_published: isPublished,
        sort_order: sortOrder,
      };

      const res = editing
        ? await updatePromotionAction(editing.id, payload)
        : await createPromotionAction(payload);

      if (!res.ok || !res.data) {
        showToast("error", res.message);
        return;
      }

      if (editing) {
        setPromotions((prev) =>
          prev
            .map((p) => (p.id === editing.id ? res.data! : p))
            .sort((a, b) => a.sort_order - b.sort_order)
        );
      } else {
        setPromotions((prev) =>
          [...prev, res.data!].sort((a, b) => a.sort_order - b.sort_order)
        );
      }

      showToast("success", res.message);
      setFormOpen(false);
    });
  }

  function handleTogglePublish(promo: Promotion) {
    startTransition(async () => {
      const next = !promo.is_published;
      const res = await togglePromotionPublishedAction(promo.id, next);
      if (!res.ok) {
        showToast("error", res.message);
        return;
      }
      setPromotions((prev) =>
        prev.map((p) => (p.id === promo.id ? { ...p, is_published: next } : p))
      );
      showToast("success", res.message);
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deletePromotionAction(deleteTarget.id);
      if (!res.ok) {
        showToast("error", res.message);
        setDeleteTarget(null);
        return;
      }
      setPromotions((prev) => prev.filter((p) => p.id !== deleteTarget.id));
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
          <span>Tambah Promo</span>
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl p-6 border border-brand-sunflower/45 shadow-card space-y-4"
        >
          <h3 className="font-display font-bold text-sm text-brand-dark">
            {editing ? `Edit Promo: ${editing.title}` : "Tambah Promo Baru"}
          </h3>

          <ImageUploader
            label="Gambar Promo (Opsional untuk Wide Banner)"
            bucket="promotion-images"
            folder="promotions"
            value={imagePath}
            onChange={setImagePath}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Penempatan *
              </label>
              <select
                value={placement}
                onChange={(e) =>
                  setPlacement(e.target.value as PromotionPlacement)
                }
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 bg-white text-xs focus:outline-none focus:border-brand-red"
              >
                <option value="card">Kartu Promo (Grid)</option>
                <option value="wide_banner">Banner Lebar (Wide Banner)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Badge Label
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="Contoh: Event Spesial / Menu Baru"
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-brand-dark">
                Judul Promo *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Paket Hemat."
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-brand-dark">
                Deskripsi
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Teks Tombol CTA
              </label>
              <input
                type="text"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                placeholder="Contoh: Klaim Promo"
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                URL Tombol CTA
              </label>
              <input
                type="text"
                value={ctaUrl}
                onChange={(e) => setCtaUrl(e.target.value)}
                placeholder="#lokasi atau https://..."
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Mulai Berlaku (Opsional)
              </label>
              <input
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Berakhir (Opsional)
              </label>
              <input
                type="datetime-local"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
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
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="w-4 h-4 accent-brand-red"
                />
                <span>Terbitkan ke Website Publik</span>
              </label>
            </div>
          </div>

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
              {isPending ? "Menyimpan..." : "Simpan Promo"}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-brand-sunflower/35 shadow-card overflow-hidden">
        {promotions.length === 0 ? (
          <div className="p-8 text-center text-xs text-brand-gray">
            Belum ada promo yang dibuat.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {promotions.map((promo) => {
              const thumb = resolveMediaUrl("promotion-images", promo.image_path);
              return (
                <div
                  key={promo.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-brand-cream/30"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-16 h-12 rounded-xl bg-brand-cream border border-brand-sunflower/40 overflow-hidden shrink-0 flex items-center justify-center text-[10px] font-bold text-brand-red">
                      {thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={thumb}
                          alt={promo.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>BANNER</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-xs text-brand-dark">
                          {promo.title}
                        </span>
                        <StatusBadge variant="neutral">
                          {promo.placement === "wide_banner"
                            ? "Wide Banner"
                            : "Card"}
                        </StatusBadge>
                        {promo.badge && (
                          <span className="text-[10px] font-semibold text-brand-spritz">
                            {promo.badge}
                          </span>
                        )}
                      </div>
                      {promo.description && (
                        <p className="text-[11px] text-brand-gray line-clamp-1 mt-0.5">
                          {promo.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleTogglePublish(promo)}
                      className="cursor-pointer"
                    >
                      <StatusBadge
                        variant={promo.is_published ? "success" : "warning"}
                      >
                        {promo.is_published ? "Terbit" : "Draft"}
                      </StatusBadge>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(promo)}
                      aria-label={`Edit ${promo.title}`}
                      className="p-1.5 rounded-lg border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(promo)}
                      aria-label={`Hapus ${promo.title}`}
                      className="p-1.5 rounded-lg border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Promo"
        description={`Yakin ingin menghapus promo "${deleteTarget?.title}"?`}
        loading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
