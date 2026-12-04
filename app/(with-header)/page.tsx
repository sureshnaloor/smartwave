'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Smartphone, Palette, QrCode, ShieldCheck, BarChart, Leaf } from "lucide-react";
import DemoHero from '@/components/demo/DemoHero';
import CardCustomizer from '@/components/demo/CardCustomizer';
import MarketGrowth from '@/components/demo/MarketGrowth';
import SocialProof from '@/components/demo/SocialProof';
import DemoPricing from '@/components/demo/DemoPricing';
import WalletDemo from '@/components/demo/WalletDemo';
import IOSWalletDemo from '@/components/IOSWalletDemo';
import PhoneDemo from '@/components/PhoneDemo';
import IndustryUseCases from '@/components/IndustryUseCases';
import ROICalculator from '@/components/ROICalculator';
import Processflow from '@/components/landing/Processflow';
import Sustainability from '@/components/landing/Sustainability';
import Testimonials from '@/components/landing/Testimonials';
import WhoFor from '@/components/landing/WhoFor';
import TrustSecurity from '@/components/landing/TrustSecurity';
import Footer from '@/components/Footer';
import AuroraBackground from '@/components/ui/AuroraBackground';
import { useLanguage } from '@/context/LanguageContext';

export default function HomePage() {
  const { t } = useLanguage();
  const { status } = useSession();
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Scroll to customizer function
    (window as any).scrollToCustomizer = () => {
      const element = document.getElementById('customizer');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    };

    // Play demo function
    (window as any).playDemo = () => {
      console.log('Play demo clicked');
    };

    // Contact sales function
    (window as any).contactSales = () => {
      window.location.href = '/contact-us';
    };

    return () => {
      delete (window as any).scrollToCustomizer;
      delete (window as any).playDemo;
      delete (window as any).contactSales;
    };
  }, []);

  useEffect(() => {
    if (status !== 'unauthenticated' || window.location.hash !== '#pricing') return;
    const timer = window.setTimeout(() => {
      document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);
    return () => window.clearTimeout(timer);
  }, [status]);

  return (
    <div className="min-h-screen">
      {/* Hero Section - Using DemoHero for better visual impact */}
      <DemoHero />

      {/* Card Customizer */}
      <CardCustomizer />

      {/* Process Flow - How it works */}
      <Processflow />

      {/* Wallet Integration Section */}
      <section id="wallet" className="py-20 bg-gradient-to-b from-gray-50 to-white dark:from-black dark:to-smart-charcoal">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6 text-gray-900 dark:text-white">
              {t('wallet.title1')} <span className="text-gradient">{t('wallet.title2')}</span>
              <br />
              {t('wallet.title3')}
            </h2>
            <p className="text-xl text-gray-600 dark:text-smart-silver/80 max-w-3xl mx-auto">
              {t('wallet.subtitle')}
            </p>
          </div>

          {/* Two Column Layout: iOS Wallet Demo (Left) and Integration Steps (Right) */}
          <div className="grid lg:grid-cols-2 gap-12 items-start mb-20">
            {/* Left Column: iOS Wallet Demo */}
            <div className="flex justify-center lg:justify-start modern-left">
              <IOSWalletDemo />
            </div>

            {/* Right Column: Integration Steps */}
            <div className="space-y-6">
              <div className="integration-step p-6 rounded-2xl">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-smart-teal/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-smart-teal text-sm">1</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">{t('wallet.step1Title')}</h3>
                    <p className="text-sw-text-secondary mb-4">
                      {t('wallet.step1Desc')}
                    </p>
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => {
                          if (typeof window !== 'undefined' && (window as any).addToWallet) {
                            (window as any).addToWallet();
                          }
                        }}
                        className="sw-btn-primary px-6 py-2 font-semibold"
                      >
                        {t('wallet.addToWallet')}
                      </button>
                      <span className="text-sm text-gray-500 dark:text-smart-silver/60">{t('wallet.compatible')}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="integration-step p-6 rounded-2xl">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-smart-amber/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-smart-amber text-sm">2</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">{t('wallet.step2Title')}</h3>
                    <p className="text-sw-text-secondary mb-4">
                      {t('wallet.step2Desc')}
                    </p>
                    <button
                      onClick={() => {
                        if (typeof window !== 'undefined' && (window as any).simulatePushUpdate) {
                          (window as any).simulatePushUpdate();
                        }
                      }}
                      className="border border-smart-amber/30 hover:border-smart-amber text-smart-amber px-6 py-2 rounded-lg font-semibold transition-colors"
                    >
                      {t('wallet.simulatePush')}
                    </button>
                  </div>
                </div>
              </div>

              <div className="integration-step p-6 rounded-2xl">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-500 text-sm">3</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">{t('wallet.step3Title')}</h3>
                    <p className="text-sw-text-secondary mb-4">
                      {t('wallet.step3Desc')}
                    </p>
                    <div className="flex space-x-2">
                      <span className="px-3 py-1 bg-smart-teal/20 text-smart-teal rounded-full text-sm">
                        {t('wallet.tagBusiness')}
                      </span>
                      <span className="px-3 py-1 bg-smart-amber/20 text-smart-amber rounded-full text-sm">
                        {t('wallet.tagPersonal')}
                      </span>
                      <span className="px-3 py-1 bg-blue-500/20 text-blue-500 rounded-full text-sm">
                        {t('wallet.tagConference')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wallet Demo Component */}


      {/* Features Grid Section */}
      <section id="features" className="py-20 bg-white dark:bg-black relative overflow-hidden">
        <AuroraBackground />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6 text-gray-900 dark:text-white">
              {t('features.title1')}
              <br />
              <span className="text-gradient">{t('features.title2')}</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-smart-silver/80 max-w-3xl mx-auto">
              {t('features.subtitle')}
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
            <div className="sw-card sw-gradient-border sw-glow p-8 rounded-2xl">
              <div className="w-12 h-12 bg-smart-teal/10 rounded-lg flex items-center justify-center mb-6 text-smart-teal">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-heading font-bold mb-4 text-white">{t('features.ios.title')}</h3>
              <p className="text-sw-text-secondary mb-4">
                {t('features.ios.desc')}
              </p>
              <ul className="text-sm text-sw-text-muted space-y-2">
                <li>• {t('features.ios.p1')}</li>
                <li>• {t('features.ios.p2')}</li>
                <li>• {t('features.ios.p3')}</li>
                <li>• {t('features.ios.p4')}</li>
              </ul>
            </div>

            <div className="sw-card sw-gradient-border sw-glow p-8 rounded-2xl">
              <div className="w-12 h-12 bg-smart-teal/10 rounded-lg flex items-center justify-center mb-6 text-smart-teal">
                <Palette className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-heading font-bold mb-4 text-white">{t('features.themes.title')}</h3>
              <p className="text-sw-text-secondary mb-4">
                {t('features.themes.desc')}
              </p>
              <ul className="text-sm text-sw-text-muted space-y-2">
                <li>• {t('features.themes.p1')}</li>
                <li>• {t('features.themes.p2')}</li>
                <li>• {t('features.themes.p3')}</li>
                <li>• {t('features.themes.p4')}</li>
              </ul>
            </div>

            <div className="sw-card sw-gradient-border sw-glow p-8 rounded-2xl">
              <div className="w-12 h-12 bg-smart-teal/10 rounded-lg flex items-center justify-center mb-6 text-smart-teal">
                <QrCode className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-heading font-bold mb-4 text-white">{t('features.qr.title')}</h3>
              <p className="text-sw-text-secondary mb-4">
                {t('features.qr.desc')}
              </p>
              <ul className="text-sm text-sw-text-muted space-y-2">
                <li>• {t('features.qr.p1')}</li>
                <li>• {t('features.qr.p2')}</li>
                <li>• {t('features.qr.p3')}</li>
                <li>• {t('features.qr.p4')}</li>
              </ul>
            </div>

            <div className="sw-card sw-gradient-border sw-glow p-8 rounded-2xl">
              <div className="w-12 h-12 bg-smart-teal/10 rounded-lg flex items-center justify-center mb-6 text-smart-teal">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-heading font-bold mb-4 text-white">{t('features.security.title')}</h3>
              <p className="text-sw-text-secondary mb-4">
                {t('features.security.desc')}
              </p>
              <ul className="text-sm text-sw-text-muted space-y-2">
                <li>• {t('features.security.p1')}</li>
                <li>• {t('features.security.p2')}</li>
                <li>• {t('features.security.p3')}</li>
                <li>• {t('features.security.p4')}</li>
              </ul>
            </div>

            <div className="sw-card sw-gradient-border sw-glow p-8 rounded-2xl">
              <div className="w-12 h-12 bg-smart-teal/10 rounded-lg flex items-center justify-center mb-6 text-smart-teal">
                <BarChart className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-heading font-bold mb-4 text-white">{t('features.analytics.title')}</h3>
              <p className="text-sw-text-secondary mb-4">
                {t('features.analytics.desc')}
              </p>
              <ul className="text-sm text-sw-text-muted space-y-2">
                <li>• {t('features.analytics.p1')}</li>
                <li>• {t('features.analytics.p2')}</li>
                <li>• {t('features.analytics.p3')}</li>
                <li>• {t('features.analytics.p4')}</li>
              </ul>
            </div>

            <div className="sw-card sw-gradient-border sw-glow p-8 rounded-2xl">
              <div className="w-12 h-12 bg-smart-teal/10 rounded-lg flex items-center justify-center mb-6 text-smart-teal">
                <Leaf className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-heading font-bold mb-4 text-white">{t('features.eco.title')}</h3>
              <p className="text-sw-text-secondary mb-4">
                {t('features.eco.desc')}
              </p>
              <ul className="text-sm text-sw-text-muted space-y-2">
                <li>• {t('features.eco.p1')}</li>
                <li>• {t('features.eco.p2')}</li>
                <li>• {t('features.eco.p3')}</li>
                <li>• {t('features.eco.p4')}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Virtual Card Demo */}
      <section className="py-20 bg-gray-50 dark:bg-black">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
                {t('vcd.title1')} <span className="text-gradient">{t('vcd.title2')}</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-smart-silver/80 mb-8">
                {t('vcd.subtitle')}
              </p>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-smart-teal/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-smart-teal text-sm">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">{t('vcd.step1Title')}</h4>
                    <p className="text-gray-600 dark:text-smart-silver/80">
                      {t('vcd.step1Desc')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-smart-teal/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-smart-teal text-sm">2</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">{t('vcd.step2Title')}</h4>
                    <p className="text-gray-600 dark:text-smart-silver/80">
                      {t('vcd.step2Desc')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-smart-teal/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-smart-teal text-sm">3</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">{t('vcd.step3Title')}</h4>
                    <p className="text-gray-600 dark:text-smart-silver/80">
                      {t('vcd.step3Desc')}
                    </p>
                  </div>
                </div>
              </div>

              <button className="sw-btn-primary px-8 py-4 font-semibold">
                {t('vcd.tryDemo')}
              </button>
            </div>

            {/* Phone Demo */}
            <PhoneDemo />
          </div>
        </div>
      </section>

      {/* Industry Use Cases */}
      <IndustryUseCases />

      {/* Who it's for: Individuals & Teams */}
      <WhoFor />

      {/* Market Growth / Enterprise Solutions */}
      <MarketGrowth />

      {/* ROI Calculator */}
      <section className="py-20 bg-gray-50 dark:bg-black">
        <div className="max-w-7xl mx-auto px-6">
          <ROICalculator />
        </div>
      </section>

      {/* Social Proof */}
      <SocialProof />

      {/* Trust & Security */}
      <TrustSecurity />

      {/* Sustainability */}
      <Sustainability />

      {/* Pricing — visitors who are not signed in */}
      {status === 'unauthenticated' && <DemoPricing />}

      {/* Testimonials */}
      <Testimonials />
    </div>
  );
}