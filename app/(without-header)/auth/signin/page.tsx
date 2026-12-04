import { Suspense } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";
import SignInPage from "./signin-client";

export default function SignInRoute() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <SignInPage />
    </Suspense>
  );
}
