import { currencyConfig, type ProductType } from './currencyConfig';

/** All products that can be priced, derived from the existing ProductType union. */
export const PRICABLE_PRODUCTS: ProductType[] = [
  'pvc',
  'color',
  'nfc',
  'premium',
  'annual',
  'fiveEdits',
  'singleEdit',
  'plan_individual_perpetual',
  'plan_individual_annual',
  'plan_starter_annual',
  'plan_starter_5y',
  'plan_growth_annual',
  'plan_growth_5y',
  'plan_growth_100_annual',
  'plan_growth_100_5y',
];

export const PRICING_CURRENCIES = ['USD', 'SAR', 'AED', 'BHD', 'INR'] as const;
export type PricingCurrency = (typeof PRICING_CURRENCIES)[number];

/** currency -> product -> price (only values explicitly set by the pricing admin) */
export type PricingOverrides = Partial<Record<string, Partial<Record<ProductType, number>>>>;

/** currency -> product -> price, always complete (defaults merged with overrides) */
export type PricingTable = Record<string, Record<ProductType, number>>;

/** Human-readable labels for the admin UI */
export const PRODUCT_LABELS: Record<ProductType, string> = {
  pvc: 'NFC Card — Basic White',
  color: 'NFC Card — Color PVC',
  nfc: 'NFC Card — Premium NFC',
  premium: 'NFC Card — Premium Plus',
  annual: 'Edit Plan — Annual Unlimited',
  fiveEdits: 'Edit Plan — Five Edits Pack',
  singleEdit: 'Edit Plan — Single Edit',
  plan_individual_perpetual: 'Plan — Individual (Perpetual)',
  plan_individual_annual: 'Plan — Individual (Annual)',
  plan_starter_annual: 'Plan — Enterprise Starter (Annual)',
  plan_starter_5y: 'Plan — Enterprise Starter (5-Year / yr)',
  plan_growth_annual: 'Plan — Enterprise Growth 25 (Annual)',
  plan_growth_5y: 'Plan — Enterprise Growth 25 (5-Year / yr)',
  plan_growth_100_annual: 'Plan — Enterprise Growth 100 (Annual)',
  plan_growth_100_5y: 'Plan — Enterprise Growth 100 (5-Year / yr)',
};

export function defaultPricingTable(): PricingTable {
  const table: PricingTable = {};
  for (const currency of PRICING_CURRENCIES) {
    table[currency] = { ...currencyConfig[currency].rates };
  }
  return table;
}

export function mergePricing(overrides: PricingOverrides | null | undefined): PricingTable {
  const table = defaultPricingTable();
  if (!overrides) return table;
  for (const [currency, products] of Object.entries(overrides)) {
    if (!products) continue;
    if (!table[currency]) table[currency] = { ...currencyConfig.USD.rates };
    for (const [product, price] of Object.entries(products)) {
      if (typeof price === 'number' && Number.isFinite(price) && price >= 0) {
        table[currency][product as ProductType] = price;
      }
    }
  }
  return table;
}
