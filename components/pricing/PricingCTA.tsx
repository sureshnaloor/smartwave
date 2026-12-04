"use client"

import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useLanguage } from "@/context/LanguageContext"

export default function PricingCTA() {
  const { t } = useLanguage()

  return (
    <div className="bg-primary text-primary-foreground py-24">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold mb-6">{t('pcta.title')}</h2>
        <p className="text-xl mb-8 opacity-90">
          {t('pcta.subtitle')}
        </p>
        <Link href="/contact-us">
          <Button size="lg" variant="secondary">
            {t('pcta.button')}
          </Button>
        </Link>
        <p className="mt-6 text-sm opacity-80">
          {t('pcta.sales')}{' '}
          <a href="mailto:smart@smartwave.name" className="underline underline-offset-4 font-medium">
            smart@smartwave.name
          </a>
        </p>
      </div>
    </div>
  )
}
