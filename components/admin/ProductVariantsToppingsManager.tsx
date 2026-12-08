"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  createToppingAction,
  createVariantAction,
  deleteToppingAction,
  deleteVariantAction,
  updateToppingAction,
  updateVariantAction,
} from "@/lib/actions/products";
import { formatRupiah } from "@/lib/utils/format";
import { StatusBadge } from "./StatusBadge";
import { useToast } from "./ToastProvider";
import type { ProductTopping, ProductVariant } from "@/types/database";

interface ProductVariantsToppingsManagerProps {
  productId: string;
  initialVariants: ProductVariant[];
  initialToppings: ProductTopping[];
}

export function ProductVariantsToppingsManager({
  productId,
  initialVariants,
  initialToppings,
}: ProductVariantsToppingsManagerProps) {
  const { showToast } = useToast();
  const [variants, setVariants] = useState<ProductVariant[]>(initialVariants);
  const [toppings, setToppings] = useState<ProductTopping[]>(initialToppings);
  const [isPending, startTransition] = useTransition();

  // Variant form state
  const [vName, setVName] = useState("");
  const [vPriceAdj, setVPriceAdj] = useState("0");
  const [vDefault, setVDefault] = useState(false);

  // Topping form state
  const [tName, setTName] = useState("");
  const [tPrice, setTPrice] = useState("3000");

  function handleAddVariant(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createVariantAction({
        product_id: productId,
        name: vName,
        price_adjustment: Number(vPriceAdj),
        is_default: vDefault,
        is_active: true,
        sort_order: variants.length + 1,
      });

      if (!res.ok || !res.data) {
        showToast("error", res.message);
        return;
      }

      setVariants((prev) => {
        const updated = vDefault
          ? prev.map((v) => ({ ...v, is_default: false }))
          : prev;
        return [...updated, res.data!];
      });
      setVName("");
      setVPriceAdj("0");
      setVDefault(false);
      showToast("success", res.message);
    });
  }

  function handleToggleVariant(v: ProductVariant) {
    startTransition(async () => {
      const res = await updateVariantAction(v.id, {
        product_id: productId,
        name: v.name,
        price_adjustment: v.price_adjustment,
        is_default: v.is_default,
        is_active: !v.is_active,
        sort_order: v.sort_order,
      });

      if (!res.ok || !res.data) {
        showToast("error", res.message);
        return;
      }

      setVariants((prev) =>
        prev.map((item) => (item.id === v.id ? res.data! : item))
      );
      showToast("success", res.message);
    });
  }

  function handleDeleteVariant(vId: string) {
    startTransition(async () => {
      const res = await deleteVariantAction(vId, productId);
      if (!res.ok) {
        showToast("error", res.message);
        return;
      }
      setVariants((prev) => prev.filter((v) => v.id !== vId));
      showToast("success", res.message);
    });
  }

  function handleAddTopping(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createToppingAction({
        product_id: productId,
        name: tName,
        additional_price: Number(tPrice),
        is_active: true,
        sort_order: toppings.length + 1,
      });

      if (!res.ok || !res.data) {
        showToast("error", res.message);
        return;
      }

      setToppings((prev) => [...prev, res.data!]);
      setTName("");
      setTPrice("3000");
      showToast("success", res.message);
    });
  }

  function handleToggleTopping(t: ProductTopping) {
    startTransition(async () => {
      const res = await updateToppingAction(t.id, {
        product_id: productId,
        name: t.name,
        additional_price: t.additional_price,
        is_active: !t.is_active,
        sort_order: t.sort_order,
      });

      if (!res.ok || !res.data) {
        showToast("error", res.message);
        return;
      }

      setToppings((prev) =>
        prev.map((item) => (item.id === t.id ? res.data! : item))
      );
      showToast("success", res.message);
    });
  }

  function handleDeleteTopping(tId: string) {
    startTransition(async () => {
      const res = await deleteToppingAction(tId, productId);
      if (!res.ok) {
        showToast("error", res.message);
        return;
      }
      setToppings((prev) => prev.filter((t) => t.id !== tId));
      showToast("success", res.message);
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Variants Card */}
      <div className="bg-white rounded-2xl p-5 border border-brand-sunflower/40 shadow-card space-y-4">
        <div>
          <h3 className="font-display font-bold text-sm text-brand-dark">
            Varian Produk ({variants.length})
          </h3>
          <p className="text-[11px] text-brand-gray">
            Contoh: Original, Pedas Level 1–3, Less Sugar. Penyesuaian harga boleh 0 atau +/- Rupiah.
          </p>
        </div>

        <form onSubmit={handleAddVariant} className="grid grid-cols-12 gap-2">
          <input
            type="text"
            required
            value={vName}
            onChange={(e) => setVName(e.target.value)}
            placeholder="Nama varian..."
            className="col-span-6 px-3 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
          />
          <input
            type="number"
            required
            step={500}
            value={vPriceAdj}
            onChange={(e) => setVPriceAdj(e.target.value)}
            placeholder="+/- Rp"
            aria-label="Penyesuaian harga"
            className="col-span-4 px-3 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
          />
          <button
            type="submit"
            disabled={isPending}
            aria-label="Tambah varian"
            className="col-span-2 rounded-xl bg-brand-red hover:bg-brand-darkRed text-brand-cream flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
          <label className="col-span-12 inline-flex items-center gap-2 text-[11px] font-medium text-brand-gray cursor-pointer">
            <input
              type="checkbox"
              checked={vDefault}
              onChange={(e) => setVDefault(e.target.checked)}
              className="w-3.5 h-3.5 accent-brand-red"
            />
            <span>Jadikan varian default terpilih</span>
          </label>
        </form>

        <div className="space-y-2">
          {variants.length === 0 ? (
            <p className="text-xs text-brand-gray py-4 text-center">
              Belum ada varian.
            </p>
          ) : (
            variants.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-gray-100 bg-brand-cream/40 text-xs"
              >
                <div>
                  <span className="font-bold text-brand-dark">{v.name}</span>
                  {v.is_default && (
                    <span className="ml-2 text-[10px] font-semibold text-brand-red">
                      (Default)
                    </span>
                  )}
                  <span className="block text-[11px] text-brand-gray">
                    Penyesuaian:{" "}
                    {v.price_adjustment >= 0 ? "+" : ""}
                    {formatRupiah(v.price_adjustment)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggleVariant(v)}
                    className="cursor-pointer"
                  >
                    <StatusBadge variant={v.is_active ? "success" : "neutral"}>
                      {v.is_active ? "Aktif" : "Off"}
                    </StatusBadge>
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDeleteVariant(v.id)}
                    aria-label={`Hapus varian ${v.name}`}
                    className="p-1.5 rounded-lg text-brand-gray hover:text-brand-red cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Toppings Card */}
      <div className="bg-white rounded-2xl p-5 border border-brand-sunflower/40 shadow-card space-y-4">
        <div>
          <h3 className="font-display font-bold text-sm text-brand-dark">
            Extra Topping ({toppings.length})
          </h3>
          <p className="text-[11px] text-brand-gray">
            Topping opsional dengan biaya tambahan (integer Rupiah).
          </p>
        </div>

        <form onSubmit={handleAddTopping} className="grid grid-cols-12 gap-2">
          <input
            type="text"
            required
            value={tName}
            onChange={(e) => setTName(e.target.value)}
            placeholder="Nama topping..."
            className="col-span-6 px-3 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
          />
          <input
            type="number"
            required
            min={0}
            step={500}
            value={tPrice}
            onChange={(e) => setTPrice(e.target.value)}
            placeholder="Harga Rp"
            aria-label="Harga topping"
            className="col-span-4 px-3 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
          />
          <button
            type="submit"
            disabled={isPending}
            aria-label="Tambah topping"
            className="col-span-2 rounded-xl bg-brand-red hover:bg-brand-darkRed text-brand-cream flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>

        <div className="space-y-2">
          {toppings.length === 0 ? (
            <p className="text-xs text-brand-gray py-4 text-center">
              Belum ada topping tambahan.
            </p>
          ) : (
            toppings.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-gray-100 bg-brand-cream/40 text-xs"
              >
                <div>
                  <span className="font-bold text-brand-dark">{t.name}</span>
                  <span className="block text-[11px] text-brand-red font-semibold">
                    +{formatRupiah(t.additional_price)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggleTopping(t)}
                    className="cursor-pointer"
                  >
                    <StatusBadge variant={t.is_active ? "success" : "neutral"}>
                      {t.is_active ? "Aktif" : "Off"}
                    </StatusBadge>
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDeleteTopping(t.id)}
                    aria-label={`Hapus topping ${t.name}`}
                    className="p-1.5 rounded-lg text-brand-gray hover:text-brand-red cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
