import crypto from "crypto";
import { Db, ObjectId } from "mongodb";
import { connectToDatabase } from "@/lib/mongodb";
import { getAdminUsersCollection } from "@/lib/admin/db";

export const ANALYTICS_EVENTS_COLLECTION = "analytics_events";
export const MUTUAL_EXCHANGES_COLLECTION = "mutual_wallet_exchanges";

export type AnalyticsEventType =
  | "profile_visit"
  | "resume_visit"
  | "wallet_add"
  | "vcard_download";

export type WalletPlatform = "apple" | "google";
export type AnalyticsGranularity = "daily" | "weekly" | "monthly";
export type AnalyticsRange = "7d" | "30d" | "90d" | "12m" | "all";

export interface AnalyticsEventDoc {
  _id?: ObjectId;
  ownerEmail: string;
  ownerShortUrl: string;
  eventType: AnalyticsEventType;
  walletPlatform?: WalletPlatform | null;
  visitorEmail?: string | null;
  visitorId?: string | null;
  visitorName?: string | null;
  visitorTitle?: string | null;
  visitorCompany?: string | null;
  visitorIndustry?: string | null;
  visitorPhoto?: string | null;
  visitorShortUrl?: string | null;
  visitorKey: string;
  country?: string | null;
  userAgent?: string | null;
  passId?: string | null;
  createdAt: Date;
}

