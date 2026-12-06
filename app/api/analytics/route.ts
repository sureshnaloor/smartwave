import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getDigitalAccess } from "@/lib/digital-access";
import {
  getUserAnalytics,
  type AnalyticsGranularity,
  type AnalyticsRange,
} from "@/lib/analytics";

export const dynamic = "force-dynamic";

const VALID_GRANULARITIES = new Set<AnalyticsGranularity>(["daily", "weekly", "monthly"]);
const VALID_RANGES = new Set<AnalyticsRange>(["7d", "30d", "90d", "12m", "all"]);

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email?.trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const access = await getDigitalAccess(email);
    if (!access.isPaid) {
      // Visits are still recorded in the background, but free/trial users cannot view their own analytics
      return NextResponse.json({
        locked: true,
        access,
      });
    }

    const { searchParams } = new URL(req.url);
    const rawGranularity = searchParams.get("granularity") as AnalyticsGranularity | null;
    const rawRange = searchParams.get("range") as AnalyticsRange | null;

    const granularity: AnalyticsGranularity =
      rawGranularity && VALID_GRANULARITIES.has(rawGranularity) ? rawGranularity : "daily";
    const range: AnalyticsRange =
      rawRange && VALID_RANGES.has(rawRange) ? rawRange : "30d";

    const data = await getUserAnalytics(email, granularity, range);
    return NextResponse.json(data);
  } catch (error) {
    console.error("[api/analytics] Failed to load analytics:", error);
    return NextResponse.json(
      { error: "Failed to load analytics data" },
      { status: 500 }
    );
  }
}
