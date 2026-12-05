import { connectToDatabase } from "@/lib/mongodb";
import { itemsGrantDigitalAccess } from "@/lib/profile-redaction";

export const DIGITAL_TRIAL_DAYS = 14;
export const RESUME_GRACE_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

const PAID_ORDER_STATUSES = new Set([
  "payment_made",
  "payment_completed",
  "completed",
  "processing",
  "shipped",
  "delivered",
]);

export type DigitalAccessStatus = "trial" | "active" | "locked";
export type ResumeRetentionPhase = "paid" | "trial" | "grace" | "purged";

export type DigitalAccessState = {
  locked: boolean;
  status: DigitalAccessStatus;
  trialEndsAt: string | null;
  daysLeft: number;
  isPaid: boolean;
  resumePhase: ResumeRetentionPhase;
  resumeGraceEndsAt: string | null;
  resumeGraceDaysLeft: number;
  resumePurgedAt: string | null;
};

function toDate(value: unknown): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
}

function emailVariants(email: string): string[] {
  const trimmed = email.trim();
  const normalized = trimmed.toLowerCase();
  return trimmed === normalized ? [normalized] : [normalized, trimmed];
}

function trialState(startedAt: Date, purgedAt?: Date | null): DigitalAccessState {
  const trialEndsAt = new Date(startedAt.getTime() + DIGITAL_TRIAL_DAYS * DAY_MS);
  const graceEndsAt = new Date(trialEndsAt.getTime() + RESUME_GRACE_DAYS * DAY_MS);
  const now = Date.now();
  const remainingTrialMs = trialEndsAt.getTime() - now;

  if (remainingTrialMs > 0) {
    return {
      locked: false,
      status: "trial",
      trialEndsAt: trialEndsAt.toISOString(),
      daysLeft: Math.ceil(remainingTrialMs / DAY_MS),
      isPaid: false,
      resumePhase: "trial",
      resumeGraceEndsAt: graceEndsAt.toISOString(),
      resumeGraceDaysLeft: RESUME_GRACE_DAYS,
      resumePurgedAt: null,
    };
  }

  const remainingGraceMs = graceEndsAt.getTime() - now;
  if (remainingGraceMs > 0) {
    return {
      locked: true,
      status: "locked",
      trialEndsAt: trialEndsAt.toISOString(),
      daysLeft: 0,
      isPaid: false,
      resumePhase: "grace",
      resumeGraceEndsAt: graceEndsAt.toISOString(),
      resumeGraceDaysLeft: Math.ceil(remainingGraceMs / DAY_MS),
      resumePurgedAt: null,
    };
  }

  return {
    locked: true,
    status: "locked",
    trialEndsAt: trialEndsAt.toISOString(),
    daysLeft: 0,
    isPaid: false,
    resumePhase: "purged",
    resumeGraceEndsAt: graceEndsAt.toISOString(),
    resumeGraceDaysLeft: 0,
    resumePurgedAt: (purgedAt ?? new Date(now)).toISOString(),
  };
}

const ACTIVE: DigitalAccessState = {
  locked: false,
  status: "active",
  trialEndsAt: null,
  daysLeft: 0,
  isPaid: true,
  resumePhase: "paid",
  resumeGraceEndsAt: null,
  resumeGraceDaysLeft: 0,
  resumePurgedAt: null,
};

const LOCKED_FALLBACK: DigitalAccessState = {
  locked: true,
  status: "locked",
  trialEndsAt: null,
  daysLeft: 0,
  isPaid: false,
  resumePhase: "grace",
  resumeGraceEndsAt: null,
  resumeGraceDaysLeft: 0,
  resumePurgedAt: null,
};

function orderIsPaid(order: Record<string, unknown>): boolean {
  return PAID_ORDER_STATUSES.has(String(order?.status || ""));
}

function hasPaidRecords(
  profile: Record<string, unknown> | null,
  prefs: Record<string, unknown> | null
): boolean {
  if (profile?.createdByAdminId) return true;
  if (profile?.isPremium === true) return true;
  if (prefs?.digitalAccess === "perpetual") return true;

  const orders = (prefs?.orders || []) as Array<Record<string, unknown>>;
  if (
    orders.some(
      (order) =>
        orderIsPaid(order) &&
        itemsGrantDigitalAccess(order.items as Array<Record<string, unknown>>)
    )
  ) {
    return true;
  }

  const payments = (prefs?.razorpayPayments || []) as Array<Record<string, unknown>>;
  const paidPayment = payments.some((payment) => {
    const completed =
      payment.paymentStatus === "completed" || payment.status === "payment_completed";
    return completed && itemsGrantDigitalAccess(payment.items as Array<Record<string, unknown>>);
  });
  return paidPayment;
}

