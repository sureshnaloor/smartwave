import { connectToDatabase } from "@/lib/mongodb";
import { itemsGrantDigitalAccess } from "@/lib/profile-redaction";

export const DIGITAL_TRIAL_DAYS = 14;

const PAID_ORDER_STATUSES = new Set([
  "payment_made",
  "payment_completed",
  "completed",
  "processing",
  "shipped",
  "delivered",
]);

export type DigitalAccessStatus = "trial" | "active" | "locked";

export type DigitalAccessState = {
  locked: boolean;
  status: DigitalAccessStatus;
  trialEndsAt: string | null;
  daysLeft: number;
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

function trialState(startedAt: Date): DigitalAccessState {
  const trialEndsAt = new Date(startedAt.getTime() + DIGITAL_TRIAL_DAYS * 24 * 60 * 60 * 1000);
  const remainingMs = trialEndsAt.getTime() - Date.now();
  if (remainingMs <= 0) {
    return { locked: true, status: "locked", trialEndsAt: trialEndsAt.toISOString(), daysLeft: 0 };
  }
  return {
    locked: false,
    status: "trial",
    trialEndsAt: trialEndsAt.toISOString(),
    daysLeft: Math.ceil(remainingMs / (24 * 60 * 60 * 1000)),
  };
}

const ACTIVE: DigitalAccessState = {
  locked: false,
  status: "active",
  trialEndsAt: null,
  daysLeft: 0,
};

function orderIsPaid(order: Record<string, unknown>): boolean {
  return PAID_ORDER_STATUSES.has(String(order?.status || ""));
}

/**
 * Free digital access lasts 14 days from registration.
 * A paid card or digital plan, or a company-managed profile, keeps details visible.
 */
export async function getDigitalAccess(email: string | null | undefined): Promise<DigitalAccessState> {
  if (!email?.trim()) {
    return { locked: true, status: "locked", trialEndsAt: null, daysLeft: 0 };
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

    if (profile?.createdByAdminId) return ACTIVE;
    if (profile?.isPremium === true) return ACTIVE;
    if (prefs?.digitalAccess === "perpetual") return ACTIVE;

    const orders = (prefs?.orders || []) as Array<Record<string, unknown>>;
    if (orders.some((order) => orderIsPaid(order) && itemsGrantDigitalAccess(order.items as Array<Record<string, unknown>>))) {
      return ACTIVE;
    }

    const payments = (prefs?.razorpayPayments || []) as Array<Record<string, unknown>>;
    const paidPayment = payments.some((payment) => {
      const completed = payment.paymentStatus === "completed" || payment.status === "payment_completed";
      return completed && itemsGrantDigitalAccess(payment.items as Array<Record<string, unknown>>);
    });
    if (paidPayment) return ACTIVE;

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
      return trialState(now);
    }

    return trialState(startedAt);
  } catch (error) {
    console.error("[digital-access] Failed to resolve access:", error);
    return { locked: true, status: "locked", trialEndsAt: null, daysLeft: 0 };
  }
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
