import { getProfileByShortUrl } from "@/app/_actions/profile"
import { notFound } from "next/navigation"
import { DigitalProfile } from "@/components/digitalprofile/digitalprofile"
import { ensureLockedWalletPush, getDigitalAccess } from "@/lib/digital-access"
import { redactProfile } from "@/lib/profile-redaction"
import TrialLockedNotice from "@/components/trial/TrialLockedNotice"

export default async function PublicProfilePage({
  params,
}: {
  params: { shorturl: string }
}) {
  const profile = await getProfileByShortUrl(params.shorturl)

  if (!profile) {
    notFound()
  }

  const access = await getDigitalAccess(profile.userEmail)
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