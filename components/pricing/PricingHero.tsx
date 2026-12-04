"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import { useLanguage } from "@/context/LanguageContext"

export default function PricingHero() {
  const { t } = useLanguage()
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-primary/10 to-background pt-12 pb-3">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto px-4"
      >
        <div className="text-center">
          <h1 className="text-xl md:text-2xl font-semibold mb-3 text-slate-900 dark:text-white">
            {t('pp.heroTitle')}
          </h1>
          <p className="text-sm text-slate-700 dark:text-slate-300 mb-6 max-w-2xl mx-auto">
            {t('pp.heroSubtitle')}
          </p>
          <div className="flex justify-center gap-4">
            <Image
              src="/images/nfc-tap.gif"
              alt="NFC Tap Animation"
              width={300}
              height={300}
              className="rounded-lg shadow-2xl"
              unoptimized
            />
          </div>
        </div>
      </motion.div>
    </div>
  )
}