import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { mergePricing, type PricingOverrides } from '@/lib/pricing';

/**
 * Public pricing endpoint.
 * Returns the complete pricing table (currency -> product -> price),
 * with admin overrides from the database merged over the built-in defaults.
 */
export async function GET() {
  try {
    const { db } = await connectToDatabase();
    const doc = await db
      .collection('settings')
      .findOne<{ rates?: PricingOverrides }>({ _id: 'pricing' as never });

    return NextResponse.json(
      { rates: mergePricing(doc?.rates) },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    // If the database is unavailable, fall back to the built-in defaults
    return NextResponse.json(
      { rates: mergePricing(null), fallback: true },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