export interface MutualWalletExchangeDoc {
  _id?: ObjectId;
  pairKey: string;
  users: [string, string];
  userAAddedBAt: Date;
  userBAddedAAt: Date;
  userAWalletPlatform?: WalletPlatform | null;
  userBWalletPlatform?: WalletPlatform | null;
  exchangedAt: Date;
  eventId?: ObjectId | null;
  eventName?: string | null;
  eventLocation?: string | null;
  eventDateStart?: Date | null;
  eventDateEnd?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecordAnalyticsEventInput {
  ownerEmail: string;
  ownerShortUrl?: string;
  eventType: AnalyticsEventType;
  walletPlatform?: WalletPlatform | null;
  visitorEmail?: string | null;
  visitorId?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  country?: string | null;
  passId?: string | null;
}

export interface TrendPoint {
  key: string;
  label: string;
  profileVisits: number;
  walletAdds: number;
  resumeVisits: number;
  vcardDownloads: number;
}

export interface CompanyBreakdownItem {
  company: string;
  visits: number;
  profileVisits: number;
  resumeVisits: number;
  walletAdds: number;
  uniqueVisitors: number;
}

export interface IndustryBreakdownItem {
  industry: string;
  visits: number;
  uniqueVisitors: number;
  sharePct: number;
}

export interface MutualConnectionItem {
  id: string;
  partnerEmail: string;
  partnerName: string;
  partnerTitle: string;
  partnerCompany: string;
  partnerIndustry: string;
  partnerPhoto: string;
  partnerShortUrl: string;
  exchangedAt: string;
  youAddedAt: string;
  theyAddedAt: string;
  yourWalletPlatform: WalletPlatform | null;
  theirWalletPlatform: WalletPlatform | null;
  event: {
    id: string;
    name: string;
    location: string;
    dateStart: string | null;
    dateEnd: string | null;
  } | null;
}

export interface RecentActivityItem {
  id: string;
  eventType: AnalyticsEventType;
  walletPlatform: WalletPlatform | null;
  visitorName: string;
  visitorTitle: string;
  visitorCompany: string;
  visitorIndustry: string;
  visitorPhoto: string;
  visitorShortUrl: string;
  isIdentified: boolean;
  country: string;
  createdAt: string;
}

export interface AnalyticsResponsePayload {
  locked: false;
  granularity: AnalyticsGranularity;
  range: AnalyticsRange;
  summary: {
    profileVisits: number;
    uniqueProfileVisitors: number;
    profileVisitsChangePct: number | null;
    walletAdds: number;
    appleWalletAdds: number;
    googleWalletAdds: number;
    uniqueWalletAdders: number;
    walletAddsChangePct: number | null;
    resumeVisits: number;
    uniqueResumeVisitors: number;
    resumeVisitsChangePct: number | null;
    vcardDownloads: number;
    mutualCount: number;
    mutualsAtEvents: number;
    allTime: {
      profileVisits: number;
      walletAdds: number;
      resumeVisits: number;
      vcardDownloads: number;
    };
  };
  trend: TrendPoint[];
  companies: CompanyBreakdownItem[];
  unidentifiedCompanyVisits: number;
  industries: IndustryBreakdownItem[];
  unspecifiedIndustryVisits: number;
  mutuals: MutualConnectionItem[];
  recentActivity: RecentActivityItem[];
}

let indexesEnsuredPromise: Promise<void> | null = null;

async function ensureAnalyticsIndexes(db: Db): Promise<void> {
  if (!indexesEnsuredPromise) {
    indexesEnsuredPromise = (async () => {
      try {
        const events = db.collection(ANALYTICS_EVENTS_COLLECTION);
        const mutuals = db.collection(MUTUAL_EXCHANGES_COLLECTION);
        await Promise.all([
          events.createIndex({ ownerEmail: 1, createdAt: -1 }),
          events.createIndex({ ownerEmail: 1, eventType: 1, createdAt: -1 }),
          events.createIndex({ ownerEmail: 1, visitorEmail: 1, eventType: 1, createdAt: -1 }),
          mutuals.createIndex({ pairKey: 1 }, { unique: true }),
          mutuals.createIndex({ users: 1, exchangedAt: -1 }),
        ]);
      } catch (err) {
        console.error("[analytics] Index creation warning:", err);
      }
    })();
  }
  await indexesEnsuredPromise;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hashAnonymousVisitor(ip?: string | null, userAgent?: string | null): string {
  const raw = `${(ip || "unknown").split(",")[0].trim()}|${(userAgent || "unknown").slice(0, 160)}`;
  const digest = crypto.createHash("sha256").update(raw).digest("hex").slice(0, 24);
  return `anon:${digest}`;
}

async function resolveVisitorMetadata(db: Db, visitorEmail: string) {
  const normalized = visitorEmail.trim().toLowerCase();
  const [profile, user] = await Promise.all([
    db.collection("profiles").findOne(
      { userEmail: normalized },
      {
        projection: {
          name: 1,
          firstName: 1,
          lastName: 1,
          title: 1,
          company: 1,
          photo: 1,
          shorturl: 1,
          professional: 1,
          createdByAdminId: 1,
        },
      }
    ),
    db.collection("users").findOne(
      { email: { $regex: new RegExp(`^${escapeRegex(normalized)}$`, "i") } },
      { projection: { _id: 1, name: 1, image: 1 } }
    ),
  ]);

  let company = typeof profile?.company === "string" ? profile.company.trim() : "";
  if (!company && profile?.createdByAdminId) {
    try {
      const adminColl = await getAdminUsersCollection();
      const admin = await adminColl.findOne(
        { _id: new ObjectId(profile.createdByAdminId.toString()) },
        { projection: { "company.name": 1 } }
      );
      if (admin?.company?.name) {
        company = String(admin.company.name).trim();
      }
    } catch {
      // Ignore fallback error
    }
  }

  const industry =
    typeof profile?.professional?.industry === "string"
      ? profile.professional.industry.trim()
      : "";

  const name =
    (typeof profile?.name === "string" && profile.name.trim()) ||
    [profile?.firstName, profile?.lastName].filter(Boolean).join(" ").trim() ||
    (typeof user?.name === "string" && user.name.trim()) ||
    normalized;

  return {
    visitorId: user?._id ? user._id.toString() : null,
    visitorName: name,
    visitorTitle: typeof profile?.title === "string" ? profile.title.trim() : "",
    visitorCompany: company,
    visitorIndustry: industry,
    visitorPhoto:
      (typeof profile?.photo === "string" && profile.photo) ||
      (typeof user?.image === "string" && user.image) ||
      "",
    visitorShortUrl: typeof profile?.shorturl === "string" ? profile.shorturl : "",
  };
}

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0));
}

function endOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 23, 59, 59, 999)
  );
}

/**
 * Checks whether both users held an approved event pass covering the exchange date.
 * Includes a ±12 hour buffer around event day bounds to handle local timezone offsets cleanly.
 */
