"use client"

import { useEffect, useState } from "react"
import { PricingTable, defaultPricingTable, mergePricing } from "@/lib/pricing"

// Module-level cache so multiple components share a single fetch.
let cachedPromise: Promise<PricingTable> | null = null

async function loadPricing(): Promise<PricingTable> {
  try {
    const res = await fetch("/api/pricing", { cache: "no-store" })
    if (!res.ok) return defaultPricingTable()
    const data = await res.json()
    return mergePricing(data?.rates)
  } catch {
    return defaultPricingTable()
  }
}

export function fetchPricingTable(): Promise<PricingTable> {
  if (!cachedPromise) cachedPromise = loadPricing()
  return cachedPromise
}

/**
 * Returns the live (admin-managed) pricing table, merged over defaults.
 * `null` while loading — callers should fall back to currencyConfig defaults.
 */
export function usePricingRates(): PricingTable | null {
  const [table, setTable] = useState<PricingTable | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchPricingTable().then((t) => {
      if (!cancelled) setTable(t)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return table
}
