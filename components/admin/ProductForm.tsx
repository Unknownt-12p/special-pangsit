"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  createProductAction,
  updateProductAction,
} from "@/lib/actions/products";
import { slugify } from "@/lib/utils/format";
import { ImageUploader } from "./ImageUploader";
import { useToast } from "./ToastProvider";
import type { Category, Product } from "@/types/database";

interface ProductFormProps {
  categories: Category[];
  initialProduct?: Product | null;
}

export function ProductForm({
  categories,
  initialProduct = null,
}: ProductFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [categoryId, setCategoryId] = useState(
    initialProduct?.category_id || categories[0]?.id || ""
  );
  const [name, setName] = useState(initialProduct?.name || "");
  const [slug, setSlug] = useState(initialProduct?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialProduct));
  const [shortDesc, setShortDesc] = useState(
    initialProduct?.short_description || ""
  );
  const [description, setDescription] = useState(
    initialProduct?.description || ""
  );
  const [basePrice, setBasePrice] = useState(
    initialProduct ? String(initialProduct.base_price) : "15000"
  );
  const [imagePath, setImagePath] = useState<string | null>(
    initialProduct?.image_path || null
  );
  const [imageAlt, setImageAlt] = useState(initialProduct?.image_alt || "");
  const [badge, setBadge] = useState(initialProduct?.badge || "");
  const [variantTitle, setVariantTitle] = useState(
    initialProduct?.variant_title || "Pilih Varian / Level Pedas"
  );
  const [notePlaceholder, setNotePlaceholder] = useState(
    initialProduct?.note_placeholder || "Contoh: Daun bawang dipisah..."
  );
  const [isVariantRequired, setIsVariantRequired] = useState(
    initialProduct?.is_variant_required ?? true
  );
  const [isAvailable, setIsAvailable] = useState(
    initialProduct?.is_available ?? true
  );
  const [isFeatured, setIsFeatured] = useState(
    initialProduct?.is_featured ?? false
  );
  const [isActive, setIsActive] = useState(initialProduct?.is_active ?? true);
  const [sortOrder, setSortOrder] = useState(initialProduct?.sort_order ?? 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        category_id: categoryId,
        name,
        slug,
        short_description: shortDesc || null,
        description: description || null,
        base_price: Number(basePrice),
        image_path: imagePath,
        image_alt: imageAlt || name,
        badge: badge || null,
        variant_title: variantTitle || null,
        note_placeholder: notePlaceholder || null,
        is_variant_required: isVariantRequired,
        is_available: isAvailable,
        is_featured: isFeatured,
        is_active: isActive,
        sort_order: sortOrder,
      };

      const res = initialProduct
        ? await updateProductAction(initialProduct.id, payload)
        : await createProductAction(payload);

      if (!res.ok || !res.data) {
        showToast("error", res.message);
        return;
      }

      showToast("success", res.message);
      if (!initialProduct) {
        router.push(`/admin/products/${res.data.id}/edit`);
      } else {
        router.refresh();
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-6 border border-brand-sunflower/40 shadow-card space-y-5"
    >
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-gray-100">
        <div>
          <h3 className="font-display font-bold text-base text-brand-dark">
            {initialProduct ? "Informasi Produk" : "Buat Produk Baru"}
          </h3>
          <p className="text-xs text-brand-gray">
            {initialProduct
              ? "Perbarui detail menu, harga, dan gambar produk."
              : "Setelah disimpan, Anda dapat menambahkan varian dan topping produk."}
          </p>
        </div>

        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-gray hover:text-brand-red"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali</span>
        </Link>
      </div>

      <ImageUploader
        label="Foto Produk"
        bucket="menu-images"
        folder="products"
        value={imagePath}
        onChange={setImagePath}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-brand-dark">
            Nama Produk *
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
            placeholder="Contoh: Pangsit Chili Oil"
            className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-brand-dark">
            Slug Unik *
          </label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(slugify(e.target.value));
            }}
            className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs font-mono focus:outline-none focus:border-brand-red"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-brand-dark">
            Kategori *
          </label>
          <select
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 bg-white text-xs focus:outline-none focus:border-brand-red"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-brand-dark">
            Harga Dasar (Rp integer) *
          </label>
          <input
            type="number"
            required
            min={0}
            step={500}
            value={basePrice}
            onChange={(e) => setBasePrice(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-brand-dark">
            Badge Label (Opsional)
          </label>
          <input
            type="text"
            value={badge}
            onChange={(e) => setBadge(e.target.value)}
            placeholder="Contoh: Jagoan dapur / Favorit"
            className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-brand-dark">
            Alt Text Gambar
          </label>
          <input
            type="text"
            value={imageAlt}
            onChange={(e) => setImageAlt(e.target.value)}
            placeholder="Deskripsi foto untuk aksesibilitas"
            className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label className="block text-xs font-bold text-brand-dark">
            Deskripsi Singkat (Tampil di Card)
          </label>
          <input
            type="text"
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            placeholder="Ringkasan 1 kalimat..."
            className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label className="block text-xs font-bold text-brand-dark">
            Deskripsi Lengkap (Tampil di Modal)
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-brand-dark">
            Label Pilihan Varian
          </label>
          <input
            type="text"
            value={variantTitle}
            onChange={(e) => setVariantTitle(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-brand-dark">
            Placeholder Catatan
          </label>
          <input
            type="text"
            value={notePlaceholder}
            onChange={(e) => setNotePlaceholder(e.target.value)}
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

      <div className="flex flex-wrap gap-5 pt-2">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-brand-dark cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-4 h-4 accent-brand-red"
          />
          <span>Aktif / Tampil</span>
        </label>
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-brand-dark cursor-pointer">
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
            className="w-4 h-4 accent-brand-red"
          />
          <span>Stok Tersedia</span>
        </label>
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-brand-dark cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="w-4 h-4 accent-brand-red"
          />
          <span>Produk Unggulan (Hero)</span>
        </label>
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-brand-dark cursor-pointer">
          <input
            type="checkbox"
            checked={isVariantRequired}
            onChange={(e) => setIsVariantRequired(e.target.checked)}
            className="w-4 h-4 accent-brand-red"
          />
          <span>Varian Wajib Dipilih</span>
        </label>
      </div>

      <div className="flex justify-end pt-3 border-t border-gray-100">
        <button
          type="submit"
          disabled={isPending || categories.length === 0}
          className="px-5 py-2.5 rounded-xl bg-brand-red hover:bg-brand-darkRed disabled:opacity-60 text-brand-cream text-xs font-bold shadow-redGlow transition cursor-pointer"
        >
          {isPending
            ? "Menyimpan..."
            : initialProduct
            ? "Simpan Perubahan Produk"
            : "Buat Produk & Lanjut ke Varian"}
        </button>
      </div>
    </form>
  );
}
