import { Suspense } from "react";
import { redirect } from "next/navigation";
import ReviewStep from "@/components/checkout/ReviewStep";
import { getUserPreferences } from "@/app/_actions/user-preferences";

export const metadata = {
  title: "Review order | Smartwave",
  description: "Review your order before payment",
};

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: { source?: string };
}) {
  if (searchParams.source !== "cart") {
    redirect("/cart");
  }

  const userPrefs = await getUserPreferences();
  if (!userPrefs.success) {
    redirect("/auth/signin?callbackUrl=/checkout/review?source=cart");
  }
  if (!userPrefs.cart || userPrefs.cart.length === 0) {
    redirect("/cart");
  }

  const items = userPrefs.cart.map((item) => ({
    productId: item.productId,
    name: item.name,
    type: item.type,
    price: item.price,
    quantity: item.quantity,
    currency: item.currency,
    color: typeof item.color === "string" ? item.color : undefined,
  }));

  return (
    <div className="container mx-auto px-4 py-8">
      <Suspense fallback={<div className="flex h-64 items-center justify-center">Loading</div>}>
        <ReviewStep items={items} addresses={userPrefs.shippingAddresses || []} />
      </Suspense>
    </div>
  );
}
