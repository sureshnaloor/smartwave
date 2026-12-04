'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Twitter, Instagram, Linkedin,
  Github, Mail, MapPin, Phone,
  ArrowUpRight
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/context/LanguageContext';
import Logo from '@/components/Logo';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { t } = useLanguage();
  const { status } = useSession();
  const pricingHref = status === 'authenticated' ? '/profile?section=pricing' : '/#pricing';

  const footerLinks = [
    {
      title: t('footer.platform'),
      links: [
        { name: t('footer.link.pricing'), href: pricingHref },
        { name: t('footer.link.digitalProfile'), href: '/myprofile' },
        { name: t('footer.link.guideMe'), href: '/guide-me' },
      ]
    },
    {
      title: t('footer.company'),
      links: [
        { name: t('footer.link.about'), href: '/about-smartwave' },
        { name: t('footer.link.contact'), href: '/contact-us' },
        { name: t('footer.link.terms'), href: '/terms' },
        { name: t('footer.link.privacy'), href: '/privacy' },
      ]
    },
    {
      title: t('footer.support'),
      links: [
        { name: t('footer.link.help'), href: '#' },
        { name: t('footer.link.docs'), href: '#' },
        { name: t('footer.link.apiStatus'), href: '#' },
        { name: t('footer.link.customOrders'), href: '/contact-us' },
      ]
    }
  ];

  const socialLinks = [
    { icon: Twitter, href: '#' },
    { icon: Instagram, href: '#' },
    { icon: Linkedin, href: '#' },
    { icon: Github, href: '#' },
  ];

  return (
    <footer className="relative bg-white dark:bg-zinc-950 border-t border-gray-100 dark:border-white/5 pt-24 pb-12 overflow-hidden">
      {/* Decorative Background Element */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-px bg-gradient-to-r from-transparent via-smart-teal to-transparent opacity-30" />
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-smart-teal/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 mb-20">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Logo size={32} className="mb-6 [&_span:last-child]:text-2xl" />
            <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm leading-relaxed">
              {t('footer.tagline')}
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social, idx) => (
                <Link
                  key={idx}
                  href={social.href}
                  className="p-3 rounded-full bg-gray-50 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-smart-teal hover:text-white transition-all duration-300"
                >
                  <social.icon className="h-5 w-5" />
                </Link>
              ))}
            </div>
          </div>

          {/* Links Columns */}
          {footerLinks.map((section, idx) => (section.title && (
            <div key={idx} className="lg:col-span-1">
              <h4 className="text-gray-900 dark:text-white font-bold mb-6 tracking-wide uppercase text-xs">
                {section.title}
              </h4>
              <ul className="space-y-4">
                {section.links.map((link, lIdx) => (
                  <li key={lIdx}>
                    <Link
                      href={link.href}
                      className="group flex items-center text-gray-500 dark:text-gray-400 hover:text-smart-teal dark:hover:text-smart-teal transition-colors duration-200"
                    >
                      <span className="text-sm font-medium">{link.name}</span>
                      <ArrowUpRight className="h-3 w-3 ml-1 rtl:ml-0 rtl:mr-1 rtl:-scale-x-100 opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )))}

          {/* Contact Column */}
          <div className="lg:col-span-1 min-w-[180px]">
            <h4 className="text-gray-900 dark:text-white font-bold mb-6 tracking-wide uppercase text-xs">
              {t('footer.stayConnected')}
            </h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-smart-teal mt-0.5" />
                <div>
                  <p className="text-xs text-gray-400 mb-1 font-semibold uppercase tracking-tighter">{t('footer.emailUs')}</p>
                  <a href="mailto:smart@smartwave.name" className="text-sm text-gray-600 dark:text-gray-300 hover:text-smart-teal transition-colors">
                    smart@smartwave.name
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-smart-amber mt-0.5" />
                <div>
                  <p className="text-xs text-gray-400 mb-1 font-semibold uppercase tracking-tighter">{t('footer.location')}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    xBeyond LLP<br />{t('footer.globalPresence')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-12 border-t border-gray-100 dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-sm text-gray-500 dark:text-gray-500 flex items-center gap-2">
            <span>© {currentYear} SmartWave Cards.</span>
            <span className="hidden md:block w-1 h-1 bg-gray-300 dark:bg-gray-700 rounded-full" />
            <span className="flex items-center gap-1">
              {t('footer.craftedBy')} <span className="text-smart-teal font-bold tracking-tight">xBeyond LLP</span>
            </span>
          </div>

          <div className="flex gap-8 text-xs font-semibold uppercase tracking-widest text-gray-400">
            <Link href="/privacy" className="hover:text-smart-teal transition-colors">{t('footer.bottom.privacy')}</Link>
            <Link href="/terms" className="hover:text-smart-teal transition-colors">{t('footer.bottom.terms')}</Link>
            <Link href="/contact" className="hover:text-smart-teal transition-colors">{t('footer.bottom.contact')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;