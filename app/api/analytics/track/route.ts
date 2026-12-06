import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getProfileByShortUrl } from "@/app/_actions/profile";
import { recordAnalyticsEvent, type AnalyticsEventType } from "@/lib/analytics";

export const dynamic = "force-dynamic";

const ALLOWED_CLIENT_EVENTS = new Set<AnalyticsEventType>(["vcard_download"]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const shorturl = typeof body?.shorturl === "string" ? body.shorturl.trim() : "";
    const eventType = typeof body?.eventType === "string" ? (body.eventType as AnalyticsEventType) : null;

    if (!shorturl || !eventType || !ALLOWED_CLIENT_EVENTS.has(eventType)) {
      return NextResponse.json({ error: "Invalid tracking payload" }, { status: 400 });
    }

    const profile = await getProfileByShortUrl(shorturl);
    if (!profile?.userEmail) {
      return NextResponse.json({ ok: true });
    }

    const session = await getServerSession(authOptions);
    await recordAnalyticsEvent({
      ownerEmail: profile.userEmail,
      ownerShortUrl: profile.shorturl || shorturl,
      eventType,
      visitorEmail: session?.user?.email,
      visitorId: (session?.user as { id?: string } | undefined)?.id,
      ip: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip"),
      userAgent: req.headers.get("user-agent"),
      country: req.headers.get("x-vercel-ip-country"),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/analytics/track] Failed:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
