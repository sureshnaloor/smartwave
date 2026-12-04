"use client"

import { motion } from "framer-motion"
import { BadgeCheck, Gift, RefreshCw, Globe2 } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import type { TranslationKey } from "@/lib/i18n/translations"

const items: { icon: typeof BadgeCheck; titleKey: TranslationKey; descKey: TranslationKey }[] = [
  { icon: BadgeCheck, titleKey: 'pp.trust1Title', descKey: 'pp.trust1Desc' },
  { icon: Gift, titleKey: 'pp.trust2Title', descKey: 'pp.trust2Desc' },
  { icon: RefreshCw, titleKey: 'pp.trust3Title', descKey: 'pp.trust3Desc' },
  { icon: Globe2, titleKey: 'pp.trust4Title', descKey: 'pp.trust4Desc' },
]

export default function PricingTrustStrip() {
  const { t } = useLanguage()

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
        {items.map((item, i) => (
          <motion.div
            key={item.titleKey}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            viewport={{ once: true }}
            className="sw-card p-4 flex flex-col items-start gap-2"
          >
            <div className="w-8 h-8 rounded-lg bg-smart-teal/15 flex items-center justify-center">
              <item.icon className="w-4 h-4 text-smart-teal" />
            </div>
            <h3 className="text-sm font-semibold tracking-tight text-white">{t(item.titleKey)}</h3>
            <p className="text-xs leading-snug text-slate-200">{t(item.descKey)}</p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
