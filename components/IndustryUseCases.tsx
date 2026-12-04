'use client';

import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { TranslationKey } from '@/lib/i18n/translations';

type ColorKey = 'blue' | 'green' | 'purple' | 'orange';

const colorClasses: Record<ColorKey, string> = {
    blue: 'bg-blue-500/20',
    green: 'bg-green-500/20',
    purple: 'bg-purple-500/20',
    orange: 'bg-orange-500/20'
};

interface IndustryEntry {
    titleKey: TranslationKey;
    descKey: TranslationKey;
    icon: string;
    color: ColorKey;
    contentKey: TranslationKey;
    featureKeys: TranslationKey[];
    visualContent: string;
}

const industryData: Record<'real-estate' | 'consulting' | 'creative' | 'tech', IndustryEntry> = {
    'real-estate': {
        titleKey: 'ind.re.title',
        descKey: 'ind.re.desc',
        icon: '🏠',
        color: 'blue',
        contentKey: 'ind.re.content',
        featureKeys: ['ind.re.f1', 'ind.re.f2', 'ind.re.f3', 'ind.re.f4', 'ind.re.f5', 'ind.re.f6'],
        visualContent: '🏘️'
    },
    'consulting': {
        titleKey: 'ind.cons.title',
        descKey: 'ind.cons.desc',
        icon: '💼',
        color: 'green',
        contentKey: 'ind.cons.content',
        featureKeys: ['ind.cons.f1', 'ind.cons.f2', 'ind.cons.f3', 'ind.cons.f4', 'ind.cons.f5', 'ind.cons.f6'],
        visualContent: '📊'
    },
    'creative': {
        titleKey: 'ind.cre.title',
        descKey: 'ind.cre.desc',
        icon: '🎨',
        color: 'purple',
        contentKey: 'ind.cre.content',
        featureKeys: ['ind.cre.f1', 'ind.cre.f2', 'ind.cre.f3', 'ind.cre.f4', 'ind.cre.f5', 'ind.cre.f6'],
        visualContent: '🎭'
    },
    'tech': {
        titleKey: 'ind.tech.title',
        descKey: 'ind.tech.desc',
        icon: '💻',
        color: 'orange',
        contentKey: 'ind.tech.content',
        featureKeys: ['ind.tech.f1', 'ind.tech.f2', 'ind.tech.f3', 'ind.tech.f4', 'ind.tech.f5', 'ind.tech.f6'],
        visualContent: '⚡'
    }
};

export default function IndustryUseCases() {
    const [activeIndustry, setActiveIndustry] = useState<'real-estate' | 'consulting' | 'creative' | 'tech'>('real-estate');
    const { t } = useLanguage();

    return (
        <section className="py-20 bg-gray-50 dark:bg-black">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
                        {t('ind.title1')} <span className="text-gradient">{t('ind.title2')}</span>
                    </h2>
                    <p className="text-xl text-gray-600 dark:text-smart-silver/80 max-w-3xl mx-auto">
                        {t('ind.subtitle')}
                    </p>
                </div>

                <div className="grid lg:grid-cols-4 gap-6 mb-12">
                    {Object.entries(industryData).map(([key, data]) => {
                        return (
                            <div
                                key={key}
                                className={`industry-card p-6 rounded-2xl cursor-pointer transition-all ${
                                    activeIndustry === key ? 'active' : ''
                                }`}
                                onClick={() => setActiveIndustry(key as typeof activeIndustry)}
                            >
                                <div className={`w-12 h-12 ${colorClasses[data.color]} rounded-lg flex items-center justify-center mb-4`}>
                                    <span className="text-2xl">{data.icon}</span>
                                </div>
                                <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">{t(data.titleKey)}</h3>
                                <p className="text-sm text-gray-600 dark:text-smart-silver/60">{t(data.descKey)}</p>
                            </div>
                        );
                    })}
                </div>

                {/* Use Case Demo */}
                <div className="use-case-demo p-8 rounded-2xl">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        {/* Left Column - Visual Content */}
                        <div className="flex flex-col items-center justify-center">
                            <div className="w-32 h-32 bg-gradient-to-br from-smart-teal/20 to-smart-amber/20 rounded-3xl flex items-center justify-center mb-6">
                                <span className="text-6xl">{industryData[activeIndustry].visualContent}</span>
                            </div>
                            <div className="text-center">
                                <h3 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
                                    {t(industryData[activeIndustry].titleKey)} <span className="text-gradient">{t('ind.solutionSuffix')}</span>
                                </h3>
                                <p className="text-lg text-gray-600 dark:text-smart-silver/80 max-w-md">
                                    {t(industryData[activeIndustry].contentKey)}
                                </p>
                            </div>
                        </div>

                        {/* Right Column - Features List */}
                        <div>
                            <h4 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">{t('ind.keyFeatures')}</h4>
                            <div className="grid md:grid-cols-2 gap-4">
                                {industryData[activeIndustry].featureKeys.map((featureKey, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start space-x-3 p-4 bg-gray-100 dark:bg-white/5 rounded-lg hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                                    >
                                        <div className="w-6 h-6 bg-smart-teal/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                            <span className="text-smart-teal text-xs">✓</span>
                                        </div>
                                        <span className="text-gray-700 dark:text-smart-silver/80 text-sm">{t(featureKey)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

