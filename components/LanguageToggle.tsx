'use client';

import { useLanguage } from '@/context/LanguageContext';
import { Languages } from 'lucide-react';

export default function LanguageToggle() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="flex items-center rounded-full border border-gray-200 dark:border-white/10 bg-gray-100/80 dark:bg-white/5 p-0.5"
    >
      <Languages className="h-3.5 w-3.5 mx-1.5 text-gray-400 dark:text-gray-500 flex-shrink-0" />
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all duration-300 ${
          lang === 'en'
            ? 'bg-smart-teal text-white shadow-[0_2px_8px_rgba(0,212,170,0.3)]'
            : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
        }`}
      >
        {t('lang.english')}
      </button>
      <button
        type="button"
        onClick={() => setLang('ar')}
        aria-pressed={lang === 'ar'}
        className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all duration-300 ${
          lang === 'ar'
            ? 'bg-smart-teal text-white shadow-[0_2px_8px_rgba(0,212,170,0.3)]'
            : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
        }`}
      >
        {t('lang.arabic')}
      </button>
    </div>
  );
}
