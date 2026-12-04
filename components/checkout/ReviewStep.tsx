"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { applyCheckoutCoupon } from "@/app/_actions/checkout-coupon";
import { CheckoutFrame, CHECKOUT_ADDRESS_KEY, CHECKOUT_COUPON_KEY } from "@/components/checkout/CheckoutFrame";
import { checkoutItemLabel, type CheckoutLine } from "@/lib/checkout-totals";
import type { ShippingAddress } from "@/app/_actions/user-preferences";

export default function ReviewStep({
  items,
  addresses,
}: {
  items: CheckoutLine[];
  addresses: ShippingAddress[];
}) {
  const router = useRouter();
  const [address, setAddress] = useState<ShippingAddress | null>(addresses[0] || null);
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; percent: number } | null>(null);
  const [couponMessage, setCouponMessage] = useState("");
  const [applying, setApplying] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    router.prefetch("/payment?source=cart");
    router.prefetch("/checkout/address?source=cart");
    const storedId = sessionStorage.getItem(CHECKOUT_ADDRESS_KEY);
    const match = addresses.find((entry) => entry.id === storedId);
    const fallback = addresses.find((entry) => entry.isDefault) || addresses[0] || null;
    setAddress(match || fallback);

    const storedCoupon = sessionStorage.getItem(CHECKOUT_COUPON_KEY);
    if (!storedCoupon) return;
    try {
      const parsed = JSON.parse(storedCoupon) as { code?: string; percent?: number };
      if (parsed.code && parsed.percent) {
        setCoupon({ code: parsed.code, percent: parsed.percent });
        setCode(parsed.code);
        setCouponMessage("Discount applied");
      }
    } catch {
      sessionStorage.removeItem(CHECKOUT_COUPON_KEY);
    }
  }, [addresses]);

  const applyCode = async () => {
    setApplying(true);
    setCouponMessage("");
    try {
      const result = await applyCheckoutCoupon(code);
      if (!result.ok) {
        setCoupon(null);
        sessionStorage.removeItem(CHECKOUT_COUPON_KEY);
        setCouponMessage(result.error);
        return;
      }
      const next = { code: result.code, percent: result.percent };
      setCoupon(next);
      sessionStorage.setItem(CHECKOUT_COUPON_KEY, JSON.stringify(next));
      setCouponMessage("Discount applied");
    } finally {
      setApplying(false);
    }
  };

  const continueToPayment = () => {
    setAttempted(true);
    if (!accepted) {
      toast.error("Accept the terms before continuing to payment.");
      return;
    }
    if (!address) {
      toast.error("Add a shipping address before payment.");
      router.push("/checkout/address?source=cart");
      return;
    }
    router.push("/payment?source=cart");
  };

  return (
    <CheckoutFrame
      step="summary"
      items={items}
      discountPercent={coupon?.percent || 0}
      couponCode={coupon?.code}
      title="Review your order"
      footer={
        <>
          <button
            type="button"
            onClick={() => router.push("/checkout/address?source=cart")}
            className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 dark:border-white/15 dark:bg-transparent dark:text-slate-200"
          >
            Back
          </button>
          <button
            type="button"
            onClick={continueToPayment}
            className="checkout-next h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Continue to payment
          </button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Ship to</p>
          <p className="font-medium text-slate-900 dark:text-white">{address?.fullName || "No address selected"}</p>
          {address && (
            <p className="mt-1 text-slate-600 dark:text-slate-300">
              {address.addressLine1}
              {address.addressLine2 ? `, ${address.addressLine2}` : ""}
              <br />
              {address.city}, {address.state} {address.postalCode}
              <br />
              {address.country}
              <br />
              {address.mobileNumber}
            </p>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.productId || item.name}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/5"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">Product</p>
              <p className="mt-1 font-medium text-slate-900 dark:text-white">{checkoutItemLabel(item)}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Quantity {item.quantity}</p>
            </div>
          ))}
        </div>

        <div>
          <label htmlFor="coupon" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-100">
            Discount code
          </label>
          <div className="flex gap-2">
            <input
              id="coupon"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              placeholder="Enter a code"
              className="h-9 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:border-white/15 dark:bg-[#0b1220] dark:text-white"
            />
            <button
              type="button"
              onClick={applyCode}
              disabled={applying || !code.trim()}
              className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-slate-100"
            >
              {applying ? "Checking" : "Apply"}
            </button>
          </div>
          {couponMessage && (
            <p className={`mt-1.5 text-xs ${coupon ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"}`}>{couponMessage}</p>
          )}
        </div>

        <label className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(event) => setAccepted(event.target.checked)}
            className="mt-0.5"
          />
          <span>
            I have read and agree to the{" "}
            <Link href="/terms" className="text-blue-700 underline dark:text-blue-300">Terms and Conditions</Link>
            {" "}and the{" "}
            <Link href="/privacy" className="text-blue-700 underline dark:text-blue-300">Privacy Policy</Link>.
          </span>
        </label>
        {attempted && !accepted && (
          <p className="text-xs text-amber-700 dark:text-amber-300">You cannot continue to payment before accepting the Terms and Conditions.</p>
        )}
      </div>
    </CheckoutFrame>
  );
}