async function findSharedEventOnDate(
  db: Db,
  emailA: string,
  emailB: string,
  exchangeDates: Date[]
): Promise<{
  eventId: ObjectId;
  eventName: string;
  eventLocation: string;
  eventDateStart: Date | null;
  eventDateEnd: Date | null;
} | null> {
  const regexA = new RegExp(`^${escapeRegex(emailA)}$`, "i");
  const regexB = new RegExp(`^${escapeRegex(emailB)}$`, "i");

  const [membershipsA, membershipsB] = await Promise.all([
    db
      .collection("user_pass_memberships")
      .find({ userEmail: { $regex: regexA }, status: "approved" }, { projection: { passId: 1 } })
      .toArray(),
    db
      .collection("user_pass_memberships")
      .find({ userEmail: { $regex: regexB }, status: "approved" }, { projection: { passId: 1 } })
      .toArray(),
  ]);

  if (!membershipsA.length || !membershipsB.length) return null;

  const setA = new Set(membershipsA.map((m) => m.passId?.toString()).filter(Boolean));
  const sharedPassObjectIds: ObjectId[] = [];
  for (const m of membershipsB) {
    const idStr = m.passId?.toString();
    if (idStr && setA.has(idStr) && ObjectId.isValid(idStr)) {
      sharedPassObjectIds.push(new ObjectId(idStr));
    }
  }

  if (!sharedPassObjectIds.length) return null;

  const passes = await db
    .collection("admin_passes")
    .find({ _id: { $in: sharedPassObjectIds }, status: { $ne: "draft" } })
    .toArray();

  if (!passes.length) return null;

  const TZ_BUFFER_MS = 12 * 60 * 60 * 1000;

  type Candidate = {
    pass: Record<string, any>;
    isEventType: boolean;
    spanMs: number;
  };
  const matches: Candidate[] = [];

  for (const pass of passes) {
    const rawStart = pass.dateStart ? new Date(pass.dateStart) : null;
    const rawEnd = pass.dateEnd ? new Date(pass.dateEnd) : rawStart;
    if (!rawStart || Number.isNaN(rawStart.getTime())) continue;

    const effectiveEnd = rawEnd && !Number.isNaN(rawEnd.getTime()) ? rawEnd : rawStart;
    const windowStart = startOfUtcDay(rawStart).getTime() - TZ_BUFFER_MS;
    const windowEnd = endOfUtcDay(effectiveEnd).getTime() + TZ_BUFFER_MS;

    const hitsDate = exchangeDates.some((d) => {
      const ts = d.getTime();
      return ts >= windowStart && ts <= windowEnd;
    });

    if (hitsDate) {
      matches.push({
        pass,
        isEventType: pass.type === "event",
        spanMs: Math.max(0, windowEnd - windowStart),
      });
    }
  }

  if (!matches.length) return null;

  // Prefer explicit type === "event", then narrowest date window
  matches.sort((a, b) => {
    if (a.isEventType !== b.isEventType) return a.isEventType ? -1 : 1;
    return a.spanMs - b.spanMs;
  });

  const best = matches[0].pass;
  const locationName =
    best.location?.name || best.location?.address || "";

  return {
    eventId: best._id as ObjectId,
    eventName: String(best.name || "Event"),
    eventLocation: String(locationName),
    eventDateStart: best.dateStart ? new Date(best.dateStart) : null,
    eventDateEnd: best.dateEnd ? new Date(best.dateEnd) : null,
  };
}

