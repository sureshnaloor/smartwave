export type ResumeTemplate = "single" | "two-column" | "sidebar-left" | "sidebar-right";

export type ResumeSectionId =
  | "about"
  | "skills"
  | "experience"
  | "projects"
  | "education"
  | "highlights"
  | "certificates"
  | "companyCertificates"
  | "capabilities"
  | "references"
  | "honors"
  | "volunteer"
  | "publications"
  | "personalDetails";

export type ResumeColumn = "main" | "side";
export type ResumeSpan = "full" | "half";

export type ResumeBlockConfig = {
  id: ResumeSectionId;
  column: ResumeColumn;
  span: ResumeSpan;
  hidden: boolean;
};

export type ResumeLayoutConfig = {
  template: ResumeTemplate;
  blocks: ResumeBlockConfig[];
};

export const RESUME_TEMPLATES: { id: ResumeTemplate; label: string; description: string }[] = [
  { id: "single", label: "Classic Single", description: "Clean vertical resume flow" },
  { id: "two-column", label: "Two Columns", description: "Balanced side-by-side grid" },
  { id: "sidebar-left", label: "Left Sidebar", description: "Compact left column + wide main" },
  { id: "sidebar-right", label: "Right Sidebar", description: "Wide main + compact right column" },
];

export const RESUME_SECTION_META: Record<
  ResumeSectionId,
  { label: string; description: string; defaultColumn: ResumeColumn; defaultHidden?: boolean }
> = {
  about: {
    label: "Overview & About",
    description: "Headline, industry, languages, summary, resume link, and extra links",
    defaultColumn: "main",
  },
  skills: {
    label: "Skills",
    description: "Core technical and professional skills",
    defaultColumn: "side",
  },
  experience: {
    label: "Experience & Past Work",
    description: "Roles, companies, timelines, and achievements",
    defaultColumn: "main",
  },
  projects: {
    label: "Projects",
    description: "Selected projects, clients, and links",
    defaultColumn: "main",
  },
  education: {
    label: "Education",
    description: "Degrees, schools, and academic background",
    defaultColumn: "main",
  },
  highlights: {
    label: "Accomplishments & Highlights",
    description: "Key milestones and career highlights",
    defaultColumn: "main",
  },
  certificates: {
    label: "Professional Certificates",
    description: "Licenses, credentials, and issuers",
    defaultColumn: "side",
  },
  companyCertificates: {
    label: "Company Certificates",
    description: "Organizational accreditations and certifications",
    defaultColumn: "side",
  },
  capabilities: {
    label: "Capabilities",
    description: "Service offerings and areas of expertise",
    defaultColumn: "side",
  },
  references: {
    label: "References & Recommendations",
    description: "Endorsements and testimonials",
    defaultColumn: "main",
  },
  honors: {
    label: "Honors & Awards",
    description: "Recognition, awards, and distinctions",
    defaultColumn: "side",
  },
  volunteer: {
    label: "Volunteer Experience",
    description: "Community leadership and volunteer work",
    defaultColumn: "main",
  },
  publications: {
    label: "Publications",
    description: "Articles, papers, talks, and published work",
    defaultColumn: "main",
  },
  personalDetails: {
    label: "Personal Details (Birthday)",
    description: "Hidden by default — opt in to display birthday",
    defaultColumn: "side",
    defaultHidden: true,
  },
};

export const ALL_RESUME_SECTION_IDS: ResumeSectionId[] = [
  "about",
  "skills",
  "experience",
  "projects",
  "education",
  "highlights",
  "certificates",
  "companyCertificates",
  "capabilities",
  "references",
  "honors",
  "volunteer",
  "publications",
  "personalDetails",
];

const VALID_TEMPLATES = new Set<ResumeTemplate>([
  "single",
  "two-column",
  "sidebar-left",
  "sidebar-right",
]);

const VALID_SECTION_IDS = new Set<ResumeSectionId>(ALL_RESUME_SECTION_IDS);

export function defaultResumeLayout(): ResumeLayoutConfig {
  return {
    template: "single",
    blocks: ALL_RESUME_SECTION_IDS.map((id) => ({
      id,
      column: RESUME_SECTION_META[id].defaultColumn,
      span: id === "about" ? "full" : "half",
      hidden: Boolean(RESUME_SECTION_META[id].defaultHidden),
    })),
  };
}

export function normalizeResumeLayout(value: unknown): ResumeLayoutConfig {
  const defaults = defaultResumeLayout();
  if (!value || typeof value !== "object") return defaults;

  const source = value as Record<string, unknown>;
  const rawTemplate = typeof source.template === "string" ? (source.template as ResumeTemplate) : "single";
  const template: ResumeTemplate = VALID_TEMPLATES.has(rawTemplate) ? rawTemplate : "single";

  const seen = new Set<ResumeSectionId>();
  const normalizedBlocks: ResumeBlockConfig[] = [];

  if (Array.isArray(source.blocks)) {
    for (const entry of source.blocks) {
      if (!entry || typeof entry !== "object") continue;
      const item = entry as Record<string, unknown>;
      const id = item.id as ResumeSectionId;
      if (!VALID_SECTION_IDS.has(id) || seen.has(id)) continue;
      seen.add(id);

      const meta = RESUME_SECTION_META[id];
      const column: ResumeColumn = item.column === "side" || item.column === "main" ? item.column : meta.defaultColumn;
      const span: ResumeSpan = item.span === "full" || item.span === "half" ? item.span : id === "about" ? "full" : "half";
      const hidden = typeof item.hidden === "boolean" ? item.hidden : Boolean(meta.defaultHidden);

      normalizedBlocks.push({ id, column, span, hidden });
    }
  }

  for (const fallback of defaults.blocks) {
    if (!seen.has(fallback.id)) {
      normalizedBlocks.push(fallback);
    }
  }

  return { template, blocks: normalizedBlocks };
}
