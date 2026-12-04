
"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";
import { useCountry } from "@/context/CountryContext";
import { currencyConfig, ProductType } from "@/lib/currencyConfig";
import { useState } from 'react';
import { useAuthNavigation } from "@/hooks/useAuthNavigation";
import { usePricingRates } from "@/hooks/usePricingRates";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/lib/i18n/translations";

type PlanId = 'individual' | 'starter' | 'growth' | 'corporate';

interface PlanDef {
  id: PlanId;
  nameKey: TranslationKey;
  subtitleKey: TranslationKey;
  employeeCount?: number;
  tiers?: { employees: number; annualKey: ProductType; fiveYearKey: ProductType }[];
  pricingKeys?: { perpetual?: ProductType; annual?: ProductType; fiveYear?: ProductType };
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
  const handleNavigation = useAuthNavigation();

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

  // Logic:
  // Old Monthly -> New Annual (1 Year Plan)
  // Old Annual -> New 5 Years (5 Year Plan)

  const plans: PlanDef[] = [
    {
      id: 'individual',
      nameKey: 'plans.individual',
      subtitleKey: 'plans.individualSub',
      pricingKeys: {
        perpetual: 'plan_individual_perpetual',
        annual: 'plan_individual_annual'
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
        annual: 'plan_starter_annual',
        fiveYear: 'plan_starter_5y'
      },
      discountKey: 'plans.discount5y',
      featureKeys: enterpriseFeatures,
      ctaKey: 'plans.ctaBuy',
      ctaLink: "/cart",
      ctaClass: "sw-btn-primary",
      popular: false
    },
    {
      id: 'growth',
      nameKey: 'plans.growth',
      subtitleKey: 'plans.growthSub',
      tiers: [
        { employees: 25, annualKey: 'plan_growth_annual', fiveYearKey: 'plan_growth_5y' },
        { employees: 100, annualKey: 'plan_growth_100_annual', fiveYearKey: 'plan_growth_100_5y' }
      ],
      discountKey: 'plans.discount5y',
      featureKeys: enterpriseFeatures,
      ctaKey: 'plans.ctaBuy',
      ctaLink: "/cart",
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
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold mb-4">{t('plans.sectionTitle')}</h2>
        <p className="text-xl text-gray-600 dark:text-gray-400">{t('plans.sectionSubtitle')}</p>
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
              <CardTitle className="text-2xl">{t(plan.nameKey)}</CardTitle>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t(plan.subtitleKey)}</p>
            </CardHeader>
            <CardContent className="flex-grow">
              {/* Individual Pricing */}
              {plan.id === 'individual' && plan.pricingKeys && (
                <div className="mb-6">
                  <div className="flex items-baseline gap-3 mb-2">
                    <span className="text-4xl font-bold">
                      {formatPrice(getRate(plan.pricingKeys.perpetual!))}
                    </span>
                    <span className="text-gray-500 text-sm">{t('plans.perpetual')}</span>
                  </div>
                  <div className="text-gray-600 dark:text-gray-400 mb-1">{t('plans.or')}</div>
                  <div className="flex items-baseline gap-3 mb-3">
                    <span className="text-4xl font-bold">
                      {formatPrice(getRate(plan.pricingKeys.annual!))}
                    </span>
                    <span className="text-gray-500 text-sm">{t('plans.perYear')}</span>
                  </div>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    {t(plan.trialKey!)}
                  </Badge>
                </div>
              )}

              {/* Enterprise Starter */}
              {plan.id === 'starter' && plan.pricingKeys && (
                <div className="mb-6">
                  <div className="mb-4">
                    <div className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-2">
                      {t('plans.upToEmployees', { count: plan.employeeCount! })}
                    </div>
                    {/* Annual (was monthly) */}
                    <div className="block mb-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold">
                          {formatPrice(getRate(plan.pricingKeys.annual!))}
                        </span>
                        <span className="text-gray-500 text-sm">{t('plans.perYear')}</span>
                      </div>
                      <div className="text-xs text-gray-500">{t('plans.billedYearly')}</div>
                    </div>

                    {/* 5 Years (was annual) */}
                    <div className="block mt-3">
                      <div className="text-sm text-green-600 font-bold italic">
                        {formatPrice(getRate(plan.pricingKeys.fiveYear!))}{t('plans.perYear')}
                      </div>
                      <div className="text-xs text-gray-500">
                        {t('plans.billed5y', { price: formatPrice(getRate(plan.pricingKeys.fiveYear!) * 5) })}
                      </div>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
                    {t(plan.discountKey!)}
                  </Badge>
                </div>
              )}

              {/* Enterprise Growth */}
              {plan.id === 'growth' && plan.tiers && (
                <div className="mb-6 space-y-4">
                  {plan.tiers.map((tier, i) => (
                    <div key={i} className={`pb-3 ${i !== plan.tiers!.length - 1 ? 'border-b border-gray-200 dark:border-gray-700' : ''}`}>
                      <div className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-1">
                        {t('plans.upToEmployees', { count: tier.employees })}
                      </div>

                      {/* Annual */}
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-2xl font-bold">
                          {formatPrice(getRate(tier.annualKey))}
                        </span>
                        <span className="text-gray-500 text-xs">{t('plans.perYear')}</span>
                      </div>

                      {/* 5 Year */}
                      <div className="block">
                        <div className="text-sm text-green-600 font-bold italic">
                          {formatPrice(getRate(tier.fiveYearKey))}{t('plans.perYear')}
                        </div>
                        <div className="text-[10px] text-gray-500">
                          {t('plans.billed5yShort', { price: formatPrice(getRate(tier.fiveYearKey) * 5) })}
                        </div>
                      </div>
                    </div>
                  ))}
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
                    {t(plan.discountKey!)}
                  </Badge>
                </div>
              )}

              {/* Enterprise Corporate (Custom) */}
              {plan.isCustom && (
                <div className="mb-5 mt-4 text-center">
                  <div className="text-4xl font-bold mb-2">{t('plans.custom')}</div>
                  <p className="text-sm text-gray-500 mb-4">{t('plans.customDesc')}</p>
                </div>
              )}

              {/* Features */}
              <ul className="space-y-2 mt-6">
                {plan.featureKeys.map((featureKey, i) => (
                  <li key={i} className="flex items-start">
                    <CheckCircle className="h-4 w-4 text-teal-600 mr-2 flex-shrink-0 mt-0.5 rtl:ml-2 rtl:mr-0" />
                    <span className="text-xs">{t(featureKey)}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter className="mt-auto">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleNavigation(plan.ctaLink);
                }}
                className={`w-full py-3 ${plan.ctaClass}`}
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
