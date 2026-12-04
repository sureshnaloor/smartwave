"use server";

import { resolveCheckoutCoupon } from "@/lib/checkout-totals";

export async function applyCheckoutCoupon(code: string) {
  const coupon = resolveCheckoutCoupon(code);
  if (!coupon) {
    return { ok: false as const, error: "This code is not valid." };
  }
  return { ok: true as const, code: coupon.code, percent: coupon.percent };
}
