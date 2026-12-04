import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import {
  mergePricing,
  PRICABLE_PRODUCTS,
  PRICING_CURRENCIES,
  type PricingOverrides,
} from '@/lib/pricing';

/**
 * Pricing admin API. Only the dedicated pricing admin — the Google account whose
 * email is stored in the PRICING_ADMIN_EMAIL environment variable — may read
 * (with metadata) or update the pricing table.
 */
async function requirePricingAdmin() {
  const adminEmail = process.env.PRICING_ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) {
    return { error: NextResponse.json({ error: 'Pricing admin is not configured' }, { status: 503 }) };
  }
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.trim().toLowerCase();
  if (!email || email !== adminEmail) {
    return { error: NextResponse.json({ error: 'Not authorized' }, { status: 403 }) };
  }
  return { email };
}

export async function GET() {
  const auth = await requirePricingAdmin();
  if ('error' in auth) return auth.error;

  try {
    const { db } = await connectToDatabase();
    const doc = await db
      .collection('settings')
      .findOne<{ rates?: PricingOverrides; updatedAt?: Date; updatedBy?: string }>(
        { _id: 'pricing' as never }
      );

    return NextResponse.json({
      rates: mergePricing(doc?.rates),
      overrides: doc?.rates ?? {},
      updatedAt: doc?.updatedAt ?? null,
      updatedBy: doc?.updatedBy ?? null,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load pricing' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requirePricingAdmin();
  if ('error' in auth) return auth.error;

  let body: { rates?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const raw = body?.rates;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return NextResponse.json({ error: 'Body must be { rates: { [currency]: { [product]: number } } }' }, { status: 400 });
  }

  // Validate and sanitize: only known currencies/products, finite non-negative numbers
  const sanitized: PricingOverrides = {};
  for (const [currency, products] of Object.entries(raw as Record<string, unknown>)) {
    if (!(PRICING_CURRENCIES as readonly string[]).includes(currency)) continue;
    if (!products || typeof products !== 'object' || Array.isArray(products)) continue;
    for (const [product, price] of Object.entries(products as Record<string, unknown>)) {
      if (!(PRICABLE_PRODUCTS as string[]).includes(product)) continue;
      const value = typeof price === 'string' ? Number(price) : price;
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
        return NextResponse.json(
          { error: `Invalid price for ${currency}.${product}` },
          { status: 400 }
        );
      }
      sanitized[currency] = sanitized[currency] ?? {};
      sanitized[currency]![product as keyof NonNullable<typeof sanitized[string]>] = value;
    }
  }

  try {
    const { db } = await connectToDatabase();
    await db.collection('settings').updateOne(
      { _id: 'pricing' as never },
      {
        $set: {
          rates: sanitized,
          updatedAt: new Date(),
          updatedBy: auth.email,
        },
      },
      { upsert: true }
    );

    return NextResponse.json({ ok: true, rates: mergePricing(sanitized) });
  } catch {
    return NextResponse.json({ error: 'Failed to save pricing' }, { status: 500 });
  }
}
