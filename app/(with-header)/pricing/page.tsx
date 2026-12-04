"use client"

import { useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import LoadingSpinner from "@/components/LoadingSpinner"

export default function PricingPage() {
  const { status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "loading") return
    if (status === "authenticated") {
      router.replace("/profile?section=pricing")
      return
    }
    router.replace("/#pricing")
  }, [status, router])

  return <LoadingSpinner />
}
