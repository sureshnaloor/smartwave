"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Cake,
  Columns2,
  Crown,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  GripVertical,
  HeartHandshake,
  Layers,
  LayoutGrid,
  Lock,
  Maximize2,
  Medal,
  Minimize2,
  Quote,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Trophy,
  UserRound,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AccomplishmentsData, AccomplishmentItem } from "@/lib/accomplishments";
import type {
  CapabilityItem,
  CertificateItem,
  ProfessionalProfile,
  ReferenceItem,
  TimelineItem,
} from "@/lib/professional-profile";
import type { DigitalAccessState } from "@/lib/digital-access";
import {
  defaultResumeLayout,
  normalizeResumeLayout,
  RESUME_SECTION_META,
  RESUME_TEMPLATES,
  type ResumeBlockConfig,
  type ResumeColumn,
  type ResumeLayoutConfig,
  type ResumeSectionId,
  type ResumeTemplate,
} from "@/lib/resume-layout";
import { saveResumeLayout } from "@/app/_actions/accomplishments";

export type ResumePublicIdentity = {
  name: string;
  title: string;
  company: string;
  photo: string;
  companyLogo?: string;
  shorturl: string;
  birthday?: string;
  website?: string;
  youtube?: string;
};

type Props = {
  profile: ResumePublicIdentity;
  accomplishments: AccomplishmentsData;
  professional: ProfessionalProfile;
  initialLayout: ResumeLayoutConfig;
  access: DigitalAccessState;
  isOwner: boolean;
  initialCustomize?: boolean;
};

