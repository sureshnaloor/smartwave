"use client";

import { ProfileData } from "@/app/_actions/profile";
import { generateAndUpdateShortUrl } from "@/app/_actions/profile";
import DigitalCard from "@/components/dashboardlogin/digital-card";
import QRCodeGenerator from "@/components/dashboardlogin/qr-code-generator";
import { Button } from "@/components/ui/button";
import { hasRequiredProfileFields, REQUIRED_PROFILE_FIELDS_MESSAGE } from "@/lib/profile-completeness";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import NextLink from "next/link";
import { getMyDigitalAccess } from "@/app/_actions/digital-access";
import type { DigitalAccessState } from "@/lib/digital-access";
import { BarChart3, Crown, LayoutGrid, Link, Lock } from "lucide-react";
import MarketingAssets from "./MarketingAssets";

type Props = {
  profile?: ProfileData;
  /** Logged-in user email; used when profile/userEmail is not yet in state (e.g. before first save). */
  userEmail?: string;
};

export default function MyProfileSidebar({ profile, userEmail: sessionUserEmail }: Props) {
  const [isGeneratingUrl, setIsGeneratingUrl] = useState(false);
  const [initialShortUrl, setInitialShortUrl] = useState(profile?.shorturl);
  const [access, setAccess] = useState<DigitalAccessState | null>(null);

  useEffect(() => {
    let cancelled = false;
    getMyDigitalAccess()
      .then((result) => {
        if (!cancelled) setAccess(result);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const sensitiveLocked = Boolean(access?.locked);

  const isProfileComplete = hasRequiredProfileFields(profile);

  const handleGenerateShortUrl = async () => {
    if (!isProfileComplete) {
      toast.error(REQUIRED_PROFILE_FIELDS_MESSAGE);
      return;
    }

    const emailToUse = profile?.userEmail || sessionUserEmail;
    if (!emailToUse?.trim()) {
      toast.error("Cannot generate URL: sign-in email is missing.");
      return;
    }
    try {
      setIsGeneratingUrl(true);
      const result = await generateAndUpdateShortUrl(emailToUse);
      if (result.success && result.shorturl) {
        toast.success("Short URL generated successfully!");
        setInitialShortUrl(result.shorturl);
      } else {
        toast.error(result.error || "Failed to generate short URL");
      }
    } catch (error) {
      toast.error("An error occurred while generating short URL");
    } finally {
      setIsGeneratingUrl(false);
    }
  };

  // Show sidebar if we have either profile data or session email (so "Generate Short URL" can run)
  const hasProfileOrEmail = profile || sessionUserEmail;
  if (!hasProfileOrEmail) return null;

  // Use either the passed shorturl (from preview/edit) or the one we know exists
  const activeShortUrl = profile?.shorturl || initialShortUrl;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4">
        <div className="text-sm font-semibold mb-2 text-gray-900 dark:text-white">Digital Card</div>
        <DigitalCard
          user={profile || ({ userEmail: sessionUserEmail, name: sessionUserEmail ?? "" } as ProfileData)}
          sensitiveLocked={sensitiveLocked}
        />
      </div>
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4">
        <div className="text-sm font-semibold mb-2 text-gray-900 dark:text-white">Shareable Profile</div>
        <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
          {activeShortUrl
            ? "Your profile is live! Share this link with others."
            : "Create a shareable short URL for your digital profile."
          }
        </p>
        {!activeShortUrl ? (
          <div className="group relative">
            <Button
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white"
              onClick={handleGenerateShortUrl}
              disabled={isGeneratingUrl || !isProfileComplete}
              aria-describedby={!isProfileComplete ? "short-url-required-fields" : undefined}
            >
              <Link className="h-4 w-4 mr-2" />
              {isGeneratingUrl ? 'Generating...' : 'Generate Short URL'}
            </Button>
            {!isProfileComplete && (
              <div
                id="short-url-required-fields"
                role="tooltip"
                className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-64 -translate-x-1/2 rounded-md border border-gray-200 bg-white px-3 py-2 text-center text-xs text-gray-900 shadow-lg group-hover:block group-focus-within:block dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              >
                {REQUIRED_PROFILE_FIELDS_MESSAGE}
              </div>
            )}
          </div>
        ) : (
          <div title={!isProfileComplete ? REQUIRED_PROFILE_FIELDS_MESSAGE : undefined}>
            <Button
              className="w-full bg-gradient-to-r from-green-600 to-cyan-500 text-white"
              onClick={() => window.open(`/publicprofile/${activeShortUrl}`, '_blank')}
              disabled={!isProfileComplete}
            >
              <Link className="h-4 w-4 mr-2" />
              Share Profile
            </Button>
          </div>
        )}
      </div>
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 space-y-3">
        <div>
          <div className="text-sm font-semibold text-gray-900 dark:text-white">
            Resume &amp; accomplishments
          </div>
          <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
            All extra profile sections not on your digital card (about, skills, past work, projects,
            education, certificates, capabilities, references, honors, volunteer, publications)
            appear on your personal Resume &amp; Accomplishments page.
          </p>
        </div>

        {access?.resumePhase === "trial" && (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-2.5 text-[11px] leading-relaxed text-amber-950 dark:border-amber-800/80 dark:bg-amber-950/35 dark:text-amber-100">
            <p className="font-semibold">
              14-day trial ({access.daysLeft}d left) · Drag-and-drop layout unlocks with paid
              membership.
            </p>
            <p className="mt-1">
              Upgrade within 30 days after your trial expires or your Resume &amp; Accomplishments
              data will be removed and the page disabled.
            </p>
          </div>
        )}

        {access?.resumePhase === "grace" && (
          <div className="rounded-md border border-red-200 bg-red-50 p-2.5 text-[11px] leading-relaxed text-red-950 dark:border-red-900 dark:bg-red-950/35 dark:text-red-100">
            <p className="font-semibold">
              {access.resumeGraceDaysLeft} days left before Resume data is permanently removed.
            </p>
            <NextLink
              href="/profile?section=pricing"
              className="mt-1 inline-block font-semibold underline"
            >
              Upgrade to paid membership →
            </NextLink>
          </div>
        )}

        {access?.resumePhase === "purged" ? (
          <div className="rounded-md border border-red-200 bg-red-50 p-2.5 text-[11px] leading-relaxed text-red-950 dark:border-red-900 dark:bg-red-950/35 dark:text-red-100">
            <p className="font-semibold">Page unavailable on free plan.</p>
            <p className="mt-1">
              The 30-day post-trial grace window ended and Resume data was removed. Upgrade to
              restore this feature.
            </p>
            <NextLink
              href="/profile?section=pricing"
              className="mt-1.5 inline-block font-semibold underline"
            >
              Upgrade now →
            </NextLink>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
            {activeShortUrl && (
              <NextLink
                href={`/accomplishments/${activeShortUrl}`}
                className="text-blue-700 hover:underline dark:text-sky-300"
              >
                View page
              </NextLink>
            )}
            <NextLink
              href="/accomplishments"
              className="text-blue-700 hover:underline dark:text-sky-300"
            >
              Edit highlights
            </NextLink>
            {activeShortUrl && (
              <NextLink
                href={`/accomplishments/${activeShortUrl}?customize=1`}
                className="inline-flex items-center gap-1 text-blue-700 hover:underline dark:text-sky-300"
              >
                {access?.isPaid ? (
                  <>
                    <LayoutGrid className="h-3.5 w-3.5" />
                    Customize layout
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3 text-amber-500" />
                    Customize layout
                    <Crown className="h-3 w-3 text-amber-500" />
                  </>
                )}
              </NextLink>
            )}
          </div>
        )}
      </div>
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
            <BarChart3 className="h-4 w-4 text-smart-teal" />
            Profile Analytics
          </div>
          {!access?.isPaid && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
              <Crown className="h-3 w-3 text-amber-500" />
              Paid
            </span>
          )}
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          See profile &amp; resume visits, Apple/Google Wallet adds, mutual exchanges with event
          matches, and visitor companies &amp; industries.
        </p>
        <NextLink
          href="/analytics"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline dark:text-sky-300"
        >
          {access?.isPaid ? "Open Analytics →" : "View Analytics (Paid) →"}
        </NextLink>
      </div>
      <MarketingAssets profile={profile || ({ userEmail: sessionUserEmail, name: sessionUserEmail ?? "" } as ProfileData)} />
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4">
        <div className="text-sm font-semibold mb-2 text-gray-900 dark:text-white">QR Code</div>
        <QRCodeGenerator user={profile || ({ userEmail: sessionUserEmail, name: sessionUserEmail ?? "" } as ProfileData)} />
      </div>
    </div>
  );
}


