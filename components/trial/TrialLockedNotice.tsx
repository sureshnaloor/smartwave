"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useLanguage } from "@/context/LanguageContext";

export default function TrialLockedNotice() {
  const { t } = useLanguage();
  const { status } = useSession();
  const pricingHref = status === "authenticated" ? "/profile?section=pricing" : "/#pricing";

  return (
    <div
      role="status"
      className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
    >
      <p>{t("trial.publicNote")}</p>
      <Link href={pricingHref} className="mt-2 inline-flex items-center justify-center rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
        {t("trial.endedCta")}
      </Link>
    </div>
  );
}
