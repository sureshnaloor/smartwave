import { NextRequest, NextResponse } from "next/server";
import { requireEnvAdmin } from "@/lib/admin/env-admin";
import {
  grantManualDigitalAccess,
  listManualDigitalGrants,
  lookupManualAccess,
  sanitizeManualGrant,
} from "@/lib/digital-access";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const admin = await requireEnvAdmin();
  if (!admin) return NextResponse.json({ error: "Not authorized" }, { status: 403 });

  const email = request.nextUrl.searchParams.get("email")?.trim() || "";
  if (email) {
    const record = await lookupManualAccess(email);
    return NextResponse.json(record);
  }

  const grants = await listManualDigitalGrants();
  return NextResponse.json({ grants });
}

export async function POST(request: NextRequest) {
  const admin = await requireEnvAdmin();
  if (!admin) return NextResponse.json({ error: "Not authorized" }, { status: 403 });

  let body: { email?: string; reference?: string; plan?: string; amount?: string; currency?: string; note?: string; paidOn?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const result = await grantManualDigitalAccess(body.email || "", admin.email, sanitizeManualGrant(body));
  if (!result.success) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json(result);
}