/**
 * Free digital access lasts 14 days from registration.
 * Resume & accomplishments data is retained for a 30-day grace period after trial expiry
 * before being permanently removed for unpaid users.
 * A paid card or digital plan, or a company-managed profile, keeps details visible permanently.
 */
export async function getDigitalAccess(email: string | null | undefined): Promise<DigitalAccessState> {
  if (!email?.trim()) {
    return LOCKED_FALLBACK;
  }

  try {
    const { db } = await connectToDatabase();
    const variants = emailVariants(email);
    const normalized = variants[0];

    const [user, profile, prefs] = await Promise.all([
      db.collection("users").findOne({ email: { $in: variants } }),
      db.collection("profiles").findOne({ userEmail: { $in: variants } }),
      db.collection("userpreferences").findOne({ email: { $in: variants } }),
    ]);

    if (hasPaidRecords(profile, prefs)) {
      return ACTIVE;
    }

    const startedAt = toDate(user?.createdAt) || toDate(profile?.createdAt);
    if (!startedAt) {
      const now = new Date();
      if (user?._id) {
        await db.collection("users").updateOne({ _id: user._id }, { $set: { createdAt: now } });
      } else if (normalized) {
        await db.collection("users").updateOne(
          { email: normalized },
          { $setOnInsert: { email: normalized, createdAt: now, updatedAt: now } },
          { upsert: true }
        );
      }
      return trialState(now, null);
    }

    const state = trialState(startedAt, toDate(profile?.resumeDataPurgedAt));

    // Lazy automatic purge once the 30-day post-trial grace window has expired
    if (
      state.resumePhase === "purged" &&
      profile?._id &&
      (profile.accomplishments || profile.professional || profile.resumeLayout || !profile.resumeDataPurgedAt)
    ) {
      const now = new Date();
      await db.collection("profiles").updateOne(
        { _id: profile._id },
        {
          $unset: {
            accomplishments: "",
            professional: "",
            resumeLayout: "",
          },
          $set: {
            resumeDataPurgedAt: now,
            updatedAt: now,
          },
        }
      );
      return {
        ...state,
        resumePurgedAt: now.toISOString(),
      };
    }

    return state;
  } catch (error) {
    console.error("[digital-access] Failed to resolve access:", error);
    return LOCKED_FALLBACK;
  }
}

/**
 * Batch cleanup for scheduled cron jobs: finds unpaid profiles past the 14-day trial
 * plus 30-day grace window and removes their resume & accomplishments data.
 */
export async function purgeAllExpiredResumes(): Promise<{ checked: number; purged: number }> {
  const { db } = await connectToDatabase();
  const candidates = await db
    .collection("profiles")
    .find(
      {
        isPremium: { $ne: true },
        createdByAdminId: { $exists: false },
        $or: [
          { accomplishments: { $exists: true } },
          { professional: { $exists: true } },
          { resumeLayout: { $exists: true } },
        ],
      },
      { projection: { userEmail: 1 } }
    )
    .toArray();

  let purged = 0;
  for (const doc of candidates) {
    const email = typeof doc.userEmail === "string" ? doc.userEmail : "";
    if (!email) continue;
    const access = await getDigitalAccess(email);
    if (access.resumePhase === "purged") {
      purged += 1;
    }
  }

  return { checked: candidates.length, purged };
}

