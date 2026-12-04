/** Fields visitors may still read after a digital plan lapses. */
const VISIBLE_KEYS = new Set([
  "name",
  "firstName",
  "middleName",
  "lastName",
  "title",
  "company",
  "photo",
  "companyLogo",
  "shorturl",
  "_id",
  "createdAt",
  "updatedAt",
  "isPremium",
  "createdByAdminId",
]);

const SENSITIVE_KEYS = [
  "workEmail",
  "personalEmail",
  "userEmail",
  "mobile",
  "workPhone",
  "fax",
  "homePhone",
  "workStreet",
  "workDistrict",
  "workCity",
  "workState",
  "workZipcode",
  "workCountry",
  "workAddress",
  "homeStreet",
  "homeDistrict",
  "homeCity",
  "homeState",
  "homeZipcode",
  "homeCountry",
  "website",
  "linkedin",
  "twitter",
  "facebook",
  "instagram",
  "youtube",
  "github",
  "notes",
  "birthday",
] as const;

function maskValue(value: string): string {
  const length = Math.min(Math.max(value.trim().length, 8), 22);
  return "•".repeat(length);
}

function maskString(value: unknown): unknown {
  if (typeof value !== "string" || !value.trim()) return value;
  return maskValue(value);
}

/**
 * Copy of a profile with contact details replaced by a mask.
 * Name, position (title), and company stay readable.
 */
export function redactProfile<T extends Record<string, any>>(profile: T): T {
  const copy: Record<string, any> = { ...profile };

  for (const key of SENSITIVE_KEYS) {
    if (key in copy) copy[key] = maskString(copy[key]);
  }

  for (const key of Object.keys(copy)) {
    if (VISIBLE_KEYS.has(key) || SENSITIVE_KEYS.includes(key as (typeof SENSITIVE_KEYS)[number])) continue;
    if (typeof copy[key] === "string" && copy[key].includes("@")) {
      copy[key] = maskValue(copy[key]);
    }
  }

  if (copy.dates && typeof copy.dates === "object") {
    const dates = { ...copy.dates };
    for (const key of Object.keys(dates)) {
      dates[key] = maskString(dates[key]);
    }
    copy.dates = dates;
  }

  if (copy.locations && typeof copy.locations === "object") {
    const locations = { ...copy.locations };
    for (const place of ["work", "home"] as const) {
      if (!locations[place] || typeof locations[place] !== "object") continue;
      locations[place] = {
        ...locations[place],
        label: maskString(locations[place].label),
      };
    }
    copy.locations = locations;
  }

  return copy as T;
}

export function itemsGrantDigitalAccess(items: Array<Record<string, unknown>> | null | undefined): boolean {
  return (items || []).some((item) => {
    const type = String(item?.type || "");
    const id = String(item?.productId || item?.id || "");
    return type === "plan" || type === "card" || id.startsWith("plan_") || id.startsWith("card_");
  });
}