function formatDateLabel(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatBirthday(raw?: string): string {
  if (!raw?.trim()) return "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function normalizeUrl(raw?: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function mergeTimeline(a: TimelineItem[], b: AccomplishmentItem[]): TimelineItem[] {
  const seen = new Set<string>();
  const out: TimelineItem[] = [];
  for (const item of [...a, ...b]) {
    const key = [item.title, item.subtitle, item.start, item.end].map((v) => v.trim().toLowerCase()).join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function mergeSkills(a: string[], b: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const skill of [...a, ...b]) {
    const trimmed = skill.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(trimmed);
  }
  return out;
}

type SectionVisualTheme = {
  icon: LucideIcon;
  iconWrapClass: string;
  headingClass: string;
  dividerClass: string;
  cardClass: string;
  titleClass: string;
  subtitleClass: string;
  dateBadgeClass: string;
  bodyClass: string;
  linkClass: string;
  timelineSpineClass?: string;
  timelineDotClass?: string;
  useTimeline?: boolean;
};

const RESUME_SECTION_THEMES: Record<ResumeSectionId, SectionVisualTheme> = {
  about: {
    icon: UserRound,
    iconWrapClass:
      "bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:ring-indigo-800/80",
    headingClass:
      "font-display text-sm font-bold tracking-tight text-indigo-800 dark:text-indigo-300",
    dividerClass: "from-indigo-400/60 via-indigo-200/30 to-transparent",
    cardClass:
      "rounded-2xl border border-indigo-200/80 border-l-4 border-l-indigo-500 bg-gradient-to-br from-indigo-50/60 via-white to-white p-5 shadow-sm dark:border-indigo-900/60 dark:border-l-indigo-400 dark:from-indigo-950/30 dark:via-[#121a2b] dark:to-[#121a2b]",
    titleClass: "font-display text-lg font-bold leading-snug text-slate-900 dark:text-white",
    subtitleClass: "font-heading text-xs font-medium text-indigo-700 dark:text-indigo-300",
    dateBadgeClass:
      "inline-flex rounded-full bg-indigo-100/80 px-2.5 py-0.5 font-mono text-[11px] font-medium text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200",
    bodyClass: "font-body text-sm leading-7 text-slate-700 dark:text-slate-200",
    linkClass:
      "inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 font-heading text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200 dark:hover:bg-indigo-900/60",
  },
  skills: {
    icon: Sparkles,
    iconWrapClass:
      "bg-teal-100 text-teal-700 ring-1 ring-teal-200 dark:bg-teal-950/70 dark:text-teal-300 dark:ring-teal-800/80",
    headingClass:
      "font-mono text-xs font-bold uppercase tracking-[0.16em] text-teal-800 dark:text-teal-300",
    dividerClass: "from-teal-400/60 via-teal-200/30 to-transparent",
    cardClass:
      "rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-50/55 via-cyan-50/25 to-white p-4 shadow-sm dark:border-teal-800/60 dark:from-teal-950/30 dark:via-cyan-950/20 dark:to-[#121a2b]",
    titleClass: "font-mono text-xs font-semibold text-teal-900 dark:text-teal-100",
    subtitleClass: "font-body text-xs text-teal-700 dark:text-teal-300",
    dateBadgeClass:
      "inline-flex rounded-full bg-teal-100 px-2.5 py-0.5 font-mono text-[11px] text-teal-800 dark:bg-teal-900/60 dark:text-teal-200",
    bodyClass: "font-body text-xs leading-relaxed text-slate-600 dark:text-slate-300",
    linkClass: "font-mono text-xs font-medium text-teal-700 hover:underline dark:text-teal-300",
  },
  experience: {
    icon: Briefcase,
    iconWrapClass:
      "bg-blue-100 text-blue-700 ring-1 ring-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:ring-blue-800/80",
    headingClass:
      "font-heading text-base font-bold tracking-tight text-blue-800 dark:text-blue-300",
    dividerClass: "from-blue-500/60 via-blue-200/30 to-transparent",
    cardClass:
      "rounded-xl border border-blue-200/75 bg-white p-4 shadow-sm transition hover:border-blue-300 dark:border-blue-900/60 dark:bg-[#121a2b] dark:hover:border-blue-700",
    titleClass: "font-heading text-base font-bold text-slate-900 dark:text-white",
    subtitleClass: "font-heading text-sm font-semibold text-blue-700 dark:text-blue-300",
    dateBadgeClass:
      "inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-blue-700 ring-1 ring-blue-200/80 dark:bg-blue-950/60 dark:text-blue-200 dark:ring-blue-800/70",
    bodyClass: "font-body text-sm leading-relaxed text-slate-600 dark:text-slate-300",
    linkClass:
      "inline-flex items-center gap-1 font-heading text-xs font-semibold text-blue-700 hover:underline dark:text-sky-300",
    useTimeline: true,
    timelineSpineClass: "border-l-2 border-blue-200 pl-4 dark:border-blue-800/80",
    timelineDotClass:
      "bg-blue-600 ring-4 ring-blue-100 dark:bg-blue-400 dark:ring-blue-950",
  },
  projects: {
    icon: FolderKanban,
    iconWrapClass:
      "bg-violet-100 text-violet-700 ring-1 ring-violet-200 dark:bg-violet-950/70 dark:text-violet-300 dark:ring-violet-800/80",
    headingClass:
      "font-display text-sm font-bold uppercase tracking-wider text-violet-800 dark:text-violet-300",
    dividerClass: "from-violet-500/60 via-violet-200/30 to-transparent",
    cardClass:
      "rounded-2xl border border-violet-200/80 border-t-4 border-t-violet-500 bg-gradient-to-b from-violet-50/40 to-white p-4 shadow-sm dark:border-violet-900/60 dark:border-t-violet-400 dark:from-violet-950/25 dark:to-[#121a2b]",
    titleClass: "font-display text-base font-bold text-slate-900 dark:text-white",
    subtitleClass: "font-body text-xs font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300",
    dateBadgeClass:
      "inline-flex rounded-md bg-violet-100/80 px-2 py-0.5 font-mono text-[11px] font-medium text-violet-800 dark:bg-violet-950/70 dark:text-violet-200",
    bodyClass: "font-body text-sm leading-relaxed text-slate-600 dark:text-slate-300",
    linkClass:
      "inline-flex items-center gap-1 rounded-full bg-violet-100/80 px-2.5 py-1 font-display text-xs font-semibold text-violet-800 hover:bg-violet-200/70 dark:bg-violet-950/70 dark:text-violet-200 dark:hover:bg-violet-900/80",
  },
  education: {
    icon: GraduationCap,
    iconWrapClass:
      "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800/80",
    headingClass:
      "font-serif text-base font-bold tracking-normal text-emerald-800 dark:text-emerald-300",
    dividerClass: "from-emerald-500/60 via-emerald-200/30 to-transparent",
    cardClass:
      "rounded-xl border border-emerald-200/80 border-l-4 border-l-emerald-500 bg-emerald-50/35 p-4 shadow-sm dark:border-emerald-900/60 dark:border-l-emerald-400 dark:bg-emerald-950/20",
    titleClass: "font-serif text-base font-bold text-slate-900 dark:text-slate-100",
    subtitleClass: "font-serif text-sm italic text-emerald-800 dark:text-emerald-300",
    dateBadgeClass:
      "inline-flex rounded-full bg-emerald-100/90 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200",
    bodyClass: "font-body text-xs leading-relaxed text-slate-700 dark:text-slate-300",
    linkClass:
      "inline-flex items-center gap-1 font-serif text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-300",
  },
  highlights: {
    icon: Trophy,
    iconWrapClass:
      "bg-amber-100 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-800/80",
    headingClass:
      "font-display text-sm font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300",
    dividerClass: "from-amber-500/60 via-amber-200/30 to-transparent",
    cardClass:
      "rounded-2xl border border-amber-200/90 bg-gradient-to-r from-amber-50/75 via-yellow-50/30 to-white p-4 shadow-sm dark:border-amber-800/60 dark:from-amber-950/30 dark:via-yellow-950/15 dark:to-[#121a2b]",
    titleClass: "font-display text-base font-bold text-amber-950 dark:text-amber-100",
    subtitleClass: "font-heading text-xs font-semibold text-amber-700 dark:text-amber-300",
    dateBadgeClass:
      "inline-flex rounded-full bg-amber-200/70 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-900 dark:bg-amber-900/60 dark:text-amber-200",
    bodyClass: "font-body text-sm leading-relaxed text-slate-700 dark:text-slate-200",
    linkClass:
      "inline-flex items-center gap-1 font-display text-xs font-semibold text-amber-800 hover:underline dark:text-amber-300",
  },
  certificates: {
    icon: Award,
    iconWrapClass:
      "bg-sky-100 text-sky-700 ring-1 ring-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:ring-sky-800/80",
    headingClass:
      "font-heading text-xs font-bold uppercase tracking-[0.14em] text-sky-800 dark:text-sky-300",
    dividerClass: "from-sky-500/60 via-sky-200/30 to-transparent",
    cardClass:
      "rounded-xl border border-sky-200/80 border-l-4 border-l-sky-500 bg-sky-50/30 p-4 shadow-sm dark:border-sky-900/60 dark:border-l-sky-400 dark:bg-sky-950/20",
    titleClass: "font-heading text-sm font-bold text-slate-900 dark:text-slate-100",
    subtitleClass: "font-body text-xs font-medium text-sky-800 dark:text-sky-300",
    dateBadgeClass:
      "inline-flex rounded bg-sky-100/90 px-2 py-0.5 font-mono text-[11px] text-sky-800 dark:bg-sky-950/80 dark:text-sky-200",
    bodyClass: "font-body text-xs leading-relaxed text-slate-600 dark:text-slate-300",
    linkClass:
      "inline-flex items-center gap-1 font-heading text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300",
  },
  companyCertificates: {
    icon: Building2,
    iconWrapClass:
      "bg-cyan-100 text-cyan-800 ring-1 ring-cyan-200 dark:bg-cyan-950/70 dark:text-cyan-300 dark:ring-cyan-800/80",
    headingClass:
      "font-heading text-xs font-bold uppercase tracking-[0.14em] text-cyan-800 dark:text-cyan-300",
    dividerClass: "from-cyan-500/60 via-cyan-200/30 to-transparent",
    cardClass:
      "rounded-xl border border-cyan-200/80 border-l-4 border-l-cyan-600 bg-cyan-50/30 p-4 shadow-sm dark:border-cyan-900/60 dark:border-l-cyan-400 dark:bg-cyan-950/20",
    titleClass: "font-heading text-sm font-bold text-slate-900 dark:text-slate-100",
    subtitleClass: "font-body text-xs font-medium text-cyan-800 dark:text-cyan-300",
    dateBadgeClass:
      "inline-flex rounded bg-cyan-100/90 px-2 py-0.5 font-mono text-[11px] text-cyan-800 dark:bg-cyan-950/80 dark:text-cyan-200",
    bodyClass: "font-body text-xs leading-relaxed text-slate-600 dark:text-slate-300",
    linkClass:
      "inline-flex items-center gap-1 font-heading text-xs font-semibold text-cyan-800 hover:underline dark:text-cyan-300",
  },
  capabilities: {
    icon: Layers,
    iconWrapClass:
      "bg-orange-100 text-orange-700 ring-1 ring-orange-200 dark:bg-orange-950/70 dark:text-orange-300 dark:ring-orange-800/80",
    headingClass:
      "font-display text-sm font-bold tracking-wide text-orange-800 dark:text-orange-300",
    dividerClass: "from-orange-500/60 via-orange-200/30 to-transparent",
    cardClass:
      "rounded-xl border border-orange-200/80 border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50/45 to-white p-4 shadow-sm dark:border-orange-900/60 dark:border-l-orange-400 dark:from-orange-950/25 dark:to-[#121a2b]",
    titleClass: "font-display text-sm font-bold text-orange-950 dark:text-orange-100",
    subtitleClass: "font-body text-xs text-orange-700 dark:text-orange-300",
    dateBadgeClass:
      "inline-flex rounded-full bg-orange-100 px-2 py-0.5 font-mono text-[11px] text-orange-800 dark:bg-orange-950/70 dark:text-orange-200",
    bodyClass: "font-body text-xs leading-relaxed text-slate-700 dark:text-slate-300",
    linkClass:
      "inline-flex items-center gap-1 font-display text-xs font-semibold text-orange-700 hover:underline dark:text-orange-300",
  },
  references: {
    icon: Quote,
    iconWrapClass:
      "bg-rose-100 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:ring-rose-800/80",
    headingClass:
      "font-serif text-base font-bold italic text-rose-800 dark:text-rose-300",
    dividerClass: "from-rose-400/60 via-rose-200/30 to-transparent",
    cardClass:
      "rounded-2xl border border-rose-200/80 border-l-4 border-l-rose-400 bg-gradient-to-br from-rose-50/50 via-white to-white p-5 shadow-sm dark:border-rose-900/60 dark:border-l-rose-400 dark:from-rose-950/25 dark:via-[#121a2b] dark:to-[#121a2b]",
    titleClass: "font-heading text-sm font-bold text-slate-900 dark:text-slate-100",
    subtitleClass: "font-body text-xs font-medium text-rose-700 dark:text-rose-300",
    dateBadgeClass:
      "inline-flex rounded-full bg-rose-100 px-2.5 py-0.5 font-mono text-[11px] text-rose-800 dark:bg-rose-950/70 dark:text-rose-200",
    bodyClass: "font-serif text-sm italic leading-relaxed text-slate-700 dark:text-slate-200",
    linkClass:
      "inline-flex items-center gap-1 font-heading text-xs font-semibold text-rose-700 hover:underline dark:text-rose-300",
  },
  honors: {
    icon: Medal,
    iconWrapClass:
      "bg-yellow-100 text-yellow-800 ring-1 ring-yellow-300 dark:bg-yellow-950/70 dark:text-yellow-300 dark:ring-yellow-800/80",
    headingClass:
      "font-serif text-sm font-bold uppercase tracking-wider text-yellow-800 dark:text-yellow-300",
    dividerClass: "from-yellow-500/60 via-yellow-200/30 to-transparent",
    cardClass:
      "rounded-xl border border-yellow-200/90 border-l-4 border-l-yellow-500 bg-yellow-50/45 p-4 shadow-sm dark:border-yellow-900/60 dark:border-l-yellow-400 dark:bg-yellow-950/20",
    titleClass: "font-serif text-base font-semibold text-slate-900 dark:text-slate-100",
    subtitleClass: "font-heading text-xs font-semibold text-yellow-800 dark:text-yellow-300",
    dateBadgeClass:
      "inline-flex rounded-full bg-yellow-200/70 px-2.5 py-0.5 font-mono text-[11px] font-medium text-yellow-900 dark:bg-yellow-900/60 dark:text-yellow-200",
    bodyClass: "font-body text-xs leading-relaxed text-slate-700 dark:text-slate-300",
    linkClass:
      "inline-flex items-center gap-1 font-serif text-xs font-semibold text-yellow-800 hover:underline dark:text-yellow-300",
  },
  volunteer: {
    icon: HeartHandshake,
    iconWrapClass:
      "bg-green-100 text-green-700 ring-1 ring-green-200 dark:bg-green-950/70 dark:text-green-300 dark:ring-green-800/80",
    headingClass:
      "font-heading text-sm font-bold tracking-tight text-green-800 dark:text-green-300",
    dividerClass: "from-green-500/60 via-green-200/30 to-transparent",
    cardClass:
      "rounded-2xl border border-green-200/80 bg-gradient-to-br from-green-50/45 to-white p-4 shadow-sm dark:border-green-900/60 dark:from-green-950/25 dark:to-[#121a2b]",
    titleClass: "font-heading text-sm font-bold text-slate-900 dark:text-slate-100",
    subtitleClass: "font-body text-xs font-semibold text-green-700 dark:text-green-300",
    dateBadgeClass:
      "inline-flex rounded-full bg-green-100 px-2.5 py-0.5 font-mono text-[11px] text-green-800 dark:bg-green-950/70 dark:text-green-200",
    bodyClass: "font-body text-xs leading-relaxed text-slate-700 dark:text-slate-300",
    linkClass:
      "inline-flex items-center gap-1 font-heading text-xs font-semibold text-green-700 hover:underline dark:text-green-300",
  },
  publications: {
    icon: BookOpen,
    iconWrapClass:
      "bg-fuchsia-100 text-fuchsia-700 ring-1 ring-fuchsia-200 dark:bg-fuchsia-950/70 dark:text-fuchsia-300 dark:ring-fuchsia-800/80",
    headingClass:
      "font-serif text-base font-bold text-fuchsia-800 dark:text-fuchsia-300",
    dividerClass: "from-fuchsia-400/60 via-fuchsia-200/30 to-transparent",
    cardClass:
      "rounded-xl border border-fuchsia-200/80 border-l-4 border-l-fuchsia-500 bg-fuchsia-50/30 p-4 shadow-sm dark:border-fuchsia-900/60 dark:border-l-fuchsia-400 dark:bg-fuchsia-950/20",
    titleClass: "font-serif text-base font-semibold text-slate-900 dark:text-slate-100",
    subtitleClass: "font-serif text-xs italic text-fuchsia-800 dark:text-fuchsia-300",
    dateBadgeClass:
      "inline-flex rounded bg-fuchsia-100 px-2 py-0.5 font-mono text-[11px] text-fuchsia-800 dark:bg-fuchsia-950/70 dark:text-fuchsia-200",
    bodyClass: "font-body text-xs leading-relaxed text-slate-700 dark:text-slate-300",
    linkClass:
      "inline-flex items-center gap-1 font-serif text-xs font-semibold text-fuchsia-700 hover:underline dark:text-fuchsia-300",
  },
  personalDetails: {
    icon: Cake,
    iconWrapClass:
      "bg-pink-100 text-pink-700 ring-1 ring-pink-200 dark:bg-pink-950/70 dark:text-pink-300 dark:ring-pink-800/80",
    headingClass:
      "font-display text-xs font-bold uppercase tracking-wider text-pink-800 dark:text-pink-300",
    dividerClass: "from-pink-400/60 via-pink-200/30 to-transparent",
    cardClass:
      "rounded-2xl border border-pink-200/80 bg-gradient-to-r from-pink-50/60 to-rose-50/30 p-4 shadow-sm dark:border-pink-900/60 dark:from-pink-950/25 dark:to-rose-950/15",
    titleClass: "font-display text-sm font-semibold text-pink-950 dark:text-pink-100",
    subtitleClass: "font-body text-xs text-pink-700 dark:text-pink-300",
    dateBadgeClass:
      "inline-flex rounded-full bg-pink-100 px-2.5 py-0.5 font-mono text-[11px] text-pink-800 dark:bg-pink-950/70 dark:text-pink-200",
    bodyClass: "font-body text-xs text-slate-700 dark:text-slate-200",
    linkClass: "font-display text-xs font-semibold text-pink-700 hover:underline dark:text-pink-300",
  },
};

function TimelineCards({
  items,
  theme,
}: {
  items: TimelineItem[];
  theme: SectionVisualTheme;
}) {
  if (theme.useTimeline) {
    return (
      <div className={`space-y-4 ${theme.timelineSpineClass || ""}`}>
        {items.map((item) => (
          <article key={item.id} className={`relative ${theme.cardClass}`}>
            <span
              aria-hidden="true"
              className={`absolute -left-[23px] top-5 h-2.5 w-2.5 rounded-full ${theme.timelineDotClass || "bg-blue-500"}`}
            />
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className={theme.titleClass}>{item.title || item.subtitle}</h3>
                {item.subtitle && item.title && (
                  <p className={`mt-0.5 ${theme.subtitleClass}`}>{item.subtitle}</p>
                )}
              </div>
              {(item.start || item.end) && (
                <span className={theme.dateBadgeClass}>
                  {[item.start, item.end].filter(Boolean).join(" – ")}
                </span>
              )}
            </div>
            {item.description && (
              <p className={`mt-2.5 whitespace-pre-wrap ${theme.bodyClass}`}>{item.description}</p>
            )}
            {item.url && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-2.5 ${theme.linkClass}`}
              >
                View <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </article>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article key={item.id} className={theme.cardClass}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className={theme.titleClass}>{item.title || item.subtitle}</h3>
              {item.subtitle && item.title && (
                <p className={`mt-0.5 ${theme.subtitleClass}`}>{item.subtitle}</p>
              )}
            </div>
            {(item.start || item.end) && (
              <span className={theme.dateBadgeClass}>
                {[item.start, item.end].filter(Boolean).join(" – ")}
              </span>
            )}
          </div>
          {item.description && (
            <p className={`mt-2.5 whitespace-pre-wrap ${theme.bodyClass}`}>{item.description}</p>
          )}
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-2.5 ${theme.linkClass}`}
            >
              View <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </article>
      ))}
    </div>
  );
}

function CertificateCards({
  items,
  theme,
}: {
  items: CertificateItem[];
  theme: SectionVisualTheme;
}) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article key={item.id} className={theme.cardClass}>
          <h3 className={theme.titleClass}>{item.name}</h3>
          {item.issuer && <p className={`mt-0.5 ${theme.subtitleClass}`}>{item.issuer}</p>}
          {(item.issued || item.credentialId) && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.issued && <span className={theme.dateBadgeClass}>{item.issued}</span>}
              {item.credentialId && (
                <span className={theme.dateBadgeClass}>ID: {item.credentialId}</span>
              )}
            </div>
          )}
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-2 ${theme.linkClass}`}
            >
              View credential <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </article>
      ))}
    </div>
  );
}

function CapabilityCards({
  items,
  theme,
}: {
  items: CapabilityItem[];
  theme: SectionVisualTheme;
}) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article key={item.id} className={theme.cardClass}>
          <h3 className={theme.titleClass}>{item.name}</h3>
          {item.description && (
            <p className={`mt-1.5 whitespace-pre-wrap ${theme.bodyClass}`}>{item.description}</p>
          )}
        </article>
      ))}
    </div>
  );
}

function ReferenceCards({
  items,
  theme,
}: {
  items: ReferenceItem[];
  theme: SectionVisualTheme;
}) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article key={item.id} className={theme.cardClass}>
          {item.quote && (
            <blockquote className={`relative pl-4 before:absolute before:left-0 before:top-0 before:font-serif before:text-2xl before:leading-none before:text-rose-300 before:content-['“'] dark:before:text-rose-700 ${theme.bodyClass}`}>
              {item.quote}”
            </blockquote>
          )}
          <div className={item.quote ? "mt-3 border-t border-rose-200/60 pt-2.5 dark:border-rose-900/50" : ""}>
            <h3 className={theme.titleClass}>{item.name}</h3>
            <p className={`mt-0.5 ${theme.subtitleClass}`}>
              {[item.title, item.company, item.relationship, item.year].filter(Boolean).join(" · ")}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function ResumePageClient({
  profile,
  accomplishments,
  professional,
  initialLayout,
  access,
  isOwner,
  initialCustomize = false,
}: Props) {
  const wantsCustomize = initialCustomize;

  // Paid users use their saved layout; non-paid users always render in the default layout
  const effectiveInitialLayout = useMemo(
    () => (access.isPaid ? normalizeResumeLayout(initialLayout) : defaultResumeLayout()),
    [access.isPaid, initialLayout]
  );

  const [savedLayout, setSavedLayout] = useState<ResumeLayoutConfig>(effectiveInitialLayout);
  const [draftLayout, setDraftLayout] = useState<ResumeLayoutConfig>(effectiveInitialLayout);
  const [isCustomizing, setIsCustomizing] = useState<boolean>(
    Boolean(isOwner && access.isPaid && wantsCustomize)
  );
  const [savingLayout, setSavingLayout] = useState(false);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState<boolean>(
    Boolean(isOwner && !access.isPaid && wantsCustomize)
  );
  const [draggedId, setDraggedId] = useState<ResumeSectionId | null>(null);
  const [dragOverId, setDragOverId] = useState<ResumeSectionId | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<ResumeColumn | null>(null);

  const activeLayout = isCustomizing ? draftLayout : savedLayout;

  // Merge overlapping fields from /myprofile (professional.*) and /accomplishments (accomplishments.*)
  const merged = useMemo(() => {
    const headline = professional.headline || accomplishments.headline;
    const aboutParts = [professional.about, accomplishments.summary]
      .map((s) => s.trim())
      .filter(Boolean);
    const uniqueAbout =
      aboutParts.length === 2 && aboutParts[0].toLowerCase() === aboutParts[1].toLowerCase()
        ? [aboutParts[0]]
        : aboutParts;

    const skills = mergeSkills(professional.skills, accomplishments.skills);
    const experience = mergeTimeline(professional.experience, accomplishments.experience);
    const education = mergeTimeline(professional.education, accomplishments.education);

    return {
      headline,
      industry: professional.industry,
      languages: professional.languages,
      about: uniqueAbout.join("\n\n"),
      resumeUrl: accomplishments.resumeUrl,
      website: normalizeUrl(profile.website),
      youtube: normalizeUrl(profile.youtube),
      birthday: formatBirthday(profile.birthday),
      skills,
      experience,
      projects: professional.projects,
      education,
      highlights: accomplishments.highlights,
      certificates: professional.certificates,
      companyCertificates: professional.companyCertificates,
      capabilities: professional.capabilities,
      references: professional.references,
      honors: professional.honors,
      volunteer: professional.volunteer,
      publications: professional.publications,
    };
  }, [professional, accomplishments, profile.website, profile.youtube, profile.birthday]);

  const sectionHasContent = useMemo<Record<ResumeSectionId, boolean>>(
    () => ({
      about: Boolean(
        merged.headline ||
          merged.industry ||
          merged.languages ||
          merged.about ||
          merged.resumeUrl ||
          merged.website ||
          merged.youtube
      ),
      skills: merged.skills.length > 0,
      experience: merged.experience.length > 0,
      projects: merged.projects.length > 0,
      education: merged.education.length > 0,
      highlights: merged.highlights.length > 0,
      certificates: merged.certificates.length > 0,
      companyCertificates: merged.companyCertificates.length > 0,
      capabilities: merged.capabilities.length > 0,
      references: merged.references.length > 0,
      honors: merged.honors.length > 0,
      volunteer: merged.volunteer.length > 0,
      publications: merged.publications.length > 0,
      personalDetails: Boolean(merged.birthday),
    }),
    [merged]
  );

  const visibleBlocks = useMemo(
    () => activeLayout.blocks.filter((b) => sectionHasContent[b.id] && !b.hidden),
    [activeLayout.blocks, sectionHasContent]
  );

  const hiddenPopulatedBlocks = useMemo(
    () => activeLayout.blocks.filter((b) => sectionHasContent[b.id] && b.hidden),
    [activeLayout.blocks, sectionHasContent]
  );

  const hasAnyVisibleContent = visibleBlocks.length > 0;
  const trialEndLabel = formatDateLabel(access.trialEndsAt);
  const graceEndLabel = formatDateLabel(access.resumeGraceEndsAt);

  // --- Paid drag-and-drop & layout handlers ---
  const handleCustomizeClick = () => {
    if (!access.isPaid) {
      setUpgradeDialogOpen(true);
      return;
    }
    setDraftLayout(savedLayout);
    setIsCustomizing(true);
  };

  const handleTemplateChange = (template: ResumeTemplate) => {
    setDraftLayout((prev) => ({ ...prev, template }));
  };

  const moveBlockBefore = (
    sourceId: ResumeSectionId,
    targetId: ResumeSectionId,
    targetColumn?: ResumeColumn
  ) => {
    if (sourceId === targetId) return;
    setDraftLayout((prev) => {
      const blocks = [...prev.blocks];
      const fromIndex = blocks.findIndex((b) => b.id === sourceId);
      if (fromIndex === -1) return prev;
      const [moved] = blocks.splice(fromIndex, 1);
      const toIndex = blocks.findIndex((b) => b.id === targetId);
      if (toIndex === -1) return prev;

      const updatedMoved: ResumeBlockConfig = {
        ...moved,
        column: targetColumn ?? blocks[toIndex].column,
      };
      blocks.splice(toIndex, 0, updatedMoved);
      return { ...prev, blocks };
    });
  };

  const moveBlockToColumnEnd = (sourceId: ResumeSectionId, targetColumn: ResumeColumn) => {
    setDraftLayout((prev) => {
      const blocks = [...prev.blocks];
      const fromIndex = blocks.findIndex((b) => b.id === sourceId);
      if (fromIndex === -1) return prev;
      const [moved] = blocks.splice(fromIndex, 1);
      blocks.push({ ...moved, column: targetColumn });
      return { ...prev, blocks };
    });
  };

  const shiftBlock = (id: ResumeSectionId, direction: -1 | 1, columnFilter?: ResumeColumn) => {
    setDraftLayout((prev) => {
      const blocks = [...prev.blocks];
      const eligibleIndexes = blocks
        .map((b, idx) => ({ b, idx }))
        .filter(({ b }) => sectionHasContent[b.id] && !b.hidden && (!columnFilter || b.column === columnFilter));

      const pos = eligibleIndexes.findIndex(({ b }) => b.id === id);
      const nextPos = pos + direction;
      if (pos === -1 || nextPos < 0 || nextPos >= eligibleIndexes.length) return prev;

      const idxA = eligibleIndexes[pos].idx;
      const idxB = eligibleIndexes[nextPos].idx;
      const temp = blocks[idxA];
      blocks[idxA] = blocks[idxB];
      blocks[idxB] = temp;
      return { ...prev, blocks };
    });
  };

  const toggleBlockColumn = (id: ResumeSectionId) => {
    setDraftLayout((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === id ? { ...b, column: b.column === "main" ? "side" : "main" } : b
      ),
    }));
  };

  const toggleBlockSpan = (id: ResumeSectionId) => {
    setDraftLayout((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === id ? { ...b, span: b.span === "full" ? "half" : "full" } : b
      ),
    }));
  };

  const toggleBlockHidden = (id: ResumeSectionId) => {
    setDraftLayout((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => (b.id === id ? { ...b, hidden: !b.hidden } : b)),
    }));
  };

  const handleSaveLayout = async () => {
    setSavingLayout(true);
    try {
      const res = await saveResumeLayout(draftLayout);
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      setSavedLayout(res.layout);
      setDraftLayout(res.layout);
      setIsCustomizing(false);
      toast.success("Custom resume layout saved");
    } catch {
      toast.error("Failed to save custom layout");
    } finally {
      setSavingLayout(false);
    }
  };

  const renderSectionBody = (id: ResumeSectionId) => {
    const theme = RESUME_SECTION_THEMES[id];
    switch (id) {
      case "about":
        return (
          <div className={theme.cardClass}>
            {merged.headline && (
              <h3 className={theme.titleClass}>
                {merged.headline}
              </h3>
            )}
            {(merged.industry || merged.languages) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {merged.industry && (
                  <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-heading text-xs font-medium text-indigo-800 dark:border-indigo-800/80 dark:bg-indigo-950/60 dark:text-indigo-200">
                    {merged.industry}
                  </span>
                )}
                {merged.languages && (
                  <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 font-mono text-[11px] font-medium text-sky-800 dark:border-sky-800/80 dark:bg-sky-950/60 dark:text-sky-200">
                    Languages: {merged.languages}
                  </span>
                )}
              </div>
            )}
            {merged.about && (
              <p className={`mt-3.5 whitespace-pre-wrap ${theme.bodyClass}`}>
                {merged.about}
              </p>
            )}
            {(merged.resumeUrl || merged.website || merged.youtube) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {merged.resumeUrl && (
                  <a
                    href={merged.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 font-heading text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Open Resume
                  </a>
                )}
                {merged.website && (
                  <a
                    href={merged.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={theme.linkClass}
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Website
                  </a>
                )}
                {merged.youtube && (
                  <a
                    href={merged.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-1.5 font-heading text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200 dark:hover:bg-rose-900/60"
                  >
                    <Youtube className="h-3.5 w-3.5 text-red-500" />
                    YouTube
                  </a>
                )}
              </div>
            )}
          </div>
        );

      case "skills":
        return (
          <div className={theme.cardClass}>
            <div className="flex flex-wrap gap-2">
              {merged.skills.map((skill, idx) => (
                <span
                  key={skill}
                  className={
                    idx % 2 === 0
                      ? "rounded-full border border-teal-200 bg-white px-3 py-1 font-mono text-xs font-medium text-teal-900 shadow-sm dark:border-teal-700/80 dark:bg-teal-950/60 dark:text-teal-100"
                      : "rounded-full border border-cyan-200 bg-cyan-50/80 px-3 py-1 font-mono text-xs font-medium text-cyan-900 dark:border-cyan-800/80 dark:bg-cyan-950/50 dark:text-cyan-100"
                  }
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        );

      case "experience":
        return <TimelineCards items={merged.experience} theme={theme} />;
      case "projects":
        return <TimelineCards items={merged.projects} theme={theme} />;
      case "education":
        return <TimelineCards items={merged.education} theme={theme} />;
      case "highlights":
        return <TimelineCards items={merged.highlights} theme={theme} />;
      case "certificates":
        return <CertificateCards items={merged.certificates} theme={theme} />;
      case "companyCertificates":
        return <CertificateCards items={merged.companyCertificates} theme={theme} />;
      case "capabilities":
        return <CapabilityCards items={merged.capabilities} theme={theme} />;
      case "references":
        return <ReferenceCards items={merged.references} theme={theme} />;
      case "honors":
        return <TimelineCards items={merged.honors} theme={theme} />;
      case "volunteer":
        return <TimelineCards items={merged.volunteer} theme={theme} />;
      case "publications":
        return <TimelineCards items={merged.publications} theme={theme} />;
      case "personalDetails":
        return (
          <div className={theme.cardClass}>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-pink-100 text-pink-600 dark:bg-pink-950/80 dark:text-pink-300">
                <Cake className="h-4 w-4" />
              </span>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-pink-600 dark:text-pink-300">
                  Birthday
                </p>
                <p className={theme.titleClass}>{merged.birthday}</p>
              </div>
            </div>
          </div>
        );
    }
  };

  const renderSectionBlock = (block: ResumeBlockConfig, columnContext?: ResumeColumn) => {
    const meta = RESUME_SECTION_META[block.id];
    const theme = RESUME_SECTION_THEMES[block.id];
    const SectionIcon = theme.icon;
    const isMultiColumn = activeLayout.template !== "single";
    const isTwoColumn = activeLayout.template === "two-column";
    const isDragging = draggedId === block.id;
    const isDropTarget = dragOverId === block.id && draggedId !== block.id;

    return (
      <section
        key={block.id}
        draggable={isCustomizing}
        onDragStart={(e) => {
          if (!isCustomizing) return;
          setDraggedId(block.id);
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", block.id);
        }}
        onDragOver={(e) => {
          if (!isCustomizing) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
          if (dragOverId !== block.id) setDragOverId(block.id);
        }}
        onDragLeave={() => {
          if (dragOverId === block.id) setDragOverId(null);
        }}
        onDrop={(e) => {
          if (!isCustomizing) return;
          e.preventDefault();
          e.stopPropagation();
          const source = (e.dataTransfer.getData("text/plain") || draggedId) as ResumeSectionId | null;
          if (source && source !== block.id) {
            moveBlockBefore(source, block.id, columnContext);
          }
          setDraggedId(null);
          setDragOverId(null);
          setDragOverColumn(null);
        }}
        onDragEnd={() => {
          setDraggedId(null);
          setDragOverId(null);
          setDragOverColumn(null);
        }}
        className={[
          "transition-all",
          isTwoColumn && block.span === "full" ? "md:col-span-2" : "",
          isCustomizing
            ? "rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-3 dark:border-slate-600 dark:bg-slate-900/40"
            : "",
          isDragging ? "opacity-50 scale-[0.99]" : "",
          isDropTarget ? "border-primary bg-primary/5 ring-2 ring-primary/30" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {isCustomizing && (
              <span
                className="inline-flex cursor-grab items-center rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 active:cursor-grabbing dark:hover:bg-slate-800 dark:hover:text-slate-200"
                title="Drag to reorder"
              >
                <GripVertical className="h-4 w-4" />
              </span>
            )}
            <span
              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${theme.iconWrapClass}`}
              aria-hidden="true"
            >
              <SectionIcon className="h-3.5 w-3.5" />
            </span>
            <h2 className={`truncate ${theme.headingClass}`}>{meta.label}</h2>
            <span
              aria-hidden="true"
              className={`hidden h-px flex-1 bg-gradient-to-r sm:block ${theme.dividerClass}`}
            />
          </div>

          {isCustomizing && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftBlock(block.id, -1, columnContext)}
                className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                title="Move up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => shiftBlock(block.id, 1, columnContext)}
                className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                title="Move down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              {isMultiColumn && !isTwoColumn && (
                <button
                  type="button"
                  onClick={() => toggleBlockColumn(block.id)}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
                  title="Move to other column"
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  {block.column === "main" ? "To Side" : "To Main"}
                </button>
              )}
              {isTwoColumn && (
                <button
                  type="button"
                  onClick={() => toggleBlockSpan(block.id)}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
                  title={block.span === "full" ? "Switch to half width" : "Expand to full width"}
                >
                  {block.span === "full" ? (
                    <>
                      <Minimize2 className="h-3.5 w-3.5" /> Half
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3.5 w-3.5" /> Full
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => toggleBlockHidden(block.id)}
                className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                title="Hide section from public page"
              >
                <EyeOff className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {renderSectionBody(block.id)}
      </section>
    );
  };

  // --- Purged state (30 days past 14-day trial expiry & still unpaid) ---
  if (access.resumePhase === "purged") {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {profile.photo ? (
              <Image
                src={profile.photo}
                alt=""
                width={48}
                height={48}
                className="h-12 w-12 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-200 text-sm font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-100">
                {(profile.name || "S").slice(0, 1)}
              </div>
            )}
            <div>
              <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {profile.name || "Resume & accomplishments"}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {[profile.title, profile.company].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
          <Link
            href={`/publicprofile/${profile.shorturl}`}
            className="inline-flex h-8 items-center rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-800 dark:border-white/15 dark:text-slate-200"
          >
            Digital profile
          </Link>
        </div>

        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50/90 p-6 text-red-950 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-100"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            <div className="space-y-2">
              <h2 className="text-base font-semibold">
                Resume &amp; Accomplishments Page Unavailable
              </h2>
              {isOwner ? (
                <>
                  <p className="text-sm leading-relaxed">
                    Your 14-day free trial and 30-day post-trial retention window ended
                    {graceEndLabel ? ` on ${graceEndLabel}` : ""}. As a result, your Resume &amp;
                    Accomplishments data has been permanently removed and this page is no longer
                    available on the free plan.
                  </p>
                  <p className="text-xs leading-relaxed text-red-900/80 dark:text-red-200/80">
                    Upgrade to a paid SmartWave membership to re-enable your Resume &amp;
                    Accomplishments page and unlock custom drag-and-drop layout redesign.
                  </p>
                  <div className="pt-2">
                    <Button asChild size="sm">
                      <Link href="/profile?section=pricing">Upgrade to Paid Membership</Link>
                    </Button>
                  </div>
                </>
              ) : (
                <p className="text-sm leading-relaxed">
                  This Resume &amp; Accomplishments page is no longer available.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Grace period (trial expired, within 30 days) for non-owner visitors ---
  if (access.resumePhase === "grace" && !isOwner) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {profile.photo ? (
              <Image
                src={profile.photo}
                alt=""
                width={48}
                height={48}
                className="h-12 w-12 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-200 text-sm font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-100">
                {(profile.name || "S").slice(0, 1)}
              </div>
            )}
            <div>
              <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {profile.name || "Resume & accomplishments"}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {[profile.title, profile.company].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
          <Link
            href={`/publicprofile/${profile.shorturl}`}
            className="inline-flex h-8 items-center rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-800 dark:border-white/15 dark:text-slate-200"
          >
            Digital profile
          </Link>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
          <h2 className="text-sm font-semibold">Page temporarily unavailable</h2>
          <p className="mt-1.5 text-xs leading-relaxed">
            This member&apos;s Resume &amp; Accomplishments page is currently paused while their
            SmartWave trial is inactive.
          </p>
        </div>
      </div>
    );
  }

  const containerWidth = activeLayout.template === "single" ? "max-w-3xl" : "max-w-5xl";
  const mainBlocks = visibleBlocks.filter((b) => b.column === "main");
  const sideBlocks = visibleBlocks.filter((b) => b.column === "side");

  const renderDropColumn = (column: ResumeColumn, blocks: ResumeBlockConfig[], label: string) => (
    <div
      onDragOver={(e) => {
        if (!isCustomizing) return;
        e.preventDefault();
        if (dragOverColumn !== column) setDragOverColumn(column);
      }}
      onDragLeave={() => {
        if (dragOverColumn === column) setDragOverColumn(null);
      }}
      onDrop={(e) => {
        if (!isCustomizing) return;
        e.preventDefault();
        const source = (e.dataTransfer.getData("text/plain") || draggedId) as ResumeSectionId | null;
        if (source) {
          moveBlockToColumnEnd(source, column);
        }
        setDraggedId(null);
        setDragOverId(null);
        setDragOverColumn(null);
      }}
      className={[
        "space-y-6",
        isCustomizing
          ? "min-h-[160px] rounded-2xl border border-dashed border-slate-300/80 p-3 dark:border-slate-700"
          : "",
        isCustomizing && dragOverColumn === column ? "border-primary bg-primary/5" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {isCustomizing && (
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </div>
      )}
      {blocks.length === 0 && isCustomizing ? (
        <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-400 dark:border-slate-700">
          Drop sections here
        </div>
      ) : (
        blocks.map((block) => renderSectionBlock(block, column))
      )}
    </div>
  );

  return (
    <div className={`mx-auto w-full ${containerWidth} px-4 py-8 transition-all`}>
      {/* Owner Alert Banners: 14-day Trial or 30-day Grace Period */}
      {isOwner && access.resumePhase === "trial" && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-sm dark:border-amber-800/80 dark:bg-amber-950/35 dark:text-amber-100"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div className="space-y-1 text-xs leading-relaxed">
                <p className="font-semibold text-sm">
                  14-Day Free Trial ({access.daysLeft} {access.daysLeft === 1 ? "day" : "days"} left
                  {trialEndLabel ? ` · ends ${trialEndLabel}` : ""})
                </p>
                <p>
                  Custom drag-and-drop layout redesign is available once you upgrade to a{" "}
                  <strong>paid membership</strong> (not during the 14-day trial).
                </p>
                <p>
                  <strong>Important:</strong> Unless you become a paid member within{" "}
                  <strong>30 days after your 14-day trial expires</strong>
                  {graceEndLabel ? ` (by ${graceEndLabel})` : ""}, all data in your Resume &amp;
                  Accomplishments page will be permanently removed and this page will no longer be
                  available to free users.
                </p>
              </div>
            </div>
            <Button asChild size="sm" className="shrink-0">
              <Link href="/profile?section=pricing">Upgrade Now</Link>
            </Button>
          </div>
        </div>
      )}

      {isOwner && access.resumePhase === "grace" && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-red-300 bg-red-50 p-4 text-red-950 shadow-sm dark:border-red-900 dark:bg-red-950/40 dark:text-red-100"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
              <div className="space-y-1 text-xs leading-relaxed">
                <p className="font-semibold text-sm">
                  Trial Expired — {access.resumeGraceDaysLeft}{" "}
                  {access.resumeGraceDaysLeft === 1 ? "day" : "days"} left before Resume data removal
                </p>
                <p>
                  Your public Resume &amp; Accomplishments page is currently paused for visitors.
                  Unless you become a paid member within 30 days of trial expiry
                  {graceEndLabel ? ` (by ${graceEndLabel})` : ""}, your Resume &amp; Accomplishments
                  data will be <strong>permanently deleted</strong> and this page will no longer be
                  available on the free plan.
                </p>
              </div>
            </div>
            <Button asChild size="sm" variant="destructive" className="shrink-0">
              <Link href="/profile?section=pricing">Upgrade to Keep Data</Link>
            </Button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="relative mb-8 overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-r from-indigo-50/80 via-white to-teal-50/70 p-5 shadow-sm dark:border-slate-700/80 dark:from-indigo-950/35 dark:via-[#121a2b] dark:to-teal-950/30">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-600 via-blue-500 to-teal-500"
        />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {profile.photo ? (
              <Image
                src={profile.photo}
                alt=""
                width={56}
                height={56}
                className="h-14 w-14 rounded-full object-cover ring-2 ring-indigo-300/80 shadow-sm dark:ring-indigo-500/50"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-teal-500 font-display text-lg font-bold text-white shadow-sm">
                {(profile.name || "S").slice(0, 1)}
              </div>
            )}
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {profile.name || "Resume & accomplishments"}
              </h1>
              <p className="mt-0.5 font-heading text-sm font-medium text-indigo-700 dark:text-indigo-300">
                {[profile.title, profile.company].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/publicprofile/${profile.shorturl}`}
              className="inline-flex h-9 items-center rounded-lg border border-indigo-200 bg-white/90 px-3.5 font-heading text-xs font-semibold text-indigo-800 shadow-sm hover:bg-indigo-50 dark:border-indigo-700/70 dark:bg-slate-900/70 dark:text-indigo-200 dark:hover:bg-indigo-950/60"
            >
              Digital profile
            </Link>

            {isOwner && !isCustomizing && (
              <>
                <Link
                  href="/myprofile"
                  className="inline-flex h-9 items-center rounded-lg border border-slate-300 bg-white/90 px-3 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-white/5"
                >
                  Edit profile fields
                </Link>
                <Link
                  href="/accomplishments"
                  className="inline-flex h-9 items-center rounded-lg border border-slate-300 bg-white/90 px-3 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-white/5"
                >
                  Edit highlights
                </Link>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleCustomizeClick}
                  variant={access.isPaid ? "default" : "outline"}
                  className="h-9 gap-1.5 text-xs"
                >
                  {access.isPaid ? (
                    <>
                      <LayoutGrid className="h-3.5 w-3.5" />
                      Customize Layout
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5 text-amber-500" />
                      Customize Layout
                      <Crown className="h-3.5 w-3.5 text-amber-500" />
                    </>
                  )}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Paid-Only Drag-and-Drop Customizer Toolbar */}
      {isOwner && access.isPaid && isCustomizing && (
        <div className="mb-6 space-y-4 rounded-2xl border border-primary/30 bg-white p-4 shadow-sm dark:border-primary/40 dark:bg-[#121a2b]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <LayoutGrid className="h-4 w-4 text-primary" />
                Drag-and-Drop Layout Designer
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                Drag section cards to rearrange them, pick a multi-column template, or toggle visibility.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setDraftLayout(defaultResumeLayout())}
                className="h-8 gap-1 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setDraftLayout(savedLayout);
                  setIsCustomizing(false);
                }}
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleSaveLayout}
                disabled={savingLayout}
                className="h-8 gap-1.5 text-xs"
              >
                <Save className="h-3.5 w-3.5" />
                {savingLayout ? "Saving..." : "Save Layout"}
              </Button>
            </div>
          </div>

          {/* Template Picker */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {RESUME_TEMPLATES.map((tpl) => {
              const selected = draftLayout.template === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleTemplateChange(tpl.id)}
                  className={[
                    "rounded-xl border p-2.5 text-left transition-colors",
                    selected
                      ? "border-primary bg-primary/10 text-slate-900 dark:text-white"
                      : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300",
                  ].join(" ")}
                >
                  <div className="text-xs font-semibold">{tpl.label}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {tpl.description}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Hidden / Optional Sections Tray */}
          {hiddenPopulatedBlocks.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/50">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Hidden Sections (click to show on page)
              </div>
              <div className="flex flex-wrap gap-2">
                {hiddenPopulatedBlocks.map((block) => (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => toggleBlockHidden(block.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-primary hover:text-primary dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Show {RESUME_SECTION_META[block.id].label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Content */}
      {!hasAnyVisibleContent ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#121a2b]">
          <h2 className="text-sm font-medium text-slate-900 dark:text-slate-100">
            Resume &amp; accomplishments
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            This page automatically displays your professional profile sections (about, skills,
            experience, projects, education, certificates, capabilities, references, honors,
            volunteer work, and publications) as well as your accomplishments once added.
          </p>
          {isOwner && (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link href="/myprofile">Add Profile Sections</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/accomplishments">Add Resume &amp; Highlights</Link>
              </Button>
            </div>
          )}
        </div>
      ) : activeLayout.template === "single" ? (
        <div className="space-y-6">
          {visibleBlocks.map((block) => renderSectionBlock(block))}
        </div>
      ) : activeLayout.template === "two-column" ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {visibleBlocks.map((block) => renderSectionBlock(block))}
        </div>
      ) : activeLayout.template === "sidebar-left" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1">
            {renderDropColumn("side", sideBlocks, "Left Sidebar Column")}
          </div>
          <div className="lg:col-span-2">
            {renderDropColumn("main", mainBlocks, "Main Content Column")}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {renderDropColumn("main", mainBlocks, "Main Content Column")}
          </div>
          <div className="lg:col-span-1">
            {renderDropColumn("side", sideBlocks, "Right Sidebar Column")}
          </div>
        </div>
      )}

      {/* Paid Membership Required Alert Dialog (for 14-day trial & expired users) */}
      <Dialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500" />
              Available for Paid Members Only
            </DialogTitle>
            <DialogDescription className="space-y-3 pt-2 text-left">
              <span className="block">
                Customizing your Resume &amp; Accomplishments layout with drag-and-drop reordering
                and multi-column templates will be unlocked once you become a{" "}
                <strong>paid SmartWave member</strong>. This feature is not available during the
                14-day free trial period.
              </span>
              <span className="block rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
                <strong>30-Day Data Retention Notice:</strong> Unless you upgrade to a paid
                membership within 30 days after your 14-day trial expires
                {graceEndLabel ? ` (by ${graceEndLabel})` : ""}, your Resume &amp; Accomplishments
                data will be permanently removed and this page will no longer be available to free
                users.
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setUpgradeDialogOpen(false)}>
              Not Now
            </Button>
            <Button asChild>
              <Link href="/profile?section=pricing">Upgrade to Paid Membership</Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
