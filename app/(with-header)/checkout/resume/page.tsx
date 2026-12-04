"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useCart } from "@/context/CartContext";
import {
  clearPendingPurchase,
  readPendingPurchase,
  savePendingPurchase,
} from "@/hooks/useCheckoutPurchase";

export default function CheckoutResumePage() {
  const { status } = useSession();
  const router = useRouter();
  const { refreshCart } = useCart();
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (status === "loading" || started) return;
    setStarted(true);

    if (status !== "authenticated") {
      const callback = encodeURIComponent("/checkout/resume");
      router.replace(`/auth/signin?callbackUrl=${callback}`);
      return;
    }

    const pending = readPendingPurchase();
    if (!pending) {
      router.replace("/cart");
      return;
    }

    savePendingPurchase(
      {
        productId: pending.productId,
        name: pending.name,
        price: pending.price,
        type: pending.type === "card" ? "card" : "plan",
      },
      pending.currency || "USD"
    )
      .then(async (result) => {
        if (!result.success) {
          toast.error(result.error);
          router.replace("/cart");
          return;
        }
        clearPendingPurchase();
        await refreshCart();
        router.replace("/cart");
      })
      .catch(() => {
        toast.error("Failed to start checkout. Please try again.");
        router.replace("/cart");
      });
  }, [status, started, router, refreshCart]);

  return <LoadingSpinner />;
}
