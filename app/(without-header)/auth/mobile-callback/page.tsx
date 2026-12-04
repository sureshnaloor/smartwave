import { Suspense } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";
import MobileAuthCallbackPage from "./mobile-callback-client";

export default function MobileAuthCallbackRoute() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <MobileAuthCallbackPage />
    </Suspense>
  );
}
