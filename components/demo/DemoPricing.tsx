"use client"

import { motion } from "framer-motion"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import PricingCards from "@/components/pricing/plans";
import NfcCards from "@/components/pricing/cards";
import PricingHero from "@/components/pricing/PricingHero";
import PricingTrustStrip from "@/components/pricing/PricingTrustStrip";
import { useLanguage } from "@/context/LanguageContext";

export default function DemoPricing() {
  const { t } = useLanguage();

  return (
    <section id="pricing" className="scroll-mt-28 bg-gray-50 dark:bg-black/50 relative overflow-hidden">
      <PricingHero />
      <PricingTrustStrip />
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] dark:opacity-[0.05] pointer-events-none" />

      <motion.div
        className="container mx-auto px-4 pb-24 relative z-10"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-semibold mb-2 text-slate-900 dark:text-white">
            {t('pricing.title1')} <span className="text-gradient">{t('pricing.title2')}</span>
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 max-w-2xl mx-auto">
            {t('pricing.subtitle')}
          </p>
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <Tabs defaultValue="digital" className="w-full">
            <div className="flex justify-center mb-8">
              <TabsList className="grid w-full max-w-xs grid-cols-2 h-9 p-1 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-full">
                <TabsTrigger
                  value="digital"
                  className="text-sm font-medium rounded-full data-[state=active]:bg-smart-teal data-[state=active]:text-white text-slate-700 transition-all duration-300"
                >
                  {t('pricing.tabDigital')}
                </TabsTrigger>
                <TabsTrigger
                  value="physical"
                  className="text-sm font-medium rounded-full data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-700 transition-all duration-300"
                >
                  {t('pricing.tabNfc')}
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="digital" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
              <PricingCards />
            </TabsContent>

            <TabsContent value="physical" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
              <NfcCards />
            </TabsContent>
          </Tabs>
        </motion.div>
      </motion.div>
    </section>
  );
}
