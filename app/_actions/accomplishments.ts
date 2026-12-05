"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { generateAndUpdateShortUrl, getProfile } from "@/app/_actions/profile";
import { normalizeAccomplishments, type AccomplishmentsData } from "@/lib/accomplishments";
import { getDigitalAccess } from "@/lib/digital-access";
import { normalizeResumeLayout, type ResumeLayoutConfig } from "@/lib/resume-layout";

export async function saveAccomplishments(input: AccomplishmentsData) {
  try {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email?.toLowerCase().trim();
    if (!email) {
      return { success: false as const, error: "Sign in to save your accomplishments." };
    }

    const access = await getDigitalAccess(email);
    if (access.resumePhase === "purged") {
      return {
        success: false as const,
        error:
          "Your Resume & Accomplishments page is no longer available on the free plan. Upgrade to a paid membership to restore this feature.",
      };
    }

    const accomplishments = normalizeAccomplishments(input);
    let profile = await getProfile(email);
    if (!profile?.shorturl) {
      const created = await generateAndUpdateShortUrl(email);
      if (!created.success || !created.shorturl) {
        return { success: false as const, error: created.error || "Could not create your page." };
      }
      profile = await getProfile(email);
    }
    if (!profile?.shorturl) {
      return { success: false as const, error: "Could not create your page." };
    }

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "smartwave");
    await db.collection("profiles").updateOne(
      { userEmail: email },
      { $set: { accomplishments, updatedAt: new Date() } }
    );

    revalidatePath(`/accomplishments/${profile.shorturl}`);
    revalidatePath(`/publicprofile/${profile.shorturl}`);

    try {
      const updated = await getProfile(email);
      if (updated) {
        const { updateGoogleWalletObject } = await import("@/lib/wallet/google");
        await updateGoogleWalletObject(updated).catch(() => {});
        const { sendApplePushNotification } = await import("@/lib/wallet/push");
        sendApplePushNotification(email).catch(() => {});
      }
    } catch (walletError) {
      console.error("[Accomplishments] Wallet update failed:", walletError);
    }

    return { success: true as const, shorturl: profile.shorturl };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to save accomplishments",
    };
  }
}

export async function saveResumeLayout(input: ResumeLayoutConfig) {
  try {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email?.toLowerCase().trim();
    if (!email) {
      return { success: false as const, error: "Sign in to customize your layout." };
    }

    const access = await getDigitalAccess(email);
    if (!access.isPaid) {
      return {
        success: false as const,
        error:
          "Custom drag-and-drop layout redesign is only available for paid members (not during the 14-day trial).",
      };
    }

    let profile = await getProfile(email);
    if (!profile?.shorturl) {
      const created = await generateAndUpdateShortUrl(email);
      if (!created.success || !created.shorturl) {
        return { success: false as const, error: created.error || "Could not locate your profile." };
      }
      profile = await getProfile(email);
    }
    if (!profile?.shorturl) {
      return { success: false as const, error: "Could not locate your profile." };
    }

    const resumeLayout = normalizeResumeLayout(input);
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "smartwave");
    await db.collection("profiles").updateOne(
      { userEmail: email },
      { $set: { resumeLayout, updatedAt: new Date() } }
    );

    revalidatePath(`/accomplishments/${profile.shorturl}`);
    revalidatePath("/accomplishments");

    return { success: true as const, layout: resumeLayout };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to save custom layout",
    };
  }
}
