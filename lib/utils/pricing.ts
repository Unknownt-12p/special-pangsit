import type { CartItem } from "@/types/database";

export interface ToppingPriceInput {
  additionalPrice: number;
}

export function calculateItemUnitPrice(
  basePrice: number,
  variantAdjustment: number,
  toppings: ToppingPriceInput[]
): number {
  const safeBase = Math.max(0, Math.trunc(basePrice));
  const safeVariant = Math.trunc(variantAdjustment);
  const toppingsTotal = toppings.reduce(
    (sum, t) => sum + Math.max(0, Math.trunc(t.additionalPrice)),
    0
  );
  return Math.max(0, safeBase + safeVariant + toppingsTotal);
}

export function calculateItemSubtotal(unitPrice: number, quantity: number): number {
  const safeQty = Math.max(1, Math.trunc(quantity));
  return Math.max(0, Math.trunc(unitPrice)) * safeQty;
}

export function calculateCartTotal(items: Pick<CartItem, "unitPrice" | "quantity">[]): number {
  return items.reduce(
    (sum, item) => sum + calculateItemSubtotal(item.unitPrice, item.quantity),
    0
  );
}
