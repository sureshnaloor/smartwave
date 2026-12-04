"use client"

import { useLanguage } from "@/context/LanguageContext"
import type { TranslationKey } from "@/lib/i18n/translations"

const features: { titleKey: TranslationKey; descKey: TranslationKey; icon: string }[] = [
  { titleKey: 'pfeat.f1Title', descKey: 'pfeat.f1Desc', icon: "🌟" },
  { titleKey: 'pfeat.f2Title', descKey: 'pfeat.f2Desc', icon: "💼" },
  { titleKey: 'pfeat.f3Title', descKey: 'pfeat.f3Desc', icon: "📱" },
  { titleKey: 'pfeat.f4Title', descKey: 'pfeat.f4Desc', icon: "📇" },
  { titleKey: 'pfeat.f5Title', descKey: 'pfeat.f5Desc', icon: "📊" },
  { titleKey: 'pfeat.f6Title', descKey: 'pfeat.f6Desc', icon: "🔄" }
]

export default function PricingFeatures() {
  const { t } = useLanguage()

  return (
    <div className="bg-muted/50 py-24">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-16">{t('pfeat.title')}</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature) => (
            <div key={feature.titleKey} className="text-center p-6">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold mb-2">{t(feature.titleKey)}</h3>
              <p className="text-muted-foreground">{t(feature.descKey)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
