import { Suspense } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";
import OrderSuccess from "./order-success-client";

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <OrderSuccess />
    </Suspense>
  );
}
