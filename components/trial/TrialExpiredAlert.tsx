"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { getMyDigitalAccess } from "@/app/_actions/digital-access";
import type { DigitalAccessState } from "@/lib/digital-access";
import { useLanguage } from "@/context/LanguageContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const ALERT_SESSION_KEY = "sw-trial-alert";

function formatDateLabel(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function TrialExpiredAlert() {
  const { status } = useSession();
  const { t } = useLanguage();
  const [access, setAccess] = useState<DigitalAccessState | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") {
      setAccess(null);
      return;
    }

    let cancelled = false;
    getMyDigitalAccess()
      .then((result) => {
        if (cancelled || !result?.locked) return;
        setAccess(result);
        if (typeof window !== "undefined" && !sessionStorage.getItem(ALERT_SESSION_KEY)) {
          sessionStorage.setItem(ALERT_SESSION_KEY, "1");
          setOpen(true);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [status]);

  if (!access?.locked) return null;

  const graceDate = formatDateLabel(access.resumeGraceEndsAt);
  const resumeNotice =
    access.resumePhase === "purged"
      ? "Your 30-day post-trial retention window has ended: Resume & Accomplishments data has been removed and the page is no longer available on the free plan."
      : `Upgrade within ${access.resumeGraceDaysLeft} ${
          access.resumeGraceDaysLeft === 1 ? "day" : "days"
        }${
          graceDate ? ` (by ${graceDate})` : ""
        } or your Resume & Accomplishments data will be permanently removed and the page will no longer be available to free users.`;

  return (
    <>
      <div
        role="alert"
        className="fixed inset-x-0 top-[5.5rem] z-40 border-b border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-sm dark:border-amber-800 dark:bg-amber-950/90 dark:text-amber-100"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <p>{t("trial.banner")}</p>
            <p className="text-xs font-medium text-amber-900 dark:text-amber-200">{resumeNotice}</p>
          </div>
          <Link
            href="/profile?section=pricing"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            {t("trial.endedCta")}
          </Link>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("trial.endedTitle")}</DialogTitle>
            <DialogDescription className="space-y-2.5 pt-1">
              <span className="block">{t("trial.endedBody")}</span>
              <span className="block rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
                {resumeNotice}
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t("trial.endedDismiss")}
            </Button>
            <Button asChild>
              <Link href="/profile?section=pricing">{t("trial.endedCta")}</Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
