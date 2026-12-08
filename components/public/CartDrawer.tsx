"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  PhoneCall,
  Send,
  ShoppingBag,
  X,
} from "lucide-react";
import { formatRupiah, formatWhatsappDisplay } from "@/lib/utils/format";
import { calculateCartTotal, calculateItemSubtotal } from "@/lib/utils/pricing";
import {
  buildWhatsAppCheckoutUrl,
  type PaymentMethod,
  type PickupMethod,
} from "@/lib/utils/whatsapp";
import type { CartItem, OutletWithLinks } from "@/types/database";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onChangeQuantity: (itemKey: string, delta: number) => void;
  outlets: OutletWithLinks[];
  selectedOutletId: string;
  onSelectOutletId: (outletId: string) => void;
  brandName: string;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onChangeQuantity,
  outlets,
  selectedOutletId,
  onSelectOutletId,
  brandName,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [pickupMethod, setPickupMethod] = useState<PickupMethod>("Takeaway");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("QRIS");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedOutlet =
    outlets.find((o) => o.id === selectedOutletId) || outlets[0] || null;
  const grandTotal = calculateCartTotal(items);
  const waReady = Boolean(
    selectedOutlet?.whatsapp_verified && selectedOutlet?.whatsapp_number
  );

  function handleCheckout() {
    setErrorMsg(null);
    if (!selectedOutlet) {
      setErrorMsg("Belum ada outlet aktif yang tersedia.");
      return;
    }

    const result = buildWhatsAppCheckoutUrl({
      brandName,
      outlet: selectedOutlet,
      customerName,
      pickupMethod,
      paymentMethod,
      items,
    });

    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }

    window.open(result.url, "_blank", "noopener,noreferrer");
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-brand-dark/55 backdrop-blur-sm transition-opacity"
    >
      <aside className="fixed top-0 right-0 h-full w-full max-w-[400px] bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-brand-cream/70 border-b border-brand-sunflower/35 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-brand-red" />
            <h3
              id="cart-drawer-title"
              className="font-display font-extrabold text-base text-brand-dark"
            >
              Keranjang Pesanan
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Keranjang"
            className="w-8 h-8 rounded-full bg-white border border-brand-sunflower/40 hover:bg-brand-lightRed text-brand-dark hover:text-brand-red flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-5 py-4 space-y-5">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-brand-sunflower/70 bg-brand-cream/60 p-6 text-center space-y-2">
              <p className="text-xs font-semibold text-brand-dark">
                Keranjang pesanan masih kosong
              </p>
              <p className="text-[11px] text-brand-gray">
                Pilih menu favoritmu di bagian Eksplorasi Menu terlebih dahulu.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 inline-block px-4 py-1.5 rounded-full bg-brand-lightRed text-brand-red text-xs font-bold hover:bg-brand-red hover:text-brand-cream transition cursor-pointer"
              >
                Pilih Menu
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const subTotal = calculateItemSubtotal(
                  item.unitPrice,
                  item.quantity
                );
                const extraParts = [
                  item.toppings.map((t) => t.name).join(", "),
                  item.notes ? `"${item.notes}"` : "",
                ].filter(Boolean);

                return (
                  <div
                    key={item.key}
                    className="rounded-2xl border border-brand-sunflower/40 p-3.5 flex items-center justify-between gap-3 bg-white"
                  >
                    <div className="min-w-0 flex-1">
                      <h4 className="font-display font-bold text-xs sm:text-sm text-brand-dark truncate">
                        {item.productName}
                      </h4>
                      {item.variantName && (
                        <p className="text-[11px] font-medium text-brand-red mt-0.5">
                          {item.variantName}
                        </p>
                      )}
                      {extraParts.length > 0 && (
                        <p className="text-[10px] text-brand-gray truncate mt-0.5">
                          {extraParts.join(" • ")}
                        </p>
                      )}
                      <p className="font-display font-extrabold text-xs text-brand-dark mt-1.5">
                        {formatRupiah(subTotal)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 border border-brand-sunflower/40 rounded-full px-2 py-1 shrink-0 bg-brand-cream/70">
                      <button
                        type="button"
                        onClick={() => onChangeQuantity(item.key, -1)}
                        aria-label="Kurangi jumlah"
                        className="w-5 h-5 rounded-full flex items-center justify-center text-brand-gray hover:text-brand-red font-bold text-xs transition cursor-pointer"
                      >
                        -
                      </button>
                      <span className="font-display font-bold text-xs text-brand-dark min-w-[14px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onChangeQuantity(item.key, 1)}
                        aria-label="Tambah jumlah"
                        className="w-5 h-5 rounded-full bg-brand-red hover:bg-brand-darkRed text-brand-cream flex items-center justify-center font-bold text-xs transition cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <hr className="border-brand-sunflower/30" />

          {/* Customer & Outlet Form */}
          <div className="space-y-3.5">
            <h4 className="font-display font-bold text-[11px] uppercase tracking-wider text-brand-gray">
              DATA PEMESAN (OTOMATIS MASUK CHAT WA)
            </h4>

            {/* Select Outlet */}
            <div className="space-y-1.5">
              <label
                htmlFor="cart-outlet-select"
                className="block font-display font-bold text-xs text-brand-dark"
              >
                Pilih Outlet Pemesanan <span className="text-brand-red">*</span>
              </label>
              <div className="relative">
                <select
                  id="cart-outlet-select"
                  value={selectedOutlet?.id || ""}
                  onChange={(e) => {
                    onSelectOutletId(e.target.value);
                    setErrorMsg(null);
                  }}
                  disabled={outlets.length === 0}
                  className="w-full appearance-none px-3.5 py-2.5 pr-8 rounded-xl border border-brand-red/40 bg-brand-lightRed/55 text-xs font-bold text-brand-dark focus:outline-none focus:border-brand-red disabled:opacity-60"
                >
                  {outlets.length === 0 ? (
                    <option value="">Belum ada outlet aktif</option>
                  ) : (
                    outlets.map((outlet) => (
                      <option key={outlet.id} value={outlet.id}>
                        {outlet.name}
                      </option>
                    ))
                  )}
                </select>
                <ChevronDown className="w-4 h-4 text-brand-red absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {selectedOutlet && (
                waReady ? (
                  <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                    <PhoneCall className="w-3 h-3 shrink-0" />
                    <span>
                      Admin WA {selectedOutlet.name} (
                      {formatWhatsappDisplay(selectedOutlet.whatsapp_number)})
                    </span>
                  </p>
                ) : (
                  <p className="text-[11px] text-brand-spritz font-medium flex items-start gap-1.5 bg-brand-cream px-2.5 py-2 rounded-xl border border-brand-sunflower/50">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      Nomor WhatsApp {selectedOutlet.name} belum dikonfirmasi admin. Silakan pilih outlet lain atau hubungi cabang.
                    </span>
                  </p>
                )
              )}
            </div>

            {/* Customer Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="cart-customer-name"
                className="block font-display font-bold text-xs text-brand-dark"
              >
                Nama Pemesan <span className="text-brand-red">*</span>
              </label>
              <input
                type="text"
                id="cart-customer-name"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Nama lengkap Anda"
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-sunflower/45 text-xs text-brand-dark placeholder:text-brand-gray/60 focus:outline-none focus:border-brand-red"
              />
            </div>

            {/* Pickup & Payment */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="cart-pickup-method"
                  className="block font-display font-bold text-xs text-brand-dark"
                >
                  Pengambilan
                </label>
                <div className="relative">
                  <select
                    id="cart-pickup-method"
                    value={pickupMethod}
                    onChange={(e) =>
                      setPickupMethod(e.target.value as PickupMethod)
                    }
                    className="w-full appearance-none px-3.5 py-2.5 pr-8 rounded-xl border border-brand-sunflower/45 bg-white text-xs font-medium text-brand-dark focus:outline-none focus:border-brand-red"
                  >
                    <option value="Takeaway">Takeaway</option>
                    <option value="Dine In">Dine In</option>
                    <option value="Delivery">Delivery</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-brand-gray absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cart-payment-method"
                  className="block font-display font-bold text-xs text-brand-dark"
                >
                  Metode Bayar
                </label>
                <div className="relative">
                  <select
                    id="cart-payment-method"
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value as PaymentMethod)
                    }
                    className="w-full appearance-none px-3.5 py-2.5 pr-8 rounded-xl border border-brand-sunflower/45 bg-white text-xs font-medium text-brand-dark focus:outline-none focus:border-brand-red"
                  >
                    <option value="QRIS">QRIS</option>
                    <option value="Tunai (Cash)">Tunai (Cash)</option>
                    <option value="Transfer Bank">Transfer Bank</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-brand-gray absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="text-[11px] font-semibold text-brand-darkRed bg-brand-lightRed px-3 py-2 rounded-xl border border-brand-red/25"
              >
                {errorMsg}
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 bg-brand-cream/70 border-t border-brand-sunflower/35 space-y-3 shrink-0">
          <div className="flex items-center justify-between text-xs">
            <span className="text-brand-gray">Kategori Harga</span>
            <span className="font-display font-extrabold text-brand-dark tracking-wide">
              REGULER
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-xs sm:text-sm text-brand-dark">
              Total Pesanan
            </span>
            <span className="font-display font-extrabold text-base sm:text-lg text-brand-red">
              {formatRupiah(grandTotal)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            disabled={items.length === 0 || !waReady}
            className="w-full py-3 px-4 rounded-xl bg-[#00965E] hover:bg-[#007E4E] disabled:opacity-50 disabled:cursor-not-allowed text-white font-display font-bold text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>
              {selectedOutlet
                ? `Kirim ke WA ${selectedOutlet.name}`
                : "Kirim ke WhatsApp"}
            </span>
          </button>

          <p className="text-[10px] text-center text-brand-gray">
            Menu pesanan otomatis tertulis di WhatsApp outlet yang dipilih.
          </p>
        </div>
      </aside>
    </div>
  );
}
