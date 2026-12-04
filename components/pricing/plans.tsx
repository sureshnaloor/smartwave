
"use client"

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";
import { useCountry } from "@/context/CountryContext";
import { currencyConfig, ProductType } from "@/lib/currencyConfig";
import { useState } from 'react';
import { useAuthNavigation } from "@/hooks/useAuthNavigation";
import { useCheckoutPurchase } from "@/hooks/useCheckoutPurchase";
import { usePricingRates } from "@/hooks/usePricingRates";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/lib/i18n/translations";

type PlanId = 'individual' | 'starter' | 'growth' | 'corporate';

interface PlanDef {
  id: PlanId;
  nameKey: TranslationKey;
  subtitleKey: TranslationKey;
  employeeCount?: number;
  tiers?: { employees: number; perpetualKey: ProductType }[];
  pricingKeys?: { perpetual: ProductType };
  /** 5-year rate keys are stored per year; lifetime price is that rate × 5. */
  lifetimeMultiplier?: number;
  trialKey?: TranslationKey;
  discountKey?: TranslationKey;
  isCustom?: boolean;
  featureKeys: TranslationKey[];
  ctaKey: TranslationKey;
  ctaLink: string;
  ctaClass: string;
  popular: boolean;
}

const PricingCards = () => {
  const { selectedCountry } = useCountry();
  const currency = currencyConfig[selectedCountry.currency] || currencyConfig.USD;
  const pricingTable = usePricingRates();
  const { t } = useLanguage();
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);
  const [growthTier, setGrowthTier] = useState(0);
  const handleNavigation = useAuthNavigation();
  const buy = useCheckoutPurchase();

  const formatPrice = (price: number) => {
    return currency.position === 'before'
      ? `${currency.symbol}${price}`
      : `${price} ${currency.symbol}`;
  };

  // Admin-managed prices (from /api/pricing) override static defaults when available.
  const getRate = (key: ProductType) =>
    pricingTable?.[selectedCountry.currency]?.[key] ?? currency.rates[key];

  const individualFeatures: TranslationKey[] = [
    'pf.cardContent',
    'pf.themes',
    'pf.qr',
    'pf.vcard',
    'pf.profile',
    'pf.wallet'
  ];

  const enterpriseFeatures: TranslationKey[] = [
    ...individualFeatures,
    'pf.analytics',
    'pf.team'
  ];

  const corporateFeatures: TranslationKey[] = [
    'pf.unlimited',
    'pf.branding',
    'pf.api',
    'pf.security',
    'pf.support'
  ];

  const plans: PlanDef[] = [
    {
      id: 'individual',
      nameKey: 'plans.individual',
      subtitleKey: 'plans.individualSub',
      pricingKeys: {
        perpetual: 'plan_individual_perpetual',
      },
      trialKey: 'plans.trial',
      featureKeys: individualFeatures,
      ctaKey: 'plans.ctaTrial',
      ctaLink: "/auth/signup",
      ctaClass: "sw-btn-primary",
      popular: false
    },
    {
      id: 'starter',
      nameKey: 'plans.starter',
      subtitleKey: 'plans.starterSub',
      employeeCount: 10,
      pricingKeys: {
        perpetual: 'plan_starter_5y',
      },
      lifetimeMultiplier: 5,
      featureKeys: enterpriseFeatures,
      ctaKey: 'plans.ctaBuy',
      ctaLink: "/contact-us",
      ctaClass: "sw-btn-primary",
      popular: false
    },
    {
      id: 'growth',
      nameKey: 'plans.growth',
      subtitleKey: 'plans.growthSub',
      tiers: [
        { employees: 25, perpetualKey: 'plan_growth_5y' },
        { employees: 100, perpetualKey: 'plan_growth_100_5y' }
      ],
      lifetimeMultiplier: 5,
      featureKeys: enterpriseFeatures,
      ctaKey: 'plans.ctaBuy',
      ctaLink: "/contact-us",
      ctaClass: "sw-btn-premium",
      popular: true
    },
    {
      id: 'corporate',
      nameKey: 'plans.corporate',
      subtitleKey: 'plans.corporateSub',
      isCustom: true,
      featureKeys: corporateFeatures,
      ctaKey: 'plans.ctaContact',
      ctaLink: "mailto:smart@smartwave.name",
      ctaClass: "sw-btn-ghost",
      popular: false
    }
  ];

  return (
    <div className="container mx-auto px-4">
      <div className="text-center mb-8">
        <h2 className="text-xl md:text-2xl font-semibold mb-1.5 text-slate-900 dark:text-white">{t('plans.sectionTitle')}</h2>
        <p className="text-sm text-slate-700 dark:text-slate-300">{t('plans.sectionSubtitle')}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {plans.map((plan, index) => (
          <Card
            key={index}
            onClick={() => setSelectedPlan(index)}
            className={`sw-card sw-gradient-border relative flex flex-col cursor-pointer transition-all duration-300
              ${selectedPlan === index ? 'shadow-[0_0_30px_rgba(0,180,216,0.2)] scale-[1.02]' : ''}
            `}
          >
            <CardHeader>
              {plan.popular && <Badge className="absolute top-4 right-4 bg-[#b87333] hover:bg-[#a0632a] text-white">{t('plans.mostPopular')}</Badge>}
              <CardTitle className="text-base font-semibold text-white">{t(plan.nameKey)}</CardTitle>
              <p className="text-xs text-slate-200">{t(plan.subtitleKey)}</p>
            </CardHeader>
            <CardContent className="flex-grow">
              {/* Individual Pricing */}
              {plan.id === 'individual' && plan.pricingKeys && (
                <div className="mb-6">
                  <div className="flex items-baseline gap-3 mb-3">
                    <span className="text-2xl font-semibold text-white">
                      {formatPrice(getRate(plan.pricingKeys.perpetual))}
                    </span>
                    <span className="text-slate-300 text-xs">{t('plans.perpetual')}</span>
                  </div>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    {t(plan.trialKey!)}
                  </Badge>
                </div>
              )}

              {plan.id === 'starter' && plan.pricingKeys && (
                <div className="mb-6">
                  <div className="font-medium text-xs text-slate-200 mb-1.5">
                    {t('plans.upToEmployees', { count: plan.employeeCount! })}
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-semibold text-white">
                      {formatPrice(getRate(plan.pricingKeys.perpetual) * (plan.lifetimeMultiplier ?? 1))}
                    </span>
                    <span className="text-slate-300 text-xs">{t('plans.perpetual')}</span>
                  </div>
                </div>
              )}

              {plan.id === 'growth' && plan.tiers && (
                <div className="mb-6 space-y-4">
                  {plan.tiers.map((tier, i) => (
                    <div
                      key={i}
                      onClick={(e) => {
                        e.stopPropagation();
                        setGrowthTier(i);
                      }}
                      className={`pb-3 cursor-pointer rounded-md px-2 ${i !== plan.tiers!.length - 1 ? 'border-b border-white/10' : ''} ${growthTier === i ? 'bg-white/10' : ''}`}
                    >
                      <div className="font-medium text-xs text-slate-200 mb-1">
                        {t('plans.upToEmployees', { count: tier.employees })}
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-semibold text-white">
                          {formatPrice(getRate(tier.perpetualKey) * (plan.lifetimeMultiplier ?? 1))}
                        </span>
                        <span className="text-slate-300 text-xs">{t('plans.perpetual')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Enterprise Corporate (Custom) */}
              {plan.isCustom && (
                <div className="mb-5 mt-4 text-center">
                  <div className="text-2xl font-semibold text-white mb-1">{t('plans.custom')}</div>
                  <p className="text-xs text-slate-200 mb-3">{t('plans.customDesc')}</p>
                </div>
              )}

              {/* Features */}
              <ul className="space-y-2 mt-6">
                {plan.featureKeys.map((featureKey, i) => (
                  <li key={i} className="flex items-start">
                    <CheckCircle className="h-4 w-4 text-teal-600 mr-2 flex-shrink-0 mt-0.5 rtl:ml-2 rtl:mr-0" />
                    <span className="text-xs text-slate-200">{t(featureKey)}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter className="mt-auto">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (plan.id === 'starter' && plan.pricingKeys) {
                    buy({
                      productId: 'plan_starter',
                      name: t(plan.nameKey),
                      price: getRate(plan.pricingKeys.perpetual) * (plan.lifetimeMultiplier ?? 1),
                      type: 'plan',
                    });
                    return;
                  }
                  if (plan.id === 'growth' && plan.tiers) {
                    const tier = plan.tiers[growthTier] ?? plan.tiers[0];
                    buy({
                      productId: tier.employees === 100 ? 'plan_growth_100' : 'plan_growth',
                      name: `${t(plan.nameKey)} (${tier.employees})`,
                      price: getRate(tier.perpetualKey) * (plan.lifetimeMultiplier ?? 1),
                      type: 'plan',
                    });
                    return;
                  }
                  handleNavigation(plan.ctaLink);
                }}
                className={`w-full py-2 text-sm font-medium ${plan.ctaClass}`}
              >
                {t(plan.ctaKey)}
              </button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default PricingCards;
