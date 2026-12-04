'use client';

import { User, Building2, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuthNavigation } from '@/hooks/useAuthNavigation';
import type { TranslationKey } from '@/lib/i18n/translations';

const indFeatures: TranslationKey[] = ['wf.indF1', 'wf.indF2', 'wf.indF3', 'wf.indF4'];
const teamFeatures: TranslationKey[] = ['wf.teamF1', 'wf.teamF2', 'wf.teamF3', 'wf.teamF4'];

export default function WhoFor() {
  const { t } = useLanguage();
  const handleNavigation = useAuthNavigation();

  return (
    <section className="py-20 bg-white dark:bg-smart-charcoal/40">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
            {t('wf.title1')} <span className="text-gradient">{t('wf.title2')}</span>
          </h2>
          <p className="text-xl text-gray-600 dark:text-smart-silver/80 max-w-3xl mx-auto">
            {t('wf.subtitle')}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Individuals */}
          <div className="sw-card sw-gradient-border p-8 flex flex-col">
            <div className="w-12 h-12 bg-smart-teal/10 rounded-xl flex items-center justify-center mb-6">
              <User className="w-6 h-6 text-smart-teal" />
            </div>
            <h3 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">{t('wf.indTitle')}</h3>
            <p className="text-gray-600 dark:text-smart-silver/70 mb-6">{t('wf.indDesc')}</p>
            <ul className="space-y-3 mb-8 flex-grow">
              {indFeatures.map((key) => (
                <li key={key} className="flex items-start">
                  <CheckCircle2 className="h-5 w-5 text-smart-teal mr-3 flex-shrink-0 mt-0.5 rtl:ml-3 rtl:mr-0" />
                  <span className="text-sm text-gray-700 dark:text-smart-silver/80">{t(key)}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => handleNavigation('/auth/signup')}
              className="sw-btn-primary w-full py-3"
            >
              {t('wf.indCta')}
            </button>
          </div>

          {/* Teams */}
          <div className="sw-card sw-gradient-border p-8 flex flex-col">
            <div className="w-12 h-12 bg-smart-amber/10 rounded-xl flex items-center justify-center mb-6">
              <Building2 className="w-6 h-6 text-smart-amber" />
            </div>
            <h3 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">{t('wf.teamTitle')}</h3>
            <p className="text-gray-600 dark:text-smart-silver/70 mb-6">{t('wf.teamDesc')}</p>
            <ul className="space-y-3 mb-8 flex-grow">
              {teamFeatures.map((key) => (
                <li key={key} className="flex items-start">
                  <CheckCircle2 className="h-5 w-5 text-smart-amber mr-3 flex-shrink-0 mt-0.5 rtl:ml-3 rtl:mr-0" />
                  <span className="text-sm text-gray-700 dark:text-smart-silver/80">{t(key)}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => handleNavigation('mailto:smart@smartwave.name')}
              className="sw-btn-ghost w-full py-3"
            >
              {t('wf.teamCta')}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
