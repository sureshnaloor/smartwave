"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  Crown,
  Download,
  Eye,
  FileText,
  Handshake,
  Lock,
  MapPin,
  RefreshCw,
  Search,
  Ticket,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import LoadingSpinner from "@/components/LoadingSpinner";
import {
  CompanyBreakdownChart,
  EngagementTrendChart,
  IndustryBreakdownChart,
} from "@/components/analytics/AnalyticsCharts";
import type {
  AnalyticsGranularity,
  AnalyticsRange,
  AnalyticsResponsePayload,
  AnalyticsEventType,
} from "@/lib/analytics";
import type { DigitalAccessState } from "@/lib/digital-access";

type ApiResponse =
  | AnalyticsResponsePayload
  | {
      locked: true;
      access: DigitalAccessState;
    };

const GRANULARITY_OPTIONS: { value: AnalyticsGranularity; label: string; defaultRange: AnalyticsRange }[] = [
  { value: "daily", label: "Daily", defaultRange: "30d" },
  { value: "weekly", label: "Weekly", defaultRange: "90d" },
  { value: "monthly", label: "Monthly", defaultRange: "12m" },
];

const RANGE_OPTIONS: { value: AnalyticsRange; label: string }[] = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
  { value: "12m", label: "12M" },
  { value: "all", label: "All" },
];

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function TrendBadge({ pct }: { pct: number | null }) {
  if (pct === null) return null;
  const positive = pct >= 0;
  return (
    <span
      className={[
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold",
        positive
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
          : "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300",
      ].join(" ")}
    >
      {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {positive ? `+${pct}%` : `${pct}%`}
    </span>
  );
}

function eventLabel(type: AnalyticsEventType, walletPlatform: "apple" | "google" | null): string {
  switch (type) {
    case "profile_visit":
      return "Visited Digital Profile";
    case "resume_visit":
      return "Visited Resume & Achievements";
    case "wallet_add":
      return walletPlatform === "apple"
        ? "Added to Apple Wallet"
        : walletPlatform === "google"
          ? "Added to Google Wallet"
          : "Added to Wallet";
    case "vcard_download":
      return "Downloaded vCard";
  }
}

export default function AnalyticsDashboard() {
  const [granularity, setGranularity] = useState<AnalyticsGranularity>("daily");
  const [range, setRange] = useState<AnalyticsRange>("30d");
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mutuals filters
  const [mutualQuery, setMutualQuery] = useState("");
  const [eventsOnly, setEventsOnly] = useState(false);

  const loadAnalytics = useCallback(
    async (g: AnalyticsGranularity, r: AnalyticsRange, silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/analytics?granularity=${g}&range=${r}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          throw new Error("Could not load analytics");
        }
        const json = (await res.json()) as ApiResponse;
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load analytics");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadAnalytics(granularity, range);
  }, [granularity, range, loadAnalytics]);

  const handleGranularityChange = (next: AnalyticsGranularity) => {
    setGranularity(next);
    const preset = GRANULARITY_OPTIONS.find((o) => o.value === next);
    if (preset) setRange(preset.defaultRange);
  };

  const filteredMutuals = useMemo(() => {
    if (!data || data.locked) return [];
    const q = mutualQuery.trim().toLowerCase();
    return data.mutuals.filter((m) => {
      if (eventsOnly && !m.event) return false;
      if (!q) return true;
      return (
        m.partnerName.toLowerCase().includes(q) ||
        m.partnerCompany.toLowerCase().includes(q) ||
        m.partnerIndustry.toLowerCase().includes(q) ||
        m.partnerTitle.toLowerCase().includes(q) ||
        (m.event?.name.toLowerCase().includes(q) ?? false) ||
        (m.event?.location.toLowerCase().includes(q) ?? false)
      );
    });
  }, [data, mutualQuery, eventsOnly]);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-6xl items-center justify-center px-4">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900/60 dark:bg-red-950/30">
          <p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => loadAnalytics(granularity, range)}
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  // --- Paid Membership Gate for Free / Trial Users ---
  if (!data || data.locked) {
    const access = data && data.locked ? data.access : null;
    const graceEnd = access?.resumeGraceEndsAt ? formatDate(access.resumeGraceEndsAt) : "";

    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-10">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="border-b border-slate-200 bg-gradient-to-r from-smart-teal/10 via-sky-500/10 to-violet-500/10 p-6 sm:p-8 dark:border-slate-800">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200">
              <Crown className="h-3.5 w-3.5 text-amber-500" />
              Paid Membership Feature
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Unlock Your SmartWave Analytics
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Visits to your digital profile, wallet additions, and Resume &amp; Accomplishments
              views are already being tracked automatically. Viewing your own analytics dashboard is
              available exclusively to <strong>paid SmartWave members</strong>.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button asChild size="default" className="gap-2">
                <Link href="/profile?section=pricing">
                  <Crown className="h-4 w-4" />
                  Upgrade to Paid Membership
                </Link>
              </Button>
              <Button asChild variant="outline" size="default">
                <Link href="/myprofile">Back to My Profile</Link>
              </Button>
            </div>
            {access?.resumePhase === "trial" && (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                You are currently in your 14-day free trial ({access.daysLeft}{" "}
                {access.daysLeft === 1 ? "day" : "days"} left). Upgrade now to unlock analytics and
                keep your Resume &amp; Accomplishments data beyond the 30-day post-trial window
                {graceEnd ? ` (${graceEnd})` : ""}.
              </p>
            )}
          </div>

          <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
            {[
              {
                icon: BarChart3,
                title: "Daily, Weekly & Monthly Trends",
                desc: "Track profile visits, Apple/Google Wallet additions, and Resume & Achievements page views over time.",
              },
              {
                icon: Handshake,
                title: "Mutual Wallet Exchanges & Events",
                desc: "See every mutual contact exchange, exact exchange date, and the event where you met when both held an event pass.",
              },
              {
                icon: Building2,
                title: "Visitor Companies & Industries",
                desc: "Discover which companies and industries are viewing your digital card and resume.",
              },
              {
                icon: Lock,
                title: "Instant Historical Unlock",
                desc: "All visits from free, trial, and paid users are already being captured — your history appears as soon as you upgrade.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-smart-teal/15 text-smart-teal">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h2>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const { summary, trend, companies, industries, mutuals, recentActivity } = data;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8">
      {/* Header & Timeframe Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            <BarChart3 className="h-6 w-6 text-smart-teal" />
            Profile Analytics
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Track digital profile views, wallet adds, Resume &amp; Achievements engagement, mutual
            contact exchanges, and visitor company/industry insights.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Granularity Toggle */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#0f172a]">
            {GRANULARITY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleGranularityChange(opt.value)}
                className={[
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                  granularity === opt.value
                    ? "bg-smart-teal text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white",
                ].join(" ")}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Date Range Pills */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#0f172a]">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRange(opt.value)}
                className={[
                  "rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                  range === opt.value
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white",
                ].join(" ")}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => loadAnalytics(granularity, range, true)}
            disabled={refreshing}
            className="h-9 gap-1.5 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Profile Visits
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-300">
              <Eye className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">
              {summary.profileVisits.toLocaleString()}
            </span>
            <TrendBadge pct={summary.profileVisitsChangePct} />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {summary.uniqueProfileVisitors.toLocaleString()} unique · All-time:{" "}
            {summary.allTime.profileVisits.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Added to Wallet
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">
              {summary.walletAdds.toLocaleString()}
            </span>
            <TrendBadge pct={summary.walletAddsChangePct} />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Apple: {summary.appleWalletAdds} · Google: {summary.googleWalletAdds} · vCard:{" "}
            {summary.vcardDownloads}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Resume &amp; Achievements
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-300">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">
              {summary.resumeVisits.toLocaleString()}
            </span>
            <TrendBadge pct={summary.resumeVisitsChangePct} />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {summary.uniqueResumeVisitors.toLocaleString()} unique · All-time:{" "}
            {summary.allTime.resumeVisits.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Mutual Exchanges
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300">
              <Handshake className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">
              {summary.mutualCount.toLocaleString()}
            </span>
            {summary.mutualsAtEvents > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                <Ticket className="h-3 w-3" />
                {summary.mutualsAtEvents} at events
              </span>
            )}
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Mutual wallet card exchanges
          </p>
        </div>
      </div>

      {/* Multi-series Trend Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Engagement Trend ({granularity.charAt(0).toUpperCase() + granularity.slice(1)})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Profile visits, wallet additions, and Resume &amp; Achievements visits over time
            </p>
          </div>
        </div>
        <EngagementTrendChart data={trend} />
      </div>

      {/* Visitor Companies & Industries */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Companies */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                <Building2 className="h-4 w-4 text-smart-teal" />
                Visitor Companies
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Organizations of signed-in SmartWave visitors
              </p>
            </div>
            {data.unidentifiedCompanyVisits > 0 && (
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                +{data.unidentifiedCompanyVisits} guest / unlisted
              </span>
            )}
          </div>

          {companies.length === 0 ? (
            <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 text-center dark:border-slate-800">
              <Building2 className="h-7 w-7 text-slate-300 dark:text-slate-600" />
              <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                No identified company visits in this timeframe yet.
              </p>
            </div>
          ) : (
            <>
              <CompanyBreakdownChart data={companies} />
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="py-2 font-medium">Company</th>
                      <th className="py-2 text-right font-medium">Unique</th>
                      <th className="py-2 text-right font-medium">Profile</th>
                      <th className="py-2 text-right font-medium">Resume</th>
                      <th className="py-2 text-right font-medium">Wallet</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {companies.map((c) => (
                      <tr key={c.company}>
                        <td className="py-2 font-medium text-slate-900 dark:text-slate-100">
                          {c.company}
                        </td>
                        <td className="py-2 text-right text-slate-600 dark:text-slate-300">
                          {c.uniqueVisitors}
                        </td>
                        <td className="py-2 text-right text-slate-600 dark:text-slate-300">
                          {c.profileVisits}
                        </td>
                        <td className="py-2 text-right text-slate-600 dark:text-slate-300">
                          {c.resumeVisits}
                        </td>
                        <td className="py-2 text-right font-medium text-blue-600 dark:text-blue-400">
                          {c.walletAdds}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Industries */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                <Briefcase className="h-4 w-4 text-violet-500" />
                Visitor Industries
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Industry breakdown from visiting users&apos; profiles
              </p>
            </div>
            {data.unspecifiedIndustryVisits > 0 && (
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                +{data.unspecifiedIndustryVisits} unspecified
              </span>
            )}
          </div>

          {industries.length === 0 ? (
            <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 text-center dark:border-slate-800">
              <Briefcase className="h-7 w-7 text-slate-300 dark:text-slate-600" />
              <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                No industry data recorded in this timeframe yet.
              </p>
            </div>
          ) : (
            <>
              <IndustryBreakdownChart data={industries} />
              <div className="mt-4 space-y-2.5">
                {industries.map((item) => (
                  <div key={item.industry} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {item.industry}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {item.visits} ({item.sharePct}%) · {item.uniqueVisitors} unique
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-smart-teal to-violet-500"
                        style={{ width: `${Math.max(4, item.sharePct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mutual Wallet Exchanges */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <Handshake className="h-4 w-4 text-amber-500" />
              Mutual Contact Exchanges ({mutuals.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Users where both of you added each other&apos;s SmartWave card to Apple or Google
              Wallet — automatically tagged with the event when both held the event pass on that
              date.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                value={mutualQuery}
                onChange={(e) => setMutualQuery(e.target.value)}
                placeholder="Search name, company, event..."
                className="h-8 w-52 pl-8 text-xs"
              />
            </div>
            <button
              type="button"
              onClick={() => setEventsOnly((v) => !v)}
              className={[
                "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors",
                eventsOnly
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-200"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800",
              ].join(" ")}
            >
              <Ticket className="h-3.5 w-3.5" />
              Events only
            </button>
          </div>
        </div>

        {filteredMutuals.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center dark:border-slate-800">
            <Users className="h-8 w-8 text-slate-300 dark:text-slate-600" />
            <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              {mutuals.length === 0
                ? "No mutual wallet exchanges yet"
                : "No mutuals match your filter"}
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
              When you add another SmartWave member&apos;s card to your wallet and they add yours,
              the mutual exchange appears here with the date and matching event pass.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredMutuals.map((m) => (
              <div
                key={m.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {m.partnerPhoto ? (
                      <Image
                        src={m.partnerPhoto}
                        alt=""
                        width={42}
                        height={42}
                        className="h-10 w-10 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-smart-teal/15 text-sm font-semibold text-smart-teal">
                        {m.partnerName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      {m.partnerShortUrl ? (
                        <Link
                          href={`/publicprofile/${m.partnerShortUrl}`}
                          className="block truncate text-sm font-semibold text-slate-900 hover:text-smart-teal dark:text-white"
                        >
                          {m.partnerName}
                        </Link>
                      ) : (
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {m.partnerName}
                        </p>
                      )}
                      <p className="truncate text-xs text-slate-600 dark:text-slate-300">
                        {[m.partnerTitle, m.partnerCompany].filter(Boolean).join(" · ") ||
                          m.partnerEmail}
                      </p>
                      {m.partnerIndustry && (
                        <span className="mt-1 inline-block rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {m.partnerIndustry}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      {formatDate(m.exchangedAt)}
                    </span>
                  </div>
                </div>

                {m.event ? (
                  <div className="flex flex-wrap items-center gap-2 rounded-lg border border-indigo-200/80 bg-indigo-50/80 px-3 py-2 text-xs text-indigo-900 dark:border-indigo-900/70 dark:bg-indigo-950/50 dark:text-indigo-200">
                    <Ticket className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                    <span className="font-semibold">{m.event.name}</span>
                    {m.event.location && (
                      <span className="inline-flex items-center gap-1 text-[11px] opacity-85">
                        <MapPin className="h-3 w-3" />
                        {m.event.location}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Direct wallet exchange ·{" "}
                    {[
                      m.yourWalletPlatform ? `You: ${m.yourWalletPlatform}` : null,
                      m.theirWalletPlatform ? `Them: ${m.theirWalletPlatform}` : null,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Wallet"}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Visitor Activity */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
          Recent Activity
        </h2>
        {recentActivity.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
            No activity recorded in this timeframe yet. Share your digital card or QR code to start
            seeing visits and wallet adds here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 font-medium">Visitor</th>
                  <th className="py-2 font-medium">Action</th>
                  <th className="py-2 font-medium">Company</th>
                  <th className="py-2 font-medium">Industry</th>
                  <th className="py-2 text-right font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {recentActivity.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2">
                        {item.visitorPhoto ? (
                          <Image
                            src={item.visitorPhoto}
                            alt=""
                            width={24}
                            height={24}
                            className="h-6 w-6 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {item.visitorName.slice(0, 1).toUpperCase()}
                          </div>
                        )}
                        <div>
                          {item.visitorShortUrl ? (
                            <Link
                              href={`/publicprofile/${item.visitorShortUrl}`}
                              className="font-medium text-slate-900 hover:text-smart-teal dark:text-slate-100"
                            >
                              {item.visitorName}
                            </Link>
                          ) : (
                            <span className="font-medium text-slate-900 dark:text-slate-100">
                              {item.visitorName}
                            </span>
                          )}
                          {item.visitorTitle && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {item.visitorTitle}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {item.eventType === "wallet_add" && <Wallet className="h-3 w-3 text-blue-500" />}
                        {item.eventType === "profile_visit" && <Eye className="h-3 w-3 text-teal-500" />}
                        {item.eventType === "resume_visit" && <FileText className="h-3 w-3 text-violet-500" />}
                        {item.eventType === "vcard_download" && <Download className="h-3 w-3 text-amber-500" />}
                        {eventLabel(item.eventType, item.walletPlatform)}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">
                      {item.visitorCompany || "—"}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">
                      {item.visitorIndustry || "—"}
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {formatDateTime(item.createdAt)}
                      {item.country ? ` · ${item.country}` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
