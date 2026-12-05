import { Suspense } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";
import PrintOrderPage from "./print-client";

export default function PrintOrderRoute() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <PrintOrderPage />
    </Suspense>
  );
}
