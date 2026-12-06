import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import AnalyticsDashboard from "@/components/analytics/AnalyticsDashboard";

export const metadata: Metadata = {
  title: "Analytics | SmartWave",
  description:
    "View profile visits, Apple/Google Wallet adds, Resume & Achievements views, mutual exchanges, and visitor company & industry insights.",
};

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    redirect("/auth/signin?callbackUrl=/analytics");
  }

  return <AnalyticsDashboard />;
}
