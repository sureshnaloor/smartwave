"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { QrCode, Smartphone, Wifi, CheckCircle } from "lucide-react";
import { useCountry } from "@/context/CountryContext";
import { currencyConfig, ProductType } from "@/lib/currencyConfig";
import Link from "next/link";

// Add useState import at top
import { useState } from 'react';
import { useAuthNavigation } from "@/hooks/useAuthNavigation";
import { useCheckoutPurchase } from "@/hooks/useCheckoutPurchase";
import { usePricingRates } from "@/hooks/usePricingRates";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/lib/i18n/translations";

interface CardDef {
  productId: string;
  nameKey: TranslationKey;
  rateKey: ProductType;
  headerColor: string;
  descKey: TranslationKey;
  featureKeys: TranslationKey[];
  popular: boolean;
}

const cards: CardDef[] = [
  {
    productId: 'card_basic',
    nameKey: 'card.c1.name',
    rateKey: "pvc",
    headerColor: "bg-gradient-to-r from-blue-500 to-cyan-500",
    descKey: 'card.c1.desc',
    featureKeys: ['card.c1.f1', 'card.c1.f2', 'cardf.nfcTap', 'cardf.qr', 'cardf.profileLifetime'],
    popular: false
  },
  {
    productId: 'card_color',
    nameKey: 'card.c2.name',
    rateKey: "color",
    headerColor: "bg-gradient-to-r from-orange-400 to-orange-600",
    descKey: 'card.c2.desc',
    featureKeys: ['card.c2.f1', 'card.c2.f2', 'cardf.nfcTap', 'cardf.qr', 'cardf.profileLifetime'],
    popular: true
  },
  {
    productId: 'card_premium',
    nameKey: 'card.c3.name',
    rateKey: "nfc",
    headerColor: "bg-gradient-to-r from-gray-300 to-slate-400",
    descKey: 'card.c3.desc',
    featureKeys: ['card.c3.f1', 'card.c3.f2', 'cardf.nfcTap', 'cardf.qr', 'cardf.profileLifetime'],
    popular: false
  },
  {
    productId: 'card_plus',
    nameKey: 'card.c4.name',
    rateKey: "premium",
    headerColor: "bg-gradient-to-r from-yellow-400 to-amber-500",
    descKey: 'card.c4.desc',
    featureKeys: ['card.c4.f1', 'card.c4.f2', 'cardf.nfcTap', 'cardf.qr', 'cardf.profileLifetime'],
    popular: false
  }
];

const NfcCards = () => {
  const { selectedCountry } = useCountry();
  const currency = currencyConfig[selectedCountry.currency] || currencyConfig.USD;
  const pricingTable = usePricingRates();
  const { t } = useLanguage();
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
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

  const isSaudi = selectedCountry.currency === 'SAR';

  return (
    <div className="container mx-auto px-4">
      <div className="mb-8 text-center">
        <h2 className="text-xl md:text-2xl font-semibold mb-2 text-slate-900 dark:text-white">{t('card.sectionTitle')}</h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 max-w-3xl mx-auto mb-5">
          {t('card.sectionSubtitle')}
        </p>

        {/* Discount Banner */}
        <div className="inline-block bg-teal-50 dark:bg-teal-900/30 border border-teal-200 dark:border-teal-800 rounded-full px-6 py-2">
          <p className="text-sm font-medium text-teal-800 dark:text-teal-300">
            {t('card.bulkBanner')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {cards.map((card, index) => (
          <Card
            key={index}
            onClick={() => setSelectedCard(index)}
            className={`sw-card sw-gradient-border overflow-hidden flex flex-col cursor-pointer transition-all duration-300
              ${selectedCard === index ? 'shadow-[0_0_30px_rgba(0,180,216,0.2)] scale-[1.02]' : ''}
            `}
          >
            <div className={`h-48 ${card.headerColor} flex items-center justify-center p-6 relative`}>
              <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm relative z-10">
                <Wifi className="h-10 w-10 text-white" />
              </div>
              {/* Card visual effect */}
              <div className="absolute inset-0 bg-white/10 opacity-30 transform -skew-x-12 translate-x-16"></div>
            </div>
            <CardHeader>
              {card.popular && <Badge className="absolute top-4 right-4 bg-blue-600">{t('card.bestSeller')}</Badge>}
              <CardTitle className="text-base font-semibold text-white">{t(card.nameKey)}</CardTitle>
              <CardDescription className="flex items-baseline mt-2">
                <span className="text-2xl font-semibold text-white">
                  {formatPrice(getRate(card.rateKey))}
                </span>
                <span className="text-slate-300 text-xs ml-1 rtl:mr-1 rtl:ml-0">{t('card.perCard')}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-slate-200 mb-4 text-xs leading-snug">{t(card.descKey)}</p>
              <ul className="space-y-2">
                {card.featureKeys.map((featureKey, i) => (
                  <li key={i} className="flex items-start">
                    <CheckCircle className="h-4 w-4 text-blue-600 mr-2 flex-shrink-0 mt-0.5 rtl:ml-2 rtl:mr-0" />
                    <span className="text-xs text-slate-200">{t(featureKey)}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter className="mt-auto pt-6">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  buy({
                    productId: card.productId,
                    name: t(card.nameKey),
                    price: getRate(card.rateKey),
                    type: 'card',
                  });
                }}
                className={`w-full py-2 text-sm font-medium ${card.popular ? "sw-btn-premium" : "sw-btn-primary"}`}
              >
                {t('card.orderNow')}
              </button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* VAT note for Saudi Arabia (15%) */}
      {isSaudi && (
        <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-6">
          {t('pp.vatNote')}
        </p>
      )}

      <div className="mt-16 text-center">
        <h3 className="text-xl font-semibold mb-4">{t('card.customTitle')}</h3>
        <button
          onClick={() => handleNavigation("/contact")}
          className="sw-btn-ghost px-4 py-2 text-sm font-medium"
        >
          {t('card.customCta')}
        </button>
      </div>
    </div>
  );
};

export default NfcCards;
