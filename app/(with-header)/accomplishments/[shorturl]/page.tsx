import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { getProfileByShortUrl } from "@/app/_actions/profile";
import { authOptions } from "@/lib/auth";
import { normalizeAccomplishments } from "@/lib/accomplishments";
import { normalizeProfessional } from "@/lib/professional-profile";
import { getDigitalAccess } from "@/lib/digital-access";
import { normalizeResumeLayout } from "@/lib/resume-layout";
import { recordAnalyticsEvent } from "@/lib/analytics";
import ResumePageClient from "@/components/accomplishments/resume-page-client";

export const dynamic = "force-dynamic";

type PageProps = {
  params: { shorturl: string };
  searchParams?: { customize?: string };
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const profile = await getProfileByShortUrl(params.shorturl);
  const name = profile?.name || [profile?.firstName, profile?.lastName].filter(Boolean).join(" ");
  return {
    title: name ? `${name} · Resume & accomplishments` : "Resume & accomplishments | SmartWave",
    description: "Resume, experience, education, and accomplishments.",
  };
}

export default async function AccomplishmentsPage({ params, searchParams }: PageProps) {
  const profile = await getProfileByShortUrl(params.shorturl);
  if (!profile) notFound();

  const [session, access] = await Promise.all([
    getServerSession(authOptions),
    getDigitalAccess(profile.userEmail),
  ]);

  const isOwner =
    Boolean(session?.user?.email) &&
    session?.user?.email?.toLowerCase() === profile.userEmail?.toLowerCase();
  const name = profile.name || [profile.firstName, profile.lastName].filter(Boolean).join(" ");

  if (!isOwner && access.resumePhase !== "purged") {
    const reqHeaders = headers();
    void recordAnalyticsEvent({
      ownerEmail: profile.userEmail,
      ownerShortUrl: profile.shorturl || params.shorturl,
      eventType: "resume_visit",
      visitorEmail: session?.user?.email,
      visitorId: (session?.user as { id?: string } | undefined)?.id,
      ip: reqHeaders.get("x-forwarded-for") || reqHeaders.get("x-real-ip"),
      userAgent: reqHeaders.get("user-agent"),
      country: reqHeaders.get("x-vercel-ip-country"),
    });
  }

  return (
    <ResumePageClient
      isOwner={isOwner}
      initialCustomize={searchParams?.customize === "1"}
      access={access}
      accomplishments={normalizeAccomplishments(
        access.resumePhase === "purged" ? undefined : profile.accomplishments
      )}
      professional={normalizeProfessional(
        access.resumePhase === "purged" ? undefined : profile.professional
      )}
      initialLayout={normalizeResumeLayout(profile.resumeLayout)}
      profile={{
        name,
        title: profile.title || "",
        company: profile.company || "",
        photo: profile.photo || "",
        companyLogo: profile.companyLogo || "",
        shorturl: profile.shorturl || params.shorturl,
        birthday: profile.birthday || "",
        website: profile.website || "",
        youtube: profile.youtube || "",
      }}
    />
  );
}
