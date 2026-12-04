'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle, CheckCircle, Save } from 'lucide-react';
import {
  PRICABLE_PRODUCTS,
  PRICING_CURRENCIES,
  PRODUCT_LABELS,
  type PricingTable,
} from '@/lib/pricing';

type LoadState =
  | { status: 'loading' }
  | { status: 'unauthorized' }
  | { status: 'error'; message: string }
  | { status: 'ready'; table: PricingTable; updatedAt: string | null; updatedBy: string | null };

export default function PricingAdminPage() {
  const { data: session, status: sessionStatus } = useSession();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [draft, setDraft] = useState<PricingTable | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (sessionStatus !== 'authenticated') return;
    fetch('/api/admin/pricing')
      .then(async (res) => {
        if (res.status === 403) {
          setState({ status: 'unauthorized' });
          return;
        }
        if (!res.ok) throw new Error('Failed to load pricing');
        const data = await res.json();
        setState({
          status: 'ready',
          table: data.rates,
          updatedAt: data.updatedAt,
          updatedBy: data.updatedBy,
        });
        setDraft(data.rates);
      })
      .catch((err) => setState({ status: 'error', message: err.message }));
  }, [sessionStatus]);

  const updatePrice = (currency: string, product: string, value: string) => {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            [currency]: {
              ...prev[currency],
              [product]: value === '' ? 0 : Number(value),
            },
          }
        : prev
    );
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rates: draft }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setMessage({ type: 'ok', text: 'Pricing updated. The storefront now shows the new prices.' });
    } catch (err) {
      setMessage({ type: 'err', text: err instanceof Error ? err.message : 'Save failed' });
    } finally {
      setSaving(false);
    }
  };

  if (sessionStatus === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0a0a0a]">
        <Loader2 className="h-8 w-8 animate-spin text-smart-teal" />
      </div>
    );
  }

  if (sessionStatus !== 'authenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0a0a0a] px-4">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pricing admin</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Sign in with the dedicated pricing admin Google account to manage prices.
          </p>
          <Button asChild>
            <Link href="/auth/signin?callbackUrl=/pricing-admin">Sign in</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (state.status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0a0a0a]">
        <Loader2 className="h-8 w-8 animate-spin text-smart-teal" />
      </div>
    );
  }

  if (state.status === 'unauthorized') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0a0a0a] px-4">
        <div className="text-center space-y-4 max-w-md">
          <AlertCircle className="h-10 w-10 text-red-500 mx-auto" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Not authorized</h1>
          <p className="text-gray-600 dark:text-gray-400">
            This account ({session?.user?.email}) is not the pricing admin. Sign in with the
            dedicated admin Google account configured on the server.
          </p>
        </div>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0a0a0a] px-4">
        <div className="text-center space-y-4">
          <AlertCircle className="h-10 w-10 text-red-500 mx-auto" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Something went wrong</h1>
          <p className="text-gray-600 dark:text-gray-400">{state.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] py-10 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pricing admin</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Edit the prices shown on the storefront. Changes go live immediately after saving.
            </p>
            {state.updatedAt && (
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                Last updated {new Date(state.updatedAt).toLocaleString()}
                {state.updatedBy ? ` by ${state.updatedBy}` : ''}
              </p>
            )}
          </div>
          <Button onClick={handleSave} disabled={saving} className="sw-btn-primary border-0">
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save changes
          </Button>
        </div>

        {message && (
          <div
            className={`flex items-center gap-2 p-3 text-sm rounded-md border ${
              message.type === 'ok'
                ? 'text-green-600 bg-green-50 border-green-200 dark:text-green-400 dark:bg-green-900/20 dark:border-green-800'
                : 'text-red-600 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-900/20 dark:border-red-800'
            }`}
          >
            {message.type === 'ok' ? (
              <CheckCircle className="h-4 w-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                <th className="text-left font-semibold text-gray-900 dark:text-white px-4 py-3 sticky left-0 bg-gray-50 dark:bg-[#12181f]">
                  Product
                </th>
                {PRICING_CURRENCIES.map((currency) => (
                  <th key={currency} className="text-right font-semibold text-gray-900 dark:text-white px-4 py-3">
                    {currency}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PRICABLE_PRODUCTS.map((product) => (
                <tr
                  key={product}
                  className="border-b border-gray-100 dark:border-white/5 last:border-0 hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                >
                  <td className="px-4 py-2 text-gray-700 dark:text-gray-300 sticky left-0 bg-white dark:bg-[#0d1319]">
                    {PRODUCT_LABELS[product]}
                  </td>
                  {PRICING_CURRENCIES.map((currency) => (
                    <td key={currency} className="px-3 py-2 text-right">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft?.[currency]?.[product] ?? ''}
                        onChange={(e) => updatePrice(currency, product, e.target.value)}
                        className="w-24 text-right rounded-md border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-2 py-1.5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-smart-teal"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-500">
          Signed in as {session?.user?.email}. Prices are stored per currency; GCC visitors default
          to SAR pricing on the storefront.
        </p>
      </div>
    </div>
  );
}
