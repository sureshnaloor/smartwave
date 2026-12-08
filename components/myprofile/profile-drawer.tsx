"use client";

import { useEffect, useRef, useState } from "react";
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CalendarHeart,
  Check,
  FolderKanban,
  GraduationCap,
  HeartHandshake,
  Home,
  Layers,
  Medal,
  Pause,
  Phone,
  Play,
  Quote,
  Share2,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export const PROFILE_SECTIONS = [
  { id: "contact", label: "Contact" },
  { id: "work", label: "Work address" },
  { id: "home", label: "Home address" },
  { id: "social", label: "Social" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Past work" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "references", label: "References" },
  { id: "certificates", label: "Certificates" },
  { id: "company", label: "Capabilities" },
  { id: "honors", label: "Honors" },
  { id: "volunteer", label: "Volunteer" },
  { id: "publications", label: "Publications" },
  { id: "additional", label: "Additional" },
] as const;

export type ProfileSectionId = (typeof PROFILE_SECTIONS)[number]["id"];

type SectionPillStyle = {
  icon: LucideIcon;
  fontClass: string;
  activeClass: string;
  filledClass: string;
  emptyClass: string;
  dotClass: string;
};

const SECTION_PILL_STYLES: Record<ProfileSectionId, SectionPillStyle> = {
  contact: {
    icon: Phone,
    fontClass: "font-heading font-semibold tracking-tight",
    activeClass:
      "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/25 dark:border-blue-500 dark:bg-blue-500",
    filledClass:
      "border-blue-200 bg-blue-50/80 text-blue-800 hover:border-blue-400 hover:bg-blue-100/80 dark:border-blue-800/80 dark:bg-blue-950/40 dark:text-blue-200",
    emptyClass:
      "border-dashed border-blue-400 bg-blue-50/50 text-blue-700 hover:bg-blue-100/70 dark:border-blue-500/80 dark:bg-blue-950/30 dark:text-blue-300",
    dotClass: "bg-blue-500",
  },
  work: {
    icon: Building2,
    fontClass: "font-body font-semibold",
    activeClass:
      "border-slate-700 bg-slate-800 text-white shadow-md shadow-slate-700/25 dark:border-slate-300 dark:bg-slate-200 dark:text-slate-900",
    filledClass:
      "border-slate-300 bg-slate-100/90 text-slate-800 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200",
    emptyClass:
      "border-dashed border-slate-400 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-500 dark:bg-slate-900/60 dark:text-slate-300",
    dotClass: "bg-slate-500",
  },
  home: {
    icon: Home,
    fontClass: "font-display font-semibold",
    activeClass:
      "border-cyan-600 bg-cyan-600 text-white shadow-md shadow-cyan-600/25 dark:border-cyan-500 dark:bg-cyan-500 dark:text-slate-950",
    filledClass:
      "border-cyan-200 bg-cyan-50/80 text-cyan-800 hover:border-cyan-400 hover:bg-cyan-100/70 dark:border-cyan-800/80 dark:bg-cyan-950/40 dark:text-cyan-200",
    emptyClass:
      "border-dashed border-cyan-400 bg-cyan-50/45 text-cyan-700 hover:bg-cyan-100/65 dark:border-cyan-500/80 dark:bg-cyan-950/30 dark:text-cyan-300",
    dotClass: "bg-cyan-500",
  },
  social: {
    icon: Share2,
    fontClass: "font-mono text-[11px] font-medium tracking-tight",
    activeClass:
      "border-sky-600 bg-sky-600 text-white shadow-md shadow-sky-600/25 dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950",
    filledClass:
      "border-sky-200 bg-sky-50/80 text-sky-800 hover:border-sky-400 hover:bg-sky-100/70 dark:border-sky-800/80 dark:bg-sky-950/40 dark:text-sky-200",
    emptyClass:
      "border-dashed border-sky-400 bg-sky-50/45 text-sky-700 hover:bg-sky-100/65 dark:border-sky-500/80 dark:bg-sky-950/30 dark:text-sky-300",
    dotClass: "bg-sky-500",
  },
  about: {
    icon: UserRound,
    fontClass: "font-display font-bold tracking-wide",
    activeClass:
      "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-600/25 dark:border-indigo-500 dark:bg-indigo-500",
    filledClass:
      "border-indigo-200 bg-indigo-50/80 text-indigo-800 hover:border-indigo-400 hover:bg-indigo-100/70 dark:border-indigo-800/80 dark:bg-indigo-950/40 dark:text-indigo-200",
    emptyClass:
      "border-dashed border-indigo-400 bg-indigo-50/50 text-indigo-700 hover:bg-indigo-100/70 dark:border-indigo-500/80 dark:bg-indigo-950/30 dark:text-indigo-300",
    dotClass: "bg-indigo-500",
  },
  skills: {
    icon: Sparkles,
    fontClass: "font-mono text-[11px] font-semibold uppercase tracking-wider",
    activeClass:
      "border-teal-600 bg-teal-600 text-white shadow-md shadow-teal-600/25 dark:border-teal-500 dark:bg-teal-500 dark:text-slate-950",
    filledClass:
      "border-teal-200 bg-teal-50/80 text-teal-800 hover:border-teal-400 hover:bg-teal-100/70 dark:border-teal-800/80 dark:bg-teal-950/40 dark:text-teal-200",
    emptyClass:
      "border-dashed border-teal-400 bg-teal-50/45 text-teal-700 hover:bg-teal-100/65 dark:border-teal-500/80 dark:bg-teal-950/30 dark:text-teal-300",
    dotClass: "bg-teal-500",
  },
  experience: {
    icon: Briefcase,
    fontClass: "font-heading font-bold",
    activeClass:
      "border-blue-700 bg-blue-700 text-white shadow-md shadow-blue-700/25 dark:border-blue-400 dark:bg-blue-500",
    filledClass:
      "border-blue-200 bg-blue-50/75 text-blue-900 hover:border-blue-400 hover:bg-blue-100/75 dark:border-blue-800/80 dark:bg-blue-950/40 dark:text-blue-200",
    emptyClass:
      "border-dashed border-blue-500 bg-blue-50/45 text-blue-800 hover:bg-blue-100/70 dark:border-blue-400/80 dark:bg-blue-950/30 dark:text-blue-300",
    dotClass: "bg-blue-600",
  },
  projects: {
    icon: FolderKanban,
    fontClass: "font-display font-semibold tracking-wide",
    activeClass:
      "border-violet-600 bg-violet-600 text-white shadow-md shadow-violet-600/25 dark:border-violet-500 dark:bg-violet-500",
    filledClass:
      "border-violet-200 bg-violet-50/80 text-violet-800 hover:border-violet-400 hover:bg-violet-100/70 dark:border-violet-800/80 dark:bg-violet-950/40 dark:text-violet-200",
    emptyClass:
      "border-dashed border-violet-400 bg-violet-50/45 text-violet-700 hover:bg-violet-100/65 dark:border-violet-500/80 dark:bg-violet-950/30 dark:text-violet-300",
    dotClass: "bg-violet-500",
  },
  education: {
    icon: GraduationCap,
    fontClass: "font-serif font-semibold",
    activeClass:
      "border-emerald-600 bg-emerald-600 text-white shadow-md shadow-emerald-600/25 dark:border-emerald-500 dark:bg-emerald-500 dark:text-slate-950",
    filledClass:
      "border-emerald-200 bg-emerald-50/80 text-emerald-800 hover:border-emerald-400 hover:bg-emerald-100/70 dark:border-emerald-800/80 dark:bg-emerald-950/40 dark:text-emerald-200",
    emptyClass:
      "border-dashed border-emerald-400 bg-emerald-50/45 text-emerald-700 hover:bg-emerald-100/65 dark:border-emerald-500/80 dark:bg-emerald-950/30 dark:text-emerald-300",
    dotClass: "bg-emerald-500",
  },
  references: {
    icon: Quote,
    fontClass: "font-serif italic font-semibold",
    activeClass:
      "border-rose-600 bg-rose-600 text-white shadow-md shadow-rose-600/25 dark:border-rose-500 dark:bg-rose-500",
    filledClass:
      "border-rose-200 bg-rose-50/80 text-rose-800 hover:border-rose-400 hover:bg-rose-100/70 dark:border-rose-800/80 dark:bg-rose-950/40 dark:text-rose-200",
    emptyClass:
      "border-dashed border-rose-400 bg-rose-50/45 text-rose-700 hover:bg-rose-100/65 dark:border-rose-500/80 dark:bg-rose-950/30 dark:text-rose-300",
    dotClass: "bg-rose-500",
  },
  certificates: {
    icon: Award,
    fontClass: "font-heading font-semibold tracking-wide",
    activeClass:
      "border-amber-600 bg-amber-600 text-white shadow-md shadow-amber-600/25 dark:border-amber-500 dark:bg-amber-500 dark:text-slate-950",
    filledClass:
      "border-amber-200 bg-amber-50/80 text-amber-800 hover:border-amber-400 hover:bg-amber-100/70 dark:border-amber-800/80 dark:bg-amber-950/40 dark:text-amber-200",
    emptyClass:
      "border-dashed border-amber-400 bg-amber-50/45 text-amber-800 hover:bg-amber-100/65 dark:border-amber-500/80 dark:bg-amber-950/30 dark:text-amber-300",
    dotClass: "bg-amber-500",
  },
  company: {
    icon: Layers,
    fontClass: "font-display font-semibold",
    activeClass:
      "border-orange-600 bg-orange-600 text-white shadow-md shadow-orange-600/25 dark:border-orange-500 dark:bg-orange-500",
    filledClass:
      "border-orange-200 bg-orange-50/80 text-orange-800 hover:border-orange-400 hover:bg-orange-100/70 dark:border-orange-800/80 dark:bg-orange-950/40 dark:text-orange-200",
    emptyClass:
      "border-dashed border-orange-400 bg-orange-50/45 text-orange-700 hover:bg-orange-100/65 dark:border-orange-500/80 dark:bg-orange-950/30 dark:text-orange-300",
    dotClass: "bg-orange-500",
  },
  honors: {
    icon: Medal,
    fontClass: "font-serif font-bold",
    activeClass:
      "border-yellow-600 bg-yellow-600 text-white shadow-md shadow-yellow-600/25 dark:border-yellow-500 dark:bg-yellow-500 dark:text-slate-950",
    filledClass:
      "border-yellow-300 bg-yellow-50/85 text-yellow-900 hover:border-yellow-500 hover:bg-yellow-100/70 dark:border-yellow-800/80 dark:bg-yellow-950/40 dark:text-yellow-200",
    emptyClass:
      "border-dashed border-yellow-500 bg-yellow-50/45 text-yellow-800 hover:bg-yellow-100/65 dark:border-yellow-500/80 dark:bg-yellow-950/30 dark:text-yellow-300",
    dotClass: "bg-yellow-500",
  },
  volunteer: {
    icon: HeartHandshake,
    fontClass: "font-heading font-medium",
    activeClass:
      "border-green-600 bg-green-600 text-white shadow-md shadow-green-600/25 dark:border-green-500 dark:bg-green-500 dark:text-slate-950",
    filledClass:
      "border-green-200 bg-green-50/80 text-green-800 hover:border-green-400 hover:bg-green-100/70 dark:border-green-800/80 dark:bg-green-950/40 dark:text-green-200",
    emptyClass:
      "border-dashed border-green-400 bg-green-50/45 text-green-700 hover:bg-green-100/65 dark:border-green-500/80 dark:bg-green-950/30 dark:text-green-300",
    dotClass: "bg-green-500",
  },
  publications: {
    icon: BookOpen,
    fontClass: "font-serif font-semibold tracking-tight",
    activeClass:
      "border-fuchsia-600 bg-fuchsia-600 text-white shadow-md shadow-fuchsia-600/25 dark:border-fuchsia-500 dark:bg-fuchsia-500",
    filledClass:
      "border-fuchsia-200 bg-fuchsia-50/80 text-fuchsia-800 hover:border-fuchsia-400 hover:bg-fuchsia-100/70 dark:border-fuchsia-800/80 dark:bg-fuchsia-950/40 dark:text-fuchsia-200",
    emptyClass:
      "border-dashed border-fuchsia-400 bg-fuchsia-50/45 text-fuchsia-700 hover:bg-fuchsia-100/65 dark:border-fuchsia-500/80 dark:bg-fuchsia-950/30 dark:text-fuchsia-300",
    dotClass: "bg-fuchsia-500",
  },
  additional: {
    icon: CalendarHeart,
    fontClass: "font-display italic font-medium",
    activeClass:
      "border-pink-600 bg-pink-600 text-white shadow-md shadow-pink-600/25 dark:border-pink-500 dark:bg-pink-500",
    filledClass:
      "border-pink-200 bg-pink-50/80 text-pink-800 hover:border-pink-400 hover:bg-pink-100/70 dark:border-pink-800/80 dark:bg-pink-950/40 dark:text-pink-200",
    emptyClass:
      "border-dashed border-pink-400 bg-pink-50/45 text-pink-700 hover:bg-pink-100/65 dark:border-pink-500/80 dark:bg-pink-950/30 dark:text-pink-300",
    dotClass: "bg-pink-500",
  },
};

export default function ProfileDrawer({
  active,
  onChange,
  filledSections,
  readOnly = false,
}: {
  active: ProfileSectionId;
  onChange: (id: ProfileSectionId) => void;
  filledSections?: Partial<Record<ProfileSectionId, boolean>>;
  readOnly?: boolean;
}) {
  const [hintsPaused, setHintsPaused] = useState(false);
  const buttonRefs = useRef<Partial<Record<ProfileSectionId, HTMLButtonElement | null>>>({});

  const emptyCount = filledSections
    ? PROFILE_SECTIONS.filter((s) => !filledSections[s.id]).length
    : 0;

  useEffect(() => {
    const el = buttonRefs.current[active];
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    }
  }, [active]);

  return (
    <div className={`mb-6 ${hintsPaused ? "sw-hints-paused" : ""}`}>
      {!readOnly && emptyCount > 0 && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <span className="relative inline-flex h-2 w-2 shrink-0">
              <span className="sw-empty-dot-ring absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
            </span>
            <span>
              <strong>{emptyCount}</strong> {emptyCount === 1 ? "section has" : "sections have"} no
              details yet — click a pulsing tab to fill it in.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setHintsPaused((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white"
          >
            {hintsPaused ? (
              <>
                <Play className="h-2.5 w-2.5" />
                Resume pulse
              </>
            ) : (
              <>
                <Pause className="h-2.5 w-2.5" />
                Pause pulse
              </>
            )}
          </button>
        </div>
      )}

      <nav className="sw-section-pills-nav -mx-2 overflow-x-auto pb-1" aria-label="Profile sections">
        <div className="flex min-w-max items-center gap-2 px-2 py-1.5">
          {PROFILE_SECTIONS.map((section, index) => {
            const selected = section.id === active;
            const hasData = filledSections ? Boolean(filledSections[section.id]) : true;
            const isEmptyAlert = !readOnly && !hasData && !selected;
            const style = SECTION_PILL_STYLES[section.id];
            const Icon = style.icon;

            return (
              <button
                key={section.id}
                ref={(node) => {
                  buttonRefs.current[section.id] = node;
                }}
                type="button"
                onClick={() => onChange(section.id)}
                style={
                  isEmptyAlert
                    ? { animationDelay: `${(index % 6) * 0.45}s` }
                    : undefined
                }
                title={
                  !hasData && !readOnly
                    ? `${section.label} is empty — click to add details`
                    : section.label
                }
                aria-label={
                  !hasData && !readOnly
                    ? `${section.label} (no data filled in yet)`
                    : section.label
                }
                aria-current={selected ? "page" : undefined}
                className={[
                  "sw-section-pill relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                  style.fontClass,
                  selected
                    ? `${style.activeClass} ring-2 ring-offset-1 ring-current`
                    : hasData
                      ? style.filledClass
                      : style.emptyClass,
                  isEmptyAlert ? "sw-empty-section-pill" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{section.label}</span>

                {selected ? (
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-current"
                  />
                ) : hasData ? (
                  <Check className="ml-0.5 h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                ) : !readOnly ? (
                  <span className="relative ml-0.5 inline-flex h-2 w-2 shrink-0" aria-hidden="true">
                    <span
                      className={`sw-empty-dot-ring absolute inline-flex h-full w-full rounded-full ${style.dotClass}`}
                    />
                    <span
                      className={`relative inline-flex h-2 w-2 rounded-full ${style.dotClass}`}
                    />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
