"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getUserPreferences, saveCart, type CartItem } from "@/app/_actions/user-preferences";
import { useCart } from "@/context/CartContext";
import { useCountry } from "@/context/CountryContext";

const PENDING_KEY = "sw-pending-purchase";

export type CheckoutProduct = {
  productId: string;
  name: string;
  price: number;
  type: "plan" | "card";
};

function toCartItem(product: CheckoutProduct, currency: string): CartItem {
  return {
    productId: product.productId,
    name: product.name,
    price: Math.round(product.price * 100) / 100,
    currency,
    type: product.type,
    quantity: 1,
  };
}

export async function savePendingPurchase(product: CheckoutProduct, currency: string) {
  const item = toCartItem(product, currency);
  if (!(item.price > 0)) {
    return { success: false as const, error: "This plan is not available to purchase right now." };
  }

  const prefs = await getUserPreferences();
  const current = prefs.cart || [];
  const existingIndex = current.findIndex((entry) => entry.productId === item.productId);
  const next = [...current];

  if (existingIndex >= 0) {
    if (item.type === "card") {
      next[existingIndex] = {
        ...next[existingIndex],
        quantity: next[existingIndex].quantity + 1,
        price: item.price,
        currency: item.currency,
        name: item.name,
      };
    } else {
      next[existingIndex] = { ...next[existingIndex], ...item, quantity: 1 };
    }
  } else {
    next.push(item);
  }

  const result = await saveCart(next);
  return result.success ? { success: true as const } : { success: false as const, error: result.error || "Failed to add item to cart" };
}

export function useCheckoutPurchase() {
  const { data: session } = useSession();
  const router = useRouter();
  const { refreshCart } = useCart();
  const { selectedCountry } = useCountry();

  const buy = async (product: CheckoutProduct) => {
    const item = toCartItem(product, selectedCountry.currency);
    if (!(item.price > 0)) {
      toast.error("This plan is not available to purchase right now.");
      return;
    }

    if (!session) {
      sessionStorage.setItem(PENDING_KEY, JSON.stringify(item));
      toast.success("Great decision!", {
        description: "Please sign in to continue to checkout.",
      });
      const callback = encodeURIComponent("/checkout/resume");
      router.push(`/auth/signin?callbackUrl=${callback}`);
      return;
    }

    const result = await savePendingPurchase(product, selectedCountry.currency);
    if (!result.success) {
      toast.error(result.error);
      return;
    }

    await refreshCart();
    router.push("/cart");
  };

  return buy;
}

export function readPendingPurchase(): CartItem | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(PENDING_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CartItem;
  } catch {
    return null;
  }
}

export function clearPendingPurchase() {
  sessionStorage.removeItem(PENDING_KEY);
}
