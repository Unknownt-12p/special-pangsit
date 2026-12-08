import { formatRupiah, normalizeWhatsappNumber } from "./format";
import { calculateCartTotal, calculateItemSubtotal } from "./pricing";
import type { CartItem, Outlet } from "@/types/database";

export type PickupMethod = "Takeaway" | "Dine In" | "Delivery";
export type PaymentMethod = "QRIS" | "Tunai (Cash)" | "Transfer Bank";

export interface BuildWhatsAppOrderInput {
  brandName?: string;
  outlet: Pick<Outlet, "name" | "whatsapp_number" | "whatsapp_verified">;
  customerName: string;
  pickupMethod: PickupMethod;
  paymentMethod: PaymentMethod;
  items: CartItem[];
}

export function buildWhatsAppOrderMessage(input: BuildWhatsAppOrderInput): string {
  const brand = input.brandName?.trim() || "Special Pangsit";
  const total = calculateCartTotal(input.items);

  const itemLines = input.items
    .map((item, idx) => {
      const sub = calculateItemSubtotal(item.unitPrice, item.quantity);
      const lines = [
        `${idx + 1}. *${item.productName}* (${item.quantity}x) - ${formatRupiah(sub)}`,
      ];
      if (item.variantName) {
        lines.push(`   • Varian: ${item.variantName}`);
      }
      if (item.toppings.length > 0) {
        lines.push(
          `   • Topping: ${item.toppings.map((t) => t.name).join(", ")}`
        );
      }
      if (item.notes.trim()) {
        lines.push(`   • Catatan: ${item.notes.trim()}`);
      }
      return lines.join("\n");
    })
    .join("\n");

  return (
    `Halo *${brand} (${input.outlet.name})*! Saya mau pesan:\n\n` +
    `*Outlet Tujuan:* ${input.outlet.name}\n` +
    `*Nama Pemesan:* ${input.customerName.trim()}\n` +
    `*Pengambilan:* ${input.pickupMethod}\n` +
    `*Metode Bayar:* ${input.paymentMethod}\n` +
    `*Kategori Harga:* REGULER\n\n` +
    `*Detail Pesanan:*\n${itemLines}\n\n` +
    `*Total Pesanan: ${formatRupiah(total)}*\nTerima kasih!`
  );
}

export function buildWhatsAppCheckoutUrl(
  input: BuildWhatsAppOrderInput
): { ok: true; url: string; message: string } | { ok: false; error: string } {
  if (input.items.length === 0) {
    return { ok: false, error: "Keranjang pesanan masih kosong." };
  }

  if (!input.customerName.trim()) {
    return { ok: false, error: "Mohon isi nama pemesan terlebih dahulu." };
  }

  if (!input.outlet.whatsapp_verified || !input.outlet.whatsapp_number) {
    return {
      ok: false,
      error: `Nomor WhatsApp untuk ${input.outlet.name} belum dikonfirmasi oleh admin. Silakan pilih outlet lain atau hubungi outlet langsung.`,
    };
  }

  const { valid, normalized } = normalizeWhatsappNumber(input.outlet.whatsapp_number);
  if (!valid) {
    return {
      ok: false,
      error: `Format nomor WhatsApp ${input.outlet.name} belum valid. Hubungi admin untuk memperbarui nomor outlet.`,
    };
  }

  const message = buildWhatsAppOrderMessage(input);
  const url = `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;

  return { ok: true, url, message };
}
