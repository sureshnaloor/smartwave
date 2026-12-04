import { Suspense } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";
import SignUpPage from "./signup-client";

export default function SignUpRoute() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <SignUpPage />
    </Suspense>
  );
}
