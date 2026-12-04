export const SAUDI_VAT_RATE = 0.15;

const PRODUCT_NAMES: Record<string, string> = {
  card_basic: "Basic White Card",
  card_color: "Color PVC Card",
  card_premium: "Premium NFC Card",
  card_plus: "Premium Plus Card",
  plan_individual_perpetual: "Individual",
  plan_starter: "Enterprise Starter",
  plan_growth: "Enterprise Growth",
  plan_growth_100: "Enterprise Growth (100)",
};

export type CheckoutLine = {
  productId?: string;
  name?: string;
  type?: string;
  price: number;
  quantity: number;
  currency?: string;
  color?: string;
};

export function checkoutItemLabel(item: { name?: string; type?: string; productId?: string }) {
  const stored = item.name?.trim();
  const fromCatalog = item.productId ? PRODUCT_NAMES[item.productId] : undefined;
  const raw = stored || fromCatalog || item.type || "Item";
  if ((item.type || "").toLowerCase() === "card" && !/card/i.test(raw)) {
    return `${raw} Card`;
  }
  return raw;
}

export function checkoutSubtotal(items: CheckoutLine[]) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function checkoutBreakdown(subtotal: number, currency: string, discountPercent = 0) {
  const percent = Math.min(Math.max(discountPercent, 0), 100);
  const discount = Math.round(subtotal * (percent / 100) * 100) / 100;
  const taxable = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
  const vatRate = currency === "SAR" ? SAUDI_VAT_RATE : 0;
  const vat = Math.round(taxable * vatRate * 100) / 100;
  const total = Math.round((taxable + vat) * 100) / 100;
  return { subtotal, discount, vat, vatRate, total, discountPercent: percent };
}

export function resolveCheckoutCoupon(code: string) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;

  const table: Record<string, number> = {};
  const raw = process.env.CHECKOUT_COUPONS || "";
  for (const entry of raw.split(",")) {
    const [couponCode, percentText] = entry.split(":").map((part) => part.trim());
    const percent = Number(percentText);
    if (couponCode && percent > 0 && percent < 100) {
      table[couponCode.toUpperCase()] = percent;
    }
  }

  const percent = table[normalized];
  if (!percent) return null;
  return { code: normalized, percent };
}