async function detectAndUpsertMutualExchange(
  db: Db,
  ownerEmail: string,
  visitorEmail: string,
  walletPlatform: WalletPlatform | null,
  now: Date
): Promise<void> {
  // Check if ownerEmail previously added visitorEmail to their wallet
  const reverseAdd = await db
    .collection<AnalyticsEventDoc>(ANALYTICS_EVENTS_COLLECTION)
    .findOne(
      {
        ownerEmail: visitorEmail,
        visitorEmail: ownerEmail,
        eventType: "wallet_add",
      },
      { sort: { createdAt: -1 } }
    );

  if (!reverseAdd) return;

  const [userA, userB] = [ownerEmail, visitorEmail].sort() as [string, string];
  const pairKey = `${userA}::${userB}`;

  // userAAddedBAt = when userA (visitor) added userB (owner)
  // userBAddedAAt = when userB (visitor) added userA (owner)
  const visitorIsA = visitorEmail === userA;
  const userAAddedBAt = visitorIsA ? now : reverseAdd.createdAt;
  const userBAddedAAt = visitorIsA ? reverseAdd.createdAt : now;
  const userAWalletPlatform = visitorIsA
    ? walletPlatform
    : (reverseAdd.walletPlatform ?? null);
  const userBWalletPlatform = visitorIsA
    ? (reverseAdd.walletPlatform ?? null)
    : walletPlatform;

  const exchangedAt = now;
  const withinSameSession =
    Math.abs(now.getTime() - new Date(reverseAdd.createdAt).getTime()) <= 48 * 60 * 60 * 1000;
  const candidateDates = withinSameSession
    ? [exchangedAt, new Date(reverseAdd.createdAt)]
    : [exchangedAt];
  const matchedEvent = await findSharedEventOnDate(db, userA, userB, candidateDates);

  const existing = await db
    .collection<MutualWalletExchangeDoc>(MUTUAL_EXCHANGES_COLLECTION)
    .findOne({ pairKey });

  const eventFields = matchedEvent
    ? {
        eventId: matchedEvent.eventId,
        eventName: matchedEvent.eventName,
        eventLocation: matchedEvent.eventLocation,
        eventDateStart: matchedEvent.eventDateStart,
        eventDateEnd: matchedEvent.eventDateEnd,
      }
    : existing?.eventId
      ? {
          eventId: existing.eventId,
          eventName: existing.eventName ?? null,
          eventLocation: existing.eventLocation ?? null,
          eventDateStart: existing.eventDateStart ?? null,
          eventDateEnd: existing.eventDateEnd ?? null,
        }
      : {
          eventId: null,
          eventName: null,
          eventLocation: null,
          eventDateStart: null,
          eventDateEnd: null,
        };

  await db.collection<MutualWalletExchangeDoc>(MUTUAL_EXCHANGES_COLLECTION).updateOne(
    { pairKey },
    {
      $set: {
        users: [userA, userB],
        userAAddedBAt,
        userBAddedAAt,
        userAWalletPlatform,
        userBWalletPlatform,
        exchangedAt,
        ...eventFields,
        updatedAt: now,
      },
      $setOnInsert: {
        createdAt: now,
      },
    },
    { upsert: true }
  );
}

/**
 * Records an analytics event for any user (free, trial, paid, or corporate).
 * Never throws so callers (pages/wallet downloads) remain resilient.
 */
export async function recordAnalyticsEvent(input: RecordAnalyticsEventInput): Promise<void> {
  try {
    const ownerEmail = input.ownerEmail?.trim().toLowerCase();
    if (!ownerEmail) return;

    const visitorEmail = input.visitorEmail?.trim().toLowerCase() || null;

    // Do not count owners visiting/adding their own card
    if (visitorEmail && visitorEmail === ownerEmail) {
      return;
    }

    const { db } = await connectToDatabase();
    await ensureAnalyticsIndexes(db);

    const visitorKey = visitorEmail
      ? `user:${visitorEmail}`
      : hashAnonymousVisitor(input.ip, input.userAgent);

    const now = new Date();

    // Light 30-second deduplication for page visits to avoid double-counting reloads/prefetches
    if (input.eventType === "profile_visit" || input.eventType === "resume_visit") {
      const recentDuplicate = await db
        .collection<AnalyticsEventDoc>(ANALYTICS_EVENTS_COLLECTION)
        .findOne(
          {
            ownerEmail,
            eventType: input.eventType,
            visitorKey,
            createdAt: { $gte: new Date(now.getTime() - 30 * 1000) },
          },
          { projection: { _id: 1 } }
        );
      if (recentDuplicate) return;
    }

    let enriched = {
      visitorId: input.visitorId || null,
      visitorName: null as string | null,
      visitorTitle: null as string | null,
      visitorCompany: null as string | null,
      visitorIndustry: null as string | null,
      visitorPhoto: null as string | null,
      visitorShortUrl: null as string | null,
    };

    if (visitorEmail) {
      const meta = await resolveVisitorMetadata(db, visitorEmail);
      enriched = {
        visitorId: meta.visitorId || input.visitorId || null,
        visitorName: meta.visitorName || null,
        visitorTitle: meta.visitorTitle || null,
        visitorCompany: meta.visitorCompany || null,
        visitorIndustry: meta.visitorIndustry || null,
        visitorPhoto: meta.visitorPhoto || null,
        visitorShortUrl: meta.visitorShortUrl || null,
      };
    }

    const doc: AnalyticsEventDoc = {
      ownerEmail,
      ownerShortUrl: input.ownerShortUrl || "",
      eventType: input.eventType,
      walletPlatform: input.walletPlatform ?? null,
      visitorEmail,
      visitorId: enriched.visitorId,
      visitorName: enriched.visitorName,
      visitorTitle: enriched.visitorTitle,
      visitorCompany: enriched.visitorCompany,
      visitorIndustry: enriched.visitorIndustry,
      visitorPhoto: enriched.visitorPhoto,
      visitorShortUrl: enriched.visitorShortUrl,
      visitorKey,
      country: input.country?.trim() || null,
      userAgent: input.userAgent?.slice(0, 240) || null,
      passId: input.passId || null,
      createdAt: now,
    };

    await db.collection<AnalyticsEventDoc>(ANALYTICS_EVENTS_COLLECTION).insertOne(doc);

    if (input.eventType === "wallet_add" && visitorEmail) {
      await detectAndUpsertMutualExchange(
        db,
        ownerEmail,
        visitorEmail,
        input.walletPlatform ?? null,
        now
      );
    }
  } catch (error) {
    console.error("[analytics] Failed to record event:", error);
  }
}

