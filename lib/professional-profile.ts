export type TimelineItem = {
  id: string;
  title: string;
  subtitle: string;
  start: string;
  end: string;
  description: string;
  url: string;
};

export type ReferenceItem = {
  id: string;
  name: string;
  title: string;
  company: string;
  relationship: string;
  quote: string;
  year: string;
};

export type CertificateItem = {
  id: string;
  name: string;
  issuer: string;
  issued: string;
  credentialId: string;
  url: string;
};

export type CapabilityItem = {
  id: string;
  name: string;
  description: string;
};

export type ProfessionalProfile = {
  headline: string;
  industry: string;
  languages: string;
  about: string;
  skills: string[];
  experience: TimelineItem[];
  projects: TimelineItem[];
  education: TimelineItem[];
  certificates: CertificateItem[];
  companyCertificates: CertificateItem[];
  capabilities: CapabilityItem[];
  references: ReferenceItem[];
  honors: TimelineItem[];
  volunteer: TimelineItem[];
  publications: TimelineItem[];
};

const emptyTimeline = (): TimelineItem => ({ id: "", title: "", subtitle: "", start: "", end: "", description: "", url: "" });

export function emptyProfessional(): ProfessionalProfile {
  return {
    headline: "",
    industry: "",
    languages: "",
    about: "",
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certificates: [],
    companyCertificates: [],
    capabilities: [],
    references: [],
    honors: [],
    volunteer: [],
    publications: [],
  };
}

export function blankTimeline(): TimelineItem {
  return { ...emptyTimeline(), id: newId() };
}

export function blankReference(): ReferenceItem {
  return { id: newId(), name: "", title: "", company: "", relationship: "", quote: "", year: "" };
}

export function blankCertificate(): CertificateItem {
  return { id: newId(), name: "", issuer: "", issued: "", credentialId: "", url: "" };
}

export function blankCapability(): CapabilityItem {
  return { id: newId(), name: "", description: "" };
}

function newId() {
  return Math.random().toString(36).slice(2, 12);
}

function clip(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function cleanUrl(value: unknown) {
  const trimmed = clip(value, 500);
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.toString();
  } catch {
    return "";
  }
}

function cleanId(value: unknown, index: number) {
  const raw = clip(value, 40);
  return /^[a-zA-Z0-9_-]{1,40}$/.test(raw) ? raw : `item-${index + 1}`;
}

function cleanTimeline(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 20).map((entry, index) => {
    const item = entry && typeof entry === "object" ? entry as Record<string, unknown> : {};
    const title = clip(item.title, 140);
    const subtitle = clip(item.subtitle, 140);
    const description = clip(item.description, 800);
    const url = cleanUrl(item.url);
    const start = clip(item.start, 20);
    const end = clip(item.end, 20);
    if (!title && !subtitle && !description && !url && !start && !end) return null;
    return {
      id: cleanId(item.id, index),
      title,
      subtitle,
      start,
      end,
      description,
      url,
    };
  }).filter((item): item is TimelineItem => item !== null);
}

export function normalizeProfessional(value: unknown): ProfessionalProfile {
  const source = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const skills = Array.isArray(source.skills) ? source.skills : [];
  const certificates = (list: unknown) => {
    if (!Array.isArray(list)) return [];
    return list.slice(0, 20).map((entry, index) => {
      const item = entry && typeof entry === "object" ? entry as Record<string, unknown> : {};
      const name = clip(item.name, 140);
      const issuer = clip(item.issuer, 140);
      const issued = clip(item.issued, 20);
      const credentialId = clip(item.credentialId, 80);
      const url = cleanUrl(item.url);
      if (!name && !issuer && !issued && !credentialId && !url) return null;
      return { id: cleanId(item.id, index), name, issuer, issued, credentialId, url };
    }).filter((item): item is CertificateItem => item !== null);
  };
  const capabilities = Array.isArray(source.capabilities) ? source.capabilities.slice(0, 20).map((entry, index) => {
    const item = entry && typeof entry === "object" ? entry as Record<string, unknown> : {};
    const name = clip(item.name, 140);
    const description = clip(item.description, 800);
    if (!name && !description) return null;
    return { id: cleanId(item.id, index), name, description };
  }).filter((item): item is CapabilityItem => item !== null) : [];
  const references = Array.isArray(source.references) ? source.references.slice(0, 20).map((entry, index) => {
    const item = entry && typeof entry === "object" ? entry as Record<string, unknown> : {};
    const name = clip(item.name, 140);
    const title = clip(item.title, 140);
    const company = clip(item.company, 140);
    const relationship = clip(item.relationship, 80);
    const quote = clip(item.quote, 800);
    const year = clip(item.year, 20);
    if (!name && !title && !company && !relationship && !quote && !year) return null;
    return { id: cleanId(item.id, index), name, title, company, relationship, quote, year };
  }).filter((item): item is ReferenceItem => item !== null) : [];

  return {
    headline: clip(source.headline, 140),
    industry: clip(source.industry, 80),
    languages: clip(source.languages, 200),
    about: clip(source.about, 2000),
    skills: skills.map((skill) => clip(skill, 40)).filter(Boolean).slice(0, 40),
    experience: cleanTimeline(source.experience),
    projects: cleanTimeline(source.projects),
    education: cleanTimeline(source.education),
    certificates: certificates(source.certificates),
    companyCertificates: certificates(source.companyCertificates),
    capabilities,
    references,
    honors: cleanTimeline(source.honors),
    volunteer: cleanTimeline(source.volunteer),
    publications: cleanTimeline(source.publications),
  };
}

export function hasProfessionalContent(data: ProfessionalProfile) {
  return Boolean(
    data.headline || data.industry || data.languages || data.about || data.skills.length ||
    data.experience.length || data.projects.length || data.education.length ||
    data.certificates.length || data.companyCertificates.length || data.capabilities.length ||
    data.references.length || data.honors.length || data.volunteer.length || data.publications.length
  );
}
