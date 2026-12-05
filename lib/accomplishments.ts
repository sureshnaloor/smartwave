export type AccomplishmentItem = {
  id: string;
  title: string;
  subtitle: string;
  start: string;
  end: string;
  description: string;
  url: string;
};

export type AccomplishmentsData = {
  headline: string;
  summary: string;
  resumeUrl: string;
  skills: string[];
  experience: AccomplishmentItem[];
  education: AccomplishmentItem[];
  highlights: AccomplishmentItem[];
};

export function accomplishmentsPath(shorturl: string) {
  return `/accomplishments/${shorturl}`;
}

export function emptyAccomplishments(): AccomplishmentsData {
  return {
    headline: "",
    summary: "",
    resumeUrl: "",
    skills: [],
    experience: [],
    education: [],
    highlights: [],
  };
}

export function hasAccomplishments(data: AccomplishmentsData) {
  return Boolean(
    data.headline ||
    data.summary ||
    data.resumeUrl ||
    data.skills.length ||
    data.experience.length ||
    data.education.length ||
    data.highlights.length
  );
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

function cleanItem(value: unknown, index: number): AccomplishmentItem | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const title = clip(item.title, 140);
  if (!title) return null;
  const rawId = clip(item.id, 40);
  const id = /^[a-zA-Z0-9_-]{1,40}$/.test(rawId) ? rawId : `item-${index + 1}`;
  return {
    id,
    title,
    subtitle: clip(item.subtitle, 140),
    start: clip(item.start, 20),
    end: clip(item.end, 20),
    description: clip(item.description, 800),
    url: cleanUrl(item.url),
  };
}

function cleanList(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, 15)
    .map(cleanItem)
    .filter((item): item is AccomplishmentItem => item !== null);
}

export function normalizeAccomplishments(value: unknown): AccomplishmentsData {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const skills = Array.isArray(source.skills) ? source.skills : [];
  return {
    headline: clip(source.headline, 140),
    summary: clip(source.summary, 2000),
    resumeUrl: cleanUrl(source.resumeUrl),
    skills: skills
      .map((skill) => clip(skill, 40))
      .filter(Boolean)
      .slice(0, 30),
    experience: cleanList(source.experience),
    education: cleanList(source.education),
    highlights: cleanList(source.highlights),
  };
}
