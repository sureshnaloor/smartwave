'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from './ThemeToggle';
import AuthButton from './AuthButton';
import Avatar from './Avatar';
import Navigation from './Navigation';
import NotificationBell from './NotificationBell';
import LanguageToggle from './LanguageToggle';
import Logo from './Logo';
import { useLanguage } from '@/context/LanguageContext';
import {
  Menu, X, DollarSign, ShoppingBag,
  BookOpen, IdCard, Globe, LayoutDashboard,
  ExternalLink, ChevronDown, Bell, Ticket, BarChart3
} from 'lucide-react';
import AboutDropdown from './AboutDropdown';
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { status, data: session } = useSession();
  const { itemCount } = useCart();
  const { t } = useLanguage();
  const pathname = usePathname();
  const isAuthenticated = status === 'authenticated';
  const isCorporateEmployee = (session?.user as { role?: string })?.role === 'employee';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: t('nav.pricing'), href: isAuthenticated ? '/profile?section=pricing' : '/#pricing', icon: DollarSign, show: !isCorporateEmployee },
    { name: t('nav.passes'), href: '/passes', icon: Ticket, show: isAuthenticated },
    { name: t('nav.editProfile'), href: '/myprofile', icon: IdCard, show: isAuthenticated },
    { name: t('nav.analytics'), href: '/analytics', icon: BarChart3, show: isAuthenticated },
    { name: t('nav.guideMe'), href: '/guide-me', icon: BookOpen, show: isAuthenticated && !isCorporateEmployee },
  ];

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 pointer-events-none px-3 sm:px-4 ${isScrolled ? 'pt-3' : 'pt-4'}`}>
        <nav className={`
          mx-auto max-w-7xl w-full pointer-events-auto
          transition-all duration-300 ease-in-out
          ${isScrolled
            ? 'bg-white/85 dark:bg-slate-950/80 backdrop-blur-xl shadow-[0_8px_28px_rgba(15,23,42,0.10)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.45)] border border-slate-200/80 dark:border-white/10 py-1.5'
            : 'bg-white/75 dark:bg-slate-950/70 backdrop-blur-xl shadow-[0_4px_20px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)] border border-slate-200/70 dark:border-white/10 py-2'
          }
          rounded-full px-3.5 lg:px-5 flex items-center justify-between gap-2
        `}>
          {/* Logo + Primary Navigation */}
          <div className="flex items-center gap-3 xl:gap-5 min-w-0">
            <Logo size={28} className="shrink-0" />

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
              {navLinks.filter(link => link.show).map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`
                      group relative flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full
                      text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap shrink-0
                      transition-all duration-200
                      ${isActive
                        ? 'text-teal-700 dark:text-teal-300 ring-1 ring-smart-teal/30'
                        : 'text-slate-500 dark:text-slate-300/85 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.07]'
                      }
                    `}
                  >
                    <link.icon
                      className={`h-3.5 w-3.5 shrink-0 stroke-[1.75] transition-colors ${
                        isActive
                          ? 'text-teal-600 dark:text-teal-300'
                          : 'text-slate-400 dark:text-slate-400/90 group-hover:text-smart-teal'
                      }`}
                    />
                    <span>{link.name}</span>
                    {isActive && (
                      <motion.div
                        layoutId="nav-active"
                        className="absolute inset-0 bg-smart-teal/15 dark:bg-smart-teal/15 rounded-full -z-10"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                      />
                    )}
                  </Link>
                );
              })}

              <AboutDropdown />
            </div>
          </div>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 xl:gap-2 shrink-0">
            {isAuthenticated && itemCount > 0 && !isCorporateEmployee && (
              <Link
                href="/cart"
                className="inline-flex items-center gap-1.5 h-8 px-2.5 xl:px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 bg-smart-teal/15 hover:bg-smart-teal/25 text-teal-700 dark:text-teal-300 border border-smart-teal/30 transition-colors"
                title={`Checkout (${itemCount})`}
              >
                <ShoppingBag className="h-3.5 w-3.5 stroke-[1.75] shrink-0" />
                <span className="hidden xl:inline">Checkout</span>
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-smart-teal/25 dark:bg-smart-teal/30 text-[11px] font-semibold text-teal-800 dark:text-teal-200">
                  {itemCount}
                </span>
              </Link>
            )}

            <div className="hidden md:flex items-center gap-1.5 xl:gap-2 border-l border-slate-200/80 dark:border-white/10 pl-2 xl:pl-2.5 shrink-0">
              <NotificationBell />
              <LanguageToggle />
              <ThemeToggle />
              <Avatar />
              <AuthButton />
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-slate-500 dark:text-slate-300 shrink-0"
              aria-label="Toggle navigation menu"
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Navigation Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />
            <div className="absolute top-24 left-4 right-4 bg-white dark:bg-zinc-900 rounded-[2rem] p-6 shadow-2xl border border-gray-200 dark:border-white/10">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-gray-400 px-4">Navigation</span>
                  {navLinks.filter(link => link.show).map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      className={`
                        flex items-center gap-4 p-4 rounded-2xl transition-all
                        ${pathname === link.href
                          ? 'bg-smart-teal/10 text-smart-teal font-bold'
                          : 'hover:bg-gray-50 dark:hover:bg-white/5 text-gray-600 dark:text-gray-300'
                        }
                      `}
                    >
                      <link.icon className="h-4 w-4 text-slate-400" />
                      <span className="text-base font-medium">{link.name}</span>
                    </Link>
                  ))}
                  <div className="px-2 pt-1">
                    <AboutDropdown />
                  </div>
                </div>

                <div className="border-t border-gray-100 dark:border-white/5 pt-6">
                  <div className="flex items-center justify-between px-4">
                    <div className="flex items-center gap-3">
                      <Avatar />
                      <div className="flex flex-col">
                        <span className="text-sm font-bold dark:text-white">Account</span>
                        <AuthButton />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <LanguageToggle />
                      <ThemeToggle />
                    </div>
                  </div>
                </div>

                {!isCorporateEmployee && (
                  <Link href="/cart" onClick={() => setIsMenuOpen(false)}>
                    <Button className="sw-btn-primary w-full h-14">
                      Cart ({itemCount})
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}