// --- Time-series bucket helpers ---

function rangeToStartDate(range: AnalyticsRange, now: Date): Date | null {
  const dayMs = 24 * 60 * 60 * 1000;
  switch (range) {
    case "7d":
      return startOfUtcDay(new Date(now.getTime() - 6 * dayMs));
    case "30d":
      return startOfUtcDay(new Date(now.getTime() - 29 * dayMs));
    case "90d":
      return startOfUtcDay(new Date(now.getTime() - 89 * dayMs));
    case "12m": {
      return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1, 0, 0, 0, 0));
    }
    case "all":
      return null;
  }
}

function getStartOfIsoWeekUtc(date: Date): Date {
  const d = startOfUtcDay(date);
  const day = d.getUTCDay(); // 0 = Sun, 1 = Mon...
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return d;
}

function bucketKeyForDate(date: Date, granularity: AnalyticsGranularity): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");

  if (granularity === "monthly") {
    return `${y}-${m}`;
  }
  if (granularity === "weekly") {
    const monday = getStartOfIsoWeekUtc(date);
    const wy = monday.getUTCFullYear();
    const wm = String(monday.getUTCMonth() + 1).padStart(2, "0");
    const wd = String(monday.getUTCDate()).padStart(2, "0");
    return `${wy}-${wm}-${wd}`;
  }
  return `${y}-${m}-${d}`;
}

function bucketLabelForKey(key: string, granularity: AnalyticsGranularity): string {
  const parts = key.split("-").map(Number);
  if (granularity === "monthly") {
    const date = new Date(Date.UTC(parts[0], (parts[1] || 1) - 1, 1));
    return date.toLocaleDateString("en-US", { month: "short", year: "2-digit", timeZone: "UTC" });
  }
  const date = new Date(Date.UTC(parts[0], (parts[1] || 1) - 1, parts[2] || 1));
  const short = date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return granularity === "weekly" ? `Wk ${short}` : short;
}

function buildContiguousBuckets(
  startDate: Date,
  endDate: Date,
  granularity: AnalyticsGranularity
): TrendPoint[] {
  const buckets: TrendPoint[] = [];
  const seen = new Set<string>();

  if (granularity === "monthly") {
    let cursor = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), 1));
    const endMonth = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), 1));
    let safety = 0;
    while (cursor <= endMonth && safety < 60) {
      const key = bucketKeyForDate(cursor, "monthly");
      if (!seen.has(key)) {
        seen.add(key);
        buckets.push({
          key,
          label: bucketLabelForKey(key, "monthly"),
          profileVisits: 0,
          walletAdds: 0,
          resumeVisits: 0,
          vcardDownloads: 0,
        });
      }
      cursor = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1));
      safety += 1;
    }
    return buckets;
  }

  if (granularity === "weekly") {
    let cursor = getStartOfIsoWeekUtc(startDate);
    const endWeek = getStartOfIsoWeekUtc(endDate);
    let safety = 0;
    while (cursor <= endWeek && safety < 104) {
      const key = bucketKeyForDate(cursor, "weekly");
      if (!seen.has(key)) {
        seen.add(key);
        buckets.push({
          key,
          label: bucketLabelForKey(key, "weekly"),
          profileVisits: 0,
          walletAdds: 0,
          resumeVisits: 0,
          vcardDownloads: 0,
        });
      }
      cursor = new Date(cursor.getTime() + 7 * 24 * 60 * 60 * 1000);
      safety += 1;
    }
    return buckets;
  }

  // daily
  let cursor = startOfUtcDay(startDate);
  const endDay = startOfUtcDay(endDate);
  let safety = 0;
  while (cursor <= endDay && safety < 366) {
    const key = bucketKeyForDate(cursor, "daily");
    if (!seen.has(key)) {
      seen.add(key);
      buckets.push({
        key,
        label: bucketLabelForKey(key, "daily"),
        profileVisits: 0,
        walletAdds: 0,
        resumeVisits: 0,
        vcardDownloads: 0,
      });
    }
    cursor = new Date(cursor.getTime() + 24 * 60 * 60 * 1000);
    safety += 1;
  }
  return buckets;
}

