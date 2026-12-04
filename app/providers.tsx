'use client';

import { ThemeProvider } from '@/context/ThemeContext';
import { CountryProvider } from '@/context/CountryContext';
import { LanguageProvider } from '@/context/LanguageContext';
import SessionProviderWrapper from './SessionProviderWrapper';
import { Toaster } from 'sonner';
import { CartProvider } from '@/context/CartContext';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProviderWrapper>
      <ThemeProvider>
        <CountryProvider>
          <CartProvider>
            <LanguageProvider>
              {children}
              <Toaster richColors position="top-center" />
            </LanguageProvider>
          </CartProvider>
        </CountryProvider>
      </ThemeProvider>
    </SessionProviderWrapper>
  );
}