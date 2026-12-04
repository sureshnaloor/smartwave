import { Suspense } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmployeeSignInPage from "./employee-signin-client";

export default function EmployeeSignInRoute() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <EmployeeSignInPage />
    </Suspense>
  );
}
