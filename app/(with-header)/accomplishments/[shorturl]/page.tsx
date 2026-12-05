import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { getProfileByShortUrl } from "@/app/_actions/profile";
import { authOptions } from "@/lib/auth";
import { normalizeAccomplishments } from "@/lib/accomplishments";
import AccomplishmentsView from "@/components/accomplishments/accomplishments-view";
import ProfessionalPublic from "@/components/accomplishments/professional-public";
import { normalizeProfessional } from "@/lib/professional-profile";

type PageProps = {
  params: { shorturl: string };
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const profile = await getProfileByShortUrl(params.shorturl);
  const name = profile?.name || [profile?.firstName, profile?.lastName].filter(Boolean).join(" ");
  return {
    title: name ? `${name} · Resume & accomplishments` : "Resume & accomplishments | SmartWave",
    description: "Resume, experience, education, and accomplishments.",
  };
}

export default async function AccomplishmentsPage({ params }: PageProps) {
  const profile = await getProfileByShortUrl(params.shorturl);
  if (!profile) notFound();

  const session = await getServerSession(authOptions);
  const isOwner = session?.user?.email?.toLowerCase() === profile.userEmail;
  const name = profile.name || [profile.firstName, profile.lastName].filter(Boolean).join(" ");

  return (
    <>
    <AccomplishmentsView
      isOwner={isOwner}
      accomplishments={normalizeAccomplishments(profile.accomplishments)}
      profile={{
        name,
        title: profile.title || "",
        company: profile.company || "",
        photo: profile.photo || "",
        shorturl: profile.shorturl || params.shorturl,
      }}
    />
    <ProfessionalPublic professional={normalizeProfessional(profile.professional)} />
    </>
  );
}
