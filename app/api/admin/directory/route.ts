import { NextRequest, NextResponse } from "next/server";
import { requireEnvAdmin } from "@/lib/admin/env-admin";
import { listDirectory, markOrderPrinted } from "@/lib/admin/account-directory";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const admin = await requireEnvAdmin();
  if (!admin) return NextResponse.json({ error: "Not authorized" }, { status: 403 });

  const view = request.nextUrl.searchParams.get("view") || "accounts";
  const { accounts, orders, freeAccounts } = await listDirectory();
  if (view === "orders") return NextResponse.json({ orders });
  if (view === "free") return NextResponse.json({ accounts: freeAccounts });
  return NextResponse.json({ accounts });
}

export async function POST(request: NextRequest) {
  const admin = await requireEnvAdmin();
  if (!admin) return NextResponse.json({ error: "Not authorized" }, { status: 403 });

  let body: { email?: string; orderId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const result = await markOrderPrinted(body.email || "", body.orderId || "");
  if (!result.success) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json(result);
}
