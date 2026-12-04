"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { getMyDigitalAccess } from "@/app/_actions/digital-access";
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

export default function TrialExpiredAlert() {
  const { status } = useSession();
  const { t } = useLanguage();
  const [locked, setLocked] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") {
      setLocked(false);
      return;
    }

    let cancelled = false;
    getMyDigitalAccess()
      .then((access) => {
        if (cancelled || !access?.locked) return;
        setLocked(true);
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

  if (!locked) return null;

  return (
    <>
      <div
        role="alert"
        className="fixed inset-x-0 top-[5.5rem] z-40 border-b border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-sm dark:border-amber-800 dark:bg-amber-950/90 dark:text-amber-100"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>{t("trial.banner")}</p>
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
            <DialogDescription>{t("trial.endedBody")}</DialogDescription>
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
