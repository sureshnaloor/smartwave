"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import LoadingSpinner from "@/components/LoadingSpinner"

export default function StorePage() {
  const router = useRouter()

  useEffect(() => {
    router.replace("/pricing")
  }, [router])

  return <LoadingSpinner />
}