import { headers } from "next/headers"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { getProfileByShortUrl } from "@/app/_actions/profile"
import { notFound } from "next/navigation"
import { DigitalProfile } from "@/components/digitalprofile/digitalprofile"
import { ensureLockedWalletPush, getDigitalAccess } from "@/lib/digital-access"
import { redactProfile } from "@/lib/profile-redaction"
import TrialLockedNotice from "@/components/trial/TrialLockedNotice"
import { recordAnalyticsEvent } from "@/lib/analytics"

export const dynamic = "force-dynamic"

export default async function PublicProfilePage({
  params,
}: {
  params: { shorturl: string }
}) {
  const profile = await getProfileByShortUrl(params.shorturl)

  if (!profile) {
    notFound()
  }

  const [access, session] = await Promise.all([
    getDigitalAccess(profile.userEmail),
    getServerSession(authOptions),
  ])

  const reqHeaders = headers()
  void recordAnalyticsEvent({
    ownerEmail: profile.userEmail,
    ownerShortUrl: profile.shorturl || params.shorturl,
    eventType: "profile_visit",
    visitorEmail: session?.user?.email,
    visitorId: (session?.user as { id?: string } | undefined)?.id,
    ip: reqHeaders.get("x-forwarded-for") || reqHeaders.get("x-real-ip"),
    userAgent: reqHeaders.get("user-agent"),
    country: reqHeaders.get("x-vercel-ip-country"),
  })

  if (access.locked) {
    void ensureLockedWalletPush(profile.userEmail)
  }
  const source = access.locked ? redactProfile(profile) : profile

  // Add the missing required properties
  const enrichedProfile = {
    ...source,
    dates: {
      birthday: source.birthday || undefined,
      workAnniversary: undefined,
      weddingAnniversary: undefined
    },
    locations: {
      work: {
        lat: 0,  // Default to 0 instead of undefined
        lng: 0,  // Default to 0 instead of undefined
        label: `${source.workStreet || ''}, ${source.workCity || ''}`
      },
      home: undefined
    }
} // Remove type assertion since ProfileData interface is not defined

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        {access.locked && <TrialLockedNotice />}
        <DigitalProfile 
          profileData={enrichedProfile}
          sensitiveLocked={access.locked}
        />
      </div>
    </div>
  )
}