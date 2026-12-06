'use client';

import { useLanguage } from '@/context/LanguageContext';

export default function LanguageToggle() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="flex items-center shrink-0 rounded-full border border-slate-200/80 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.05] p-0.5"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        title={t('lang.english')}
        className={`px-2 py-1 rounded-full text-[11px] font-medium leading-none transition-all duration-200 ${
          lang === 'en'
            ? 'bg-white dark:bg-white/15 text-teal-700 dark:text-teal-300 shadow-sm'
            : 'text-slate-400 dark:text-slate-400/80 hover:text-slate-700 dark:hover:text-slate-200'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('ar')}
        aria-pressed={lang === 'ar'}
        title={t('lang.arabic')}
        className={`px-2 py-1 rounded-full text-[11px] font-medium leading-none transition-all duration-200 ${
          lang === 'ar'
            ? 'bg-white dark:bg-white/15 text-teal-700 dark:text-teal-300 shadow-sm'
            : 'text-slate-400 dark:text-slate-400/80 hover:text-slate-700 dark:hover:text-slate-200'
        }`}
      >
        ع
      </button>
    </div>
  );
}
