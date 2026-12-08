const PRODUCTION_BASE_URL = "https://www.smartwave.name";

export function normalizeBaseUrl(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return PRODUCTION_BASE_URL;
  const withoutTrailingSlash = trimmed.replace(/\/+$/, "");
  if (/^https?:\/\//i.test(withoutTrailingSlash)) {
    return withoutTrailingSlash;
  }
  const protocol =
    withoutTrailingSlash.includes("localhost") || withoutTrailingSlash.startsWith("127.0.0.1")
      ? "http"
      : "https";
  return `${protocol}://${withoutTrailingSlash}`;
}

/**
 * Resolves a clean, canonical public base URL for wallet pass links and webServiceURL.
 * - Always strips trailing slashes so paths never produce `//accomplishments/...` (404).
 * - Canonicalizes `smartwave.name` -> `https://www.smartwave.name` to avoid redirect issues
 *   (Apple Wallet strips Authorization headers across redirects).
 * - Does NOT allow mobile OAuth callback overrides (`MOBILE_GOOGLE_CALLBACK_BASE`) to corrupt
 *   public web URLs embedded in wallet passes.
 */
export function resolveWalletBaseUrl(host?: string | null): string {
  const cleanHost = (host || "").trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");

  if (cleanHost) {
    if (cleanHost.includes("localhost") || cleanHost.startsWith("127.0.0.1")) {
      return `http://${cleanHost}`;
    }
    const lower = cleanHost.toLowerCase();
    if (lower === "smartwave.name" || lower === "www.smartwave.name") {
      return PRODUCTION_BASE_URL;
    }
    return `https://${cleanHost}`;
  }

  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return normalizeBaseUrl(process.env.NEXT_PUBLIC_SITE_URL);
  }

  if (process.env.NEXTAUTH_URL && !process.env.NEXTAUTH_URL.includes("smartwave.name")) {
    return normalizeBaseUrl(process.env.NEXTAUTH_URL);
  }

  return PRODUCTION_BASE_URL;
}

/**
 * Normalizes a stored shorturl into a safe single path segment.
 */
export function sanitizeShortUrl(shorturl?: string | null): string {
  const raw = (shorturl || "").trim();
  if (!raw) return "";
  const stripped = raw.replace(/^\/+|\/+$/g, "");
  if (!stripped) return "";
  // Guard against accidentally stored full URLs or multi-segment paths
  if (stripped.includes("/")) {
    const segments = stripped.split("/").filter(Boolean);
    return segments[segments.length - 1] || "";
  }
  return stripped;
}

export function buildAccomplishmentsUrl(baseUrl: string, shorturl?: string | null): string | null {
  const slug = sanitizeShortUrl(shorturl);
  if (!slug) return null;
  return `${normalizeBaseUrl(baseUrl)}/accomplishments/${encodeURIComponent(slug)}`;
}

export function buildPublicProfileUrl(baseUrl: string, shorturl?: string | null): string | null {
  const slug = sanitizeShortUrl(shorturl);
  if (!slug) return null;
  return `${normalizeBaseUrl(baseUrl)}/publicprofile/${encodeURIComponent(slug)}`;
}