/** Push already-saved wallet passes once so locked cards drop contact details. */
export async function ensureLockedWalletPush(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return;

  try {
    const { db } = await connectToDatabase();
    const variants = emailVariants(email);
    const prefs = await db.collection("userpreferences").findOne({ email: { $in: variants } });
    if (prefs?.walletLockedPushAt) return;

    if (prefs?._id) {
      await db.collection("userpreferences").updateOne(
        { _id: prefs._id },
        { $set: { walletLockedPushAt: new Date(), updatedAt: new Date() } }
      );
    } else {
      await db.collection("userpreferences").insertOne({
        email: normalized,
        walletLockedPushAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    const { getProfile } = await import("@/app/_actions/profile");
    const profile = await getProfile(normalized);
    if (!profile) return;

    const { updateGoogleWalletObject } = await import("@/lib/wallet/google");
    const { sendApplePushNotification } = await import("@/lib/wallet/push");
    await updateGoogleWalletObject(profile).catch(() => {});
    await sendApplePushNotification(normalized).catch(() => {});
  } catch (error) {
    console.error("[digital-access] Wallet lock push failed:", error);
  }
}

export type ManualAccessGrant = {
  reference: string;
  plan: string;
  amount: string;
  currency: string;
  note: string;
  paidOn: string;
};

function clip(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function sanitizeManualGrant(input: Partial<ManualAccessGrant>): ManualAccessGrant {
  const amountRaw = clip(input.amount, 20).replace(/[^0-9.]/g, "");
  const currency = clip(input.currency, 3).toUpperCase();
  return {
    reference: clip(input.reference, 80),
    plan: clip(input.plan, 80),
    amount: amountRaw,
    currency: /^[A-Z]{3}$/.test(currency) ? currency : "",
    note: clip(input.note, 500),
    paidOn: /^\d{4}-\d{2}-\d{2}$/.test(clip(input.paidOn, 10)) ? clip(input.paidOn, 10) : "",
  };
}

export async function lookupManualAccess(email: string) {
  const normalized = email.trim().toLowerCase();
  const access = await getDigitalAccess(normalized);
  const { db } = await connectToDatabase();
  const variants = emailVariants(normalized);
  const [user, profile, prefs] = await Promise.all([
    db.collection("users").findOne({ email: { $in: variants } }, { projection: { email: 1, name: 1 } }),
    db.collection("profiles").findOne({ userEmail: { $in: variants } }, { projection: { name: 1, firstName: 1, lastName: 1, title: 1, company: 1, shorturl: 1 } }),
    db.collection("userpreferences").findOne({ email: { $in: variants } }, { projection: { digitalAccess: 1, digitalAccessGrant: 1 } }),
  ]);
  const name = profile?.name || [profile?.firstName, profile?.lastName].filter(Boolean).join(" ") || user?.name || "";
  return {
    email: normalized,
    name,
    title: profile?.title || "",
    company: profile?.company || "",
    shorturl: profile?.shorturl || "",
    accountFound: Boolean(user),
    profileFound: Boolean(profile),
    access,
    grant: prefs?.digitalAccessGrant || null,
  };
}

/** Admin approval: keep the full digital profile and wallet visible. */
export async function grantManualDigitalAccess(email: string, enabledBy: string, details: ManualAccessGrant) {
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return { success: false as const, error: "Enter a valid email address." };
  }

  const { db } = await connectToDatabase();
  const variants = emailVariants(normalized);
  const now = new Date();
  const grant = {
    ...sanitizeManualGrant(details),
    enabledAt: now,
    enabledBy,
  };

  const prefs = await db.collection("userpreferences").findOne({ email: { $in: variants } });
  if (prefs?._id) {
    await db.collection("userpreferences").updateOne(
      { _id: prefs._id },
      {
        $set: {
          digitalAccess: "perpetual",
          digitalAccessGrantedAt: now,
          digitalAccessGrant: grant,
          updatedAt: now,
        },
        $unset: { walletLockedPushAt: "" },
      }
    );
  } else {
    await db.collection("userpreferences").insertOne({
      email: normalized,
      digitalAccess: "perpetual",
      digitalAccessGrantedAt: now,
      digitalAccessGrant: grant,
      createdAt: now,
      updatedAt: now,
    });
  }

  const profileResult = await db.collection("profiles").updateOne(
    { userEmail: { $in: variants } },
    { $set: { isPremium: true, updatedAt: now }, $unset: { resumeDataPurgedAt: "" } }
  );

  try {
    const { getProfile } = await import("@/app/_actions/profile");
    const profile = await getProfile(normalized);
    if (profile?.shorturl) {
      const { revalidatePath } = await import("next/cache");
      revalidatePath(`/publicprofile/${profile.shorturl}`);
      revalidatePath(`/accomplishments/${profile.shorturl}`);
    }
    if (profile) {
      const { updateGoogleWalletObject } = await import("@/lib/wallet/google");
      const { sendApplePushNotification } = await import("@/lib/wallet/push");
      await updateGoogleWalletObject(profile).catch(() => {});
      await sendApplePushNotification(normalized).catch(() => {});
    }
  } catch (error) {
    console.error("[digital-access] Wallet restore after approval failed:", error);
  }

  const summary = await lookupManualAccess(normalized);
  return {
    success: true as const,
    profileFound: profileResult.matchedCount > 0,
    ...summary,
  };
}

export async function listManualDigitalGrants() {
  const { db } = await connectToDatabase();
  const rows = await db.collection("userpreferences")
    .find({ digitalAccessGrant: { $exists: true } })
    .project({ email: 1, digitalAccessGrant: 1 })
    .sort({ "digitalAccessGrant.enabledAt": -1 })
    .limit(40)
    .toArray();

  return rows.map((row) => ({
    email: String(row.email || ""),
    grant: row.digitalAccessGrant,
  }));
}
