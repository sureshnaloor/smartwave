'use client';

import Link from 'next/link';
import { Nfc, QrCode, Wallet, BarChart3, ShieldCheck } from 'lucide-react';
import Logo, { LogoMark } from '@/components/Logo';

const FEATURES = [
  {
    icon: Nfc,
    title: 'Tap-to-share NFC smart cards',
    description: 'Share your full profile with a single tap — no app needed on their phone.',
  },
  {
    icon: QrCode,
    title: 'QR codes & smart links',
    description: 'Connect instantly in person or online with a scan or a link.',
  },
  {
    icon: Wallet,
    title: 'Apple & Google Wallet passes',
    description: 'Your digital card lives in their wallet, always one glance away.',
  },
  {
    icon: BarChart3,
    title: 'Analytics that matter',
    description: 'Track views, taps and engagement across every card you share.',
  },
];

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export default function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr] bg-gray-50 dark:bg-[#0a0a0a]">
      {/* ── Left: brand panel (always dark) ── */}
      <aside className="auth-brand-panel relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#0a0a0a] p-12 xl:p-16">
        {/* Aurora glows */}
        <div className="pointer-events-none absolute inset-0">
          <div className="animate-aurora-blob-1 absolute -top-32 -left-32 h-[28rem] w-[28rem] rounded-full bg-[#00b4d8]/15 blur-3xl" />
          <div className="animate-aurora-blob-2 absolute top-1/3 -right-32 h-[24rem] w-[24rem] rounded-full bg-[#00f5d4]/10 blur-3xl" />
          <div className="animate-aurora-blob-3 absolute -bottom-32 left-1/4 h-[24rem] w-[24rem] rounded-full bg-[#b87333]/10 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
              backgroundSize: '56px 56px',
            }}
          />
        </div>

        {/* Logo */}
        <Link href="/" className="relative z-10 group flex w-fit items-center gap-3" dir="ltr">
          <div className="transition-transform duration-300 group-hover:scale-110">
            <LogoMark size={44} />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">SmartWave</span>
        </Link>

        {/* Headline + features */}
        <div className="relative z-10 max-w-xl space-y-10">
          <div className="space-y-4">
            <h1 className="text-4xl xl:text-5xl font-bold leading-[1.15] text-white">
              Your professional identity,{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #00b4d8 0%, #00f5d4 55%, #b87333 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                one tap away.
              </span>
            </h1>
            <p className="text-lg leading-relaxed text-[#94a3b8]">
              Create a stunning digital business card, share it instantly, and leave a
              lasting impression everywhere you network.
            </p>
          </div>

          <ul className="space-y-5">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="flex items-start gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-[#00b4d8]/25 bg-[#00b4d8]/10">
                  <feature.icon className="h-5 w-5 text-[#00b4d8]" />
                </div>
                <div>
                  <p className="font-semibold text-white">{feature.title}</p>
                  <p className="text-sm leading-relaxed text-[#94a3b8]">{feature.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer trust line */}
        <div className="relative z-10 flex items-center gap-3 text-sm text-[#64748b]">
          <ShieldCheck className="h-4 w-4 text-[#00f5d4]" />
          <span>Trusted by modern professionals and teams worldwide</span>
        </div>
      </aside>

      {/* ── Right: form panel ── */}
      <main className="flex items-center justify-center px-4 py-10 sm:px-8 lg:py-12">
        <div className="w-full max-w-md">
          {/* Mobile-only brand header */}
          <div className="mb-8 flex flex-col items-center gap-3 lg:hidden">
            <Logo size={32} />
            <p className="text-center text-sm text-gray-500 dark:text-gray-400">
              Your professional identity, one tap away.
            </p>
          </div>

          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
              {title}
            </h2>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
          </div>

          {children}
        </div>
      </main>
    </div>
  );
}