function computeChangePct(current: number, previous: number): number | null {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return Math.round(((current - previous) / previous) * 100);
}

/**
 * Aggregates full analytics for a paid/active member.
 * Callers MUST gate access via `getDigitalAccess(ownerEmail).isPaid` before exposing results.
 */
export async function getUserAnalytics(
  ownerEmailRaw: string,
  granularity: AnalyticsGranularity = "daily",
  range: AnalyticsRange = "30d"
): Promise<AnalyticsResponsePayload> {
  const ownerEmail = ownerEmailRaw.trim().toLowerCase();
  const { db } = await connectToDatabase();
  await ensureAnalyticsIndexes(db);

  const now = new Date();
  const periodStart = rangeToStartDate(range, now);

  let prevPeriodStart: Date | null = null;
  if (periodStart) {
    const durationMs = now.getTime() - periodStart.getTime();
    prevPeriodStart = new Date(periodStart.getTime() - durationMs);
  }

  const eventsColl = db.collection<AnalyticsEventDoc>(ANALYTICS_EVENTS_COLLECTION);
  const mutualsColl = db.collection<MutualWalletExchangeDoc>(MUTUAL_EXCHANGES_COLLECTION);

  const [allEvents, mutualDocs] = await Promise.all([
    eventsColl
      .find({ ownerEmail })
      .sort({ createdAt: -1 })
      .limit(10000)
      .toArray(),
    mutualsColl.find({ users: ownerEmail }).sort({ exchangedAt: -1 }).limit(500).toArray(),
  ]);

  const allTime = {
    profileVisits: 0,
    walletAdds: 0,
    resumeVisits: 0,
    vcardDownloads: 0,
  };

  let profileVisits = 0;
  let walletAdds = 0;
  let appleWalletAdds = 0;
  let googleWalletAdds = 0;
  let resumeVisits = 0;
  let vcardDownloads = 0;

  let prevProfileVisits = 0;
  let prevWalletAdds = 0;
  let prevResumeVisits = 0;

  const uniqueProfileSet = new Set<string>();
  const uniqueWalletSet = new Set<string>();
  const uniqueResumeSet = new Set<string>();

  const companyMap = new Map<
    string,
    {
      display: string;
      visits: number;
      profileVisits: number;
      resumeVisits: number;
      walletAdds: number;
      visitors: Set<string>;
    }
  >();
  let unidentifiedCompanyVisits = 0;

  const industryMap = new Map<
    string,
    {
      display: string;
      visits: number;
      visitors: Set<string>;
    }
  >();
  let unspecifiedIndustryVisits = 0;

  const periodEvents: AnalyticsEventDoc[] = [];

  for (const ev of allEvents) {
    if (ev.eventType === "profile_visit") allTime.profileVisits += 1;
    else if (ev.eventType === "wallet_add") allTime.walletAdds += 1;
    else if (ev.eventType === "resume_visit") allTime.resumeVisits += 1;
    else if (ev.eventType === "vcard_download") allTime.vcardDownloads += 1;

    const ts = ev.createdAt instanceof Date ? ev.createdAt : new Date(ev.createdAt);

    if (periodStart && prevPeriodStart && ts >= prevPeriodStart && ts < periodStart) {
      if (ev.eventType === "profile_visit") prevProfileVisits += 1;
      else if (ev.eventType === "wallet_add") prevWalletAdds += 1;
      else if (ev.eventType === "resume_visit") prevResumeVisits += 1;
      continue;
    }

    if (periodStart && ts < periodStart) {
      continue;
    }

    periodEvents.push(ev);

    if (ev.eventType === "profile_visit") {
      profileVisits += 1;
      uniqueProfileSet.add(ev.visitorKey);
    } else if (ev.eventType === "wallet_add") {
      walletAdds += 1;
      uniqueWalletSet.add(ev.visitorKey);
      if (ev.walletPlatform === "apple") appleWalletAdds += 1;
      else if (ev.walletPlatform === "google") googleWalletAdds += 1;
    } else if (ev.eventType === "resume_visit") {
      resumeVisits += 1;
      uniqueResumeSet.add(ev.visitorKey);
    } else if (ev.eventType === "vcard_download") {
      vcardDownloads += 1;
    }

    // Company & Industry breakdown (across visits & wallet interactions)
    const rawCompany = (ev.visitorCompany || "").trim();
    if (rawCompany) {
      const key = rawCompany.toLowerCase();
      const entry = companyMap.get(key) || {
        display: rawCompany,
        visits: 0,
        profileVisits: 0,
        resumeVisits: 0,
        walletAdds: 0,
        visitors: new Set<string>(),
      };
      entry.visits += 1;
      if (ev.eventType === "profile_visit") entry.profileVisits += 1;
      if (ev.eventType === "resume_visit") entry.resumeVisits += 1;
      if (ev.eventType === "wallet_add") entry.walletAdds += 1;
      entry.visitors.add(ev.visitorKey);
      companyMap.set(key, entry);
    } else {
      unidentifiedCompanyVisits += 1;
    }

    const rawIndustry = (ev.visitorIndustry || "").trim();
    if (rawIndustry) {
      const key = rawIndustry.toLowerCase();
      const entry = industryMap.get(key) || {
        display: rawIndustry,
        visits: 0,
        visitors: new Set<string>(),
      };
      entry.visits += 1;
      entry.visitors.add(ev.visitorKey);
      industryMap.set(key, entry);
    } else {
      unspecifiedIndustryVisits += 1;
    }
  }

  // Build trend buckets
  let chartStart: Date;
  if (periodStart) {
    chartStart = periodStart;
  } else if (periodEvents.length > 0) {
    const oldest = periodEvents[periodEvents.length - 1].createdAt;
    chartStart = oldest instanceof Date ? oldest : new Date(oldest);
  } else {
    chartStart = new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000);
  }

  const buckets = buildContiguousBuckets(chartStart, now, granularity);
  const bucketLookup = new Map<string, TrendPoint>(buckets.map((b) => [b.key, b]));

  for (const ev of periodEvents) {
    const ts = ev.createdAt instanceof Date ? ev.createdAt : new Date(ev.createdAt);
    const key = bucketKeyForDate(ts, granularity);
    const point = bucketLookup.get(key);
    if (!point) continue;
    if (ev.eventType === "profile_visit") point.profileVisits += 1;
    else if (ev.eventType === "wallet_add") point.walletAdds += 1;
    else if (ev.eventType === "resume_visit") point.resumeVisits += 1;
    else if (ev.eventType === "vcard_download") point.vcardDownloads += 1;
  }

  const companies: CompanyBreakdownItem[] = Array.from(companyMap.values())
    .map((entry) => ({
      company: entry.display,
      visits: entry.visits,
      profileVisits: entry.profileVisits,
      resumeVisits: entry.resumeVisits,
      walletAdds: entry.walletAdds,
      uniqueVisitors: entry.visitors.size,
    }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 12);

  const totalIndustryIdentified = Array.from(industryMap.values()).reduce(
    (sum, item) => sum + item.visits,
    0
  );
  const industries: IndustryBreakdownItem[] = Array.from(industryMap.values())
    .map((entry) => ({
      industry: entry.display,
      visits: entry.visits,
      uniqueVisitors: entry.visitors.size,
      sharePct:
        totalIndustryIdentified > 0
          ? Math.round((entry.visits / totalIndustryIdentified) * 100)
          : 0,
    }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 10);

  // Enrich mutual connections with partner profile details
  const partnerEmails = mutualDocs
    .map((m) => (m.users[0] === ownerEmail ? m.users[1] : m.users[0]))
    .filter(Boolean);

  const partnerProfilesMap = new Map<string, Record<string, any>>();
  const partnerUsersMap = new Map<string, Record<string, any>>();

  if (partnerEmails.length > 0) {
    const [profiles, users] = await Promise.all([
      db
        .collection("profiles")
        .find(
          { userEmail: { $in: partnerEmails } },
          {
            projection: {
              userEmail: 1,
              name: 1,
              firstName: 1,
              lastName: 1,
              title: 1,
              company: 1,
              photo: 1,
              shorturl: 1,
              professional: 1,
            },
          }
        )
        .toArray(),
      db
        .collection("users")
        .find(
          { email: { $in: partnerEmails } },
          { projection: { email: 1, name: 1, image: 1 } }
        )
        .toArray(),
    ]);

    for (const p of profiles) {
      if (p.userEmail) partnerProfilesMap.set(String(p.userEmail).toLowerCase(), p);
    }
    for (const u of users) {
      if (u.email) partnerUsersMap.set(String(u.email).toLowerCase(), u);
    }
  }

  const mutuals: MutualConnectionItem[] = mutualDocs.map((m) => {
    const ownerIsA = m.users[0] === ownerEmail;
    const partnerEmail = ownerIsA ? m.users[1] : m.users[0];
    const p = partnerProfilesMap.get(partnerEmail);
    const u = partnerUsersMap.get(partnerEmail);

    const partnerName =
      (p?.name && String(p.name).trim()) ||
      [p?.firstName, p?.lastName].filter(Boolean).join(" ").trim() ||
      (u?.name && String(u.name).trim()) ||
      partnerEmail;

    return {
      id: m._id ? m._id.toString() : m.pairKey,
      partnerEmail,
      partnerName,
      partnerTitle: typeof p?.title === "string" ? p.title : "",
      partnerCompany: typeof p?.company === "string" ? p.company : "",
      partnerIndustry:
        typeof p?.professional?.industry === "string" ? p.professional.industry : "",
      partnerPhoto:
        (typeof p?.photo === "string" && p.photo) ||
        (typeof u?.image === "string" && u.image) ||
        "",
      partnerShortUrl: typeof p?.shorturl === "string" ? p.shorturl : "",
      exchangedAt: new Date(m.exchangedAt).toISOString(),
      youAddedAt: new Date(ownerIsA ? m.userAAddedBAt : m.userBAddedAAt).toISOString(),
      theyAddedAt: new Date(ownerIsA ? m.userBAddedAAt : m.userAAddedBAt).toISOString(),
      yourWalletPlatform: (ownerIsA ? m.userAWalletPlatform : m.userBWalletPlatform) ?? null,
      theirWalletPlatform: (ownerIsA ? m.userBWalletPlatform : m.userAWalletPlatform) ?? null,
      event: m.eventName
        ? {
            id: m.eventId ? m.eventId.toString() : "",
            name: m.eventName,
            location: m.eventLocation || "",
            dateStart: m.eventDateStart ? new Date(m.eventDateStart).toISOString() : null,
            dateEnd: m.eventDateEnd ? new Date(m.eventDateEnd).toISOString() : null,
          }
        : null,
    };
  });

  const mutualsAtEvents = mutuals.filter((m) => m.event !== null).length;

  const recentActivity: RecentActivityItem[] = periodEvents.slice(0, 25).map((ev) => ({
    id: ev._id ? ev._id.toString() : `${ev.eventType}-${ev.createdAt.toString()}`,
    eventType: ev.eventType,
    walletPlatform: ev.walletPlatform ?? null,
    visitorName: ev.visitorName || "Guest visitor",
    visitorTitle: ev.visitorTitle || "",
    visitorCompany: ev.visitorCompany || "",
    visitorIndustry: ev.visitorIndustry || "",
    visitorPhoto: ev.visitorPhoto || "",
    visitorShortUrl: ev.visitorShortUrl || "",
    isIdentified: Boolean(ev.visitorEmail),
    country: ev.country || "",
    createdAt: new Date(ev.createdAt).toISOString(),
  }));

  return {
    locked: false,
    granularity,
    range,
    summary: {
      profileVisits,
      uniqueProfileVisitors: uniqueProfileSet.size,
      profileVisitsChangePct: periodStart
        ? computeChangePct(profileVisits, prevProfileVisits)
        : null,
      walletAdds,
      appleWalletAdds,
      googleWalletAdds,
      uniqueWalletAdders: uniqueWalletSet.size,
      walletAddsChangePct: periodStart ? computeChangePct(walletAdds, prevWalletAdds) : null,
      resumeVisits,
      uniqueResumeVisitors: uniqueResumeSet.size,
      resumeVisitsChangePct: periodStart
        ? computeChangePct(resumeVisits, prevResumeVisits)
        : null,
      vcardDownloads,
      mutualCount: mutuals.length,
      mutualsAtEvents,
      allTime,
    },
    trend: buckets,
    companies,
    unidentifiedCompanyVisits,
    industries,
    unspecifiedIndustryVisits,
    mutuals,
    recentActivity,
  };
}
