'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';

export type Country = {
  code: string;
  name: string;
  currency: string;
  flag: string;
};

export const countries = [
  { code: 'IN', name: 'India', currency: 'INR', flag: '🇮🇳' },
  { code: 'SA', name: 'KSA', currency: 'SAR', flag: '🇸🇦' },
  { code: 'US', name: 'USA', currency: 'USD', flag: '🇺🇸' },
  { code: 'AE', name: 'UAE', currency: 'AED', flag: '🇦🇪' },
  { code: 'BH', name: 'Bahrain', currency: 'BHD', flag: '🇧🇭' },
] as const;

const DEFAULT_COUNTRY: Country = {
  code: 'US',
  name: 'United States',
  currency: 'USD',
  flag: '🇺🇸'
};

/** GCC states without their own entry default to KSA (SAR pricing) */
const GCC_FALLBACK_CODES = ['SA', 'AE', 'BH', 'KW', 'OM', 'QA'];

function geoDefaultCountry(): Country {
  if (typeof document === 'undefined') return DEFAULT_COUNTRY;
  const match = document.cookie.match(/(?:^|; )sw-country=([A-Z]{2})(?:;|$)/);
  const code = match?.[1];
  if (!code) return DEFAULT_COUNTRY;
  const known = countries.find((c) => c.code === code);
  if (known) return known;
  if (GCC_FALLBACK_CODES.includes(code)) {
    return countries.find((c) => c.code === 'SA') ?? DEFAULT_COUNTRY;
  }
  return DEFAULT_COUNTRY;
}

type CountryContextType = {
  selectedCountry: Country;
  setCountry: (country: Country) => Promise<void>;
  countries: typeof countries;  // Add countries to the context type
};

const CountryContext = createContext<CountryContextType | undefined>(undefined);

export function CountryProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [selectedCountry, setSelectedCountry] = useState<Country>(DEFAULT_COUNTRY);

  // Anonymous visitors: adopt the geo-detected country (set by middleware) — GCC defaults to SAR
  useEffect(() => {
    if (status !== 'authenticated') {
      setSelectedCountry(geoDefaultCountry());
    }
  }, [status]);

  // Load user's country preference on mount or when auth status changes
  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/user-preferences/country')
        .then(res => res.json())
        .then(data => {
          if (data.country) {
            setSelectedCountry(data.country);
          } else {
            // If no preference is set, fall back to the geo-detected country
            setSelectedCountry(geoDefaultCountry());
          }
        })
        .catch(() => {
          // On error, fall back to the geo-detected country
          setSelectedCountry(geoDefaultCountry());
        });
    }
  }, [status]);

  const setCountry = async (country: Country) => {
    if (status !== 'authenticated') {
      toast.error('Please login to save preferences');
      return;
    }

    try {
      const response = await fetch('/api/user-preferences/country', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country }),
      });

      if (!response.ok) throw new Error('Failed to update country preference');

      setSelectedCountry(country);
      toast.success('Country preference updated');
    } catch (error) {
      toast.error('Failed to update country preference');
    }
  };

  return (
    <CountryContext.Provider value={{ selectedCountry, setCountry, countries }}>
      {children}
    </CountryContext.Provider>
  );
}

export function useCountry() {
  const context = useContext(CountryContext);
  if (context === undefined) {
    throw new Error('useCountry must be used within a CountryProvider');
  }
  return context;
}