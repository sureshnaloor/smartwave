"use client";

import Link from "next/link";
import { Check, Package, MapPin, ClipboardList, CreditCard } from "lucide-react";
import { useCountry } from "@/context/CountryContext";
import { currencyConfig } from "@/lib/currencyConfig";
import { checkoutBreakdown, checkoutItemLabel, checkoutSubtotal, type CheckoutLine } from "@/lib/checkout-totals";

export type CheckoutStep = "product" | "details" | "summary" | "payment";

const STEPS: { id: CheckoutStep; label: string; href: string; icon: typeof Package }[] = [
  { id: "product", label: "Product", href: "/cart", icon: Package },
  { id: "details", label: "Details", href: "/checkout/address?source=cart", icon: MapPin },
  { id: "summary", label: "Summary", href: "/checkout/review?source=cart", icon: ClipboardList },
  { id: "payment", label: "Payment", href: "/payment?source=cart", icon: CreditCard },
];

const ORDER: CheckoutStep[] = ["product", "details", "summary", "payment"];

export const CHECKOUT_ADDRESS_KEY = "sw-checkout-address-id";
export const CHECKOUT_COUPON_KEY = "sw-checkout-coupon";

export function CheckoutFrame({
  step,
  items,
  discountPercent = 0,
  couponCode,
  title,
  children,
  footer,
}: {
  step: CheckoutStep;
  items: CheckoutLine[];
  discountPercent?: number;
  couponCode?: string;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const { selectedCountry } = useCountry();
  const currencyCode = items.find((item) => item.currency)?.currency || selectedCountry.currency;
  const currency = currencyConfig[currencyCode] || currencyConfig.USD;
  const currentIndex = ORDER.indexOf(step);
  const subtotal = checkoutSubtotal(items);
  const totals = checkoutBreakdown(subtotal, currencyCode, discountPercent);

  const formatPrice = (price: number) =>
    currency.position === "before"
      ? `${currency.symbol}${price.toFixed(2)}`
      : `${price.toFixed(2)} ${currency.symbol}`;

  return (
    <div className="checkout-panel mx-auto grid max-w-5xl gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm md:p-6 dark:border-slate-700 dark:bg-[#0e1628] dark:text-slate-100">
        <ol className="mb-6 flex flex-wrap items-center gap-2">
          {STEPS.map((item, index) => {
            const done = index < currentIndex;
            const active = item.id === step;
            const Icon = done ? Check : item.icon;
            const className = `inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
              active
                ? "border-primary bg-primary text-primary-foreground"
                : done
                  ? "border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-600 dark:bg-transparent dark:text-slate-200"
                  : "border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400"
            }`;
            const content = (
              <>
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </>
            );
            return (
              <li key={item.id} className="flex items-center gap-2">
                {index > 0 && <span className="text-slate-400 dark:text-slate-500">›</span>}
                {done ? (
                  <Link href={item.href} className={className}>
                    {content}
                  </Link>
                ) : (
                  <span className={className}>{content}</span>
                )}
              </li>
            );
          })}
        </ol>

        <h1 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">{title}</h1>
        {children}
        {footer && (
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-white/10">
            {footer}
          </div>
        )}
      </section>

      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 dark:border-slate-700 dark:bg-[#0e1628] dark:text-slate-100">
        <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Order</h2>
        <div className="space-y-2 border-b border-slate-200 pb-3 dark:border-white/10">
          {items.length === 0 && <p className="text-xs text-slate-500 dark:text-slate-400">No items yet</p>}
          {items.map((item) => (
            <div
              key={item.productId || item.name}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/5"
            >
              <div className="flex items-start justify-between gap-3 text-sm">
                <span className="font-medium text-slate-900 dark:text-slate-100">{checkoutItemLabel(item)}</span>
                <span className="shrink-0 tabular-nums font-medium text-slate-900 dark:text-slate-100">{formatPrice(item.price * item.quantity)}</span>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Qty {item.quantity}</p>
            </div>
          ))}
        </div>
        <dl className="mt-3 space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">{formatPrice(totals.subtotal)}</dd>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between text-emerald-700 dark:text-emerald-300">
              <dt>Discount{couponCode ? ` (${couponCode})` : ""}</dt>
              <dd className="tabular-nums">−{formatPrice(totals.discount)}</dd>
            </div>
          )}
          {totals.vat > 0 && (
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <dt>VAT 15%</dt>
              <dd className="tabular-nums">{formatPrice(totals.vat)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold text-slate-900 dark:border-white/10 dark:text-white">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatPrice(totals.total)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          Secure payment via Razorpay. Card details are collected on the payment step.
        </p>
      </aside>
    </div>
  );
}
