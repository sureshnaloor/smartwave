'use client';

import { Lock, Eye, KeyRound, Database } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import type { TranslationKey } from '@/lib/i18n/translations';

const items: { icon: typeof Lock; titleKey: TranslationKey; descKey: TranslationKey }[] = [
  { icon: Lock, titleKey: 'sec.f1Title', descKey: 'sec.f1Desc' },
  { icon: Eye, titleKey: 'sec.f2Title', descKey: 'sec.f2Desc' },
  { icon: KeyRound, titleKey: 'sec.f3Title', descKey: 'sec.f3Desc' },
  { icon: Database, titleKey: 'sec.f4Title', descKey: 'sec.f4Desc' },
];

export default function TrustSecurity() {
  const { t } = useLanguage();

  return (
    <section className="py-20 bg-gray-50 dark:bg-black">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
            {t('sec.title1')} <span className="text-gradient">{t('sec.title2')}</span>
          </h2>
          <p className="text-xl text-gray-600 dark:text-smart-silver/80 max-w-3xl mx-auto">
            {t('sec.subtitle')}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <div key={item.titleKey} className="sw-card p-6">
              <div className="w-11 h-11 bg-smart-teal/10 rounded-xl flex items-center justify-center mb-4">
                <item.icon className="w-5 h-5 text-smart-teal" />
              </div>
              <h3 className="font-semibold text-lg mb-2 text-gray-900 dark:text-white">{t(item.titleKey)}</h3>
              <p className="text-sm text-gray-600 dark:text-smart-silver/70 leading-relaxed">{t(item.descKey)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
