import { NextRequest, NextResponse } from "next/server";
import { GCC_COUNTRY_CODES, LANG_COOKIE, type Lang } from "@/lib/i18n/translations";

const COUNTRY_COOKIE = "sw-country";

/**
 * Middleware responsibilities:
 * 1. Geo-based language default: visitors from GCC countries (SA, AE, BH, KW, OM, QA)
 *    get the Arabic landing page by default via the `sw-lang` cookie. An explicit
 *    `?lang=en|ar` query param always wins (also handy for testing) and is persisted
 *    to the cookie. A previously chosen cookie is never overridden by geo.
 * 2. CORS headers for mobile API routes (Expo web dev server, whitelisted origins).
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/mobile")) {
    return handleMobileCors(request);
  }

  if (pathname === "/" || pathname === "/pricing") {
    const response = pathname === "/" ? handleLandingLanguage(request) : NextResponse.next();
    setCountryCookie(request, response);
    return response;
  }

  return NextResponse.next();
}

function handleLandingLanguage(request: NextRequest) {
  const url = request.nextUrl.clone();

  // Explicit override: ?lang=ar or ?lang=en — persist to cookie, then strip the param
  const langParam = url.searchParams.get("lang");
  if (langParam === "ar" || langParam === "en") {
    url.searchParams.delete("lang");
    const response = NextResponse.redirect(url);
    response.cookies.set(LANG_COOKIE, langParam as Lang, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  // Respect an existing explicit choice
  if (request.cookies.get(LANG_COOKIE)?.value) {
    return NextResponse.next();
  }

  // Geo default: Vercel injects the x-vercel-ip-country header (request.geo on older runtimes)
  const country =
    request.headers.get("x-vercel-ip-country") ??
    (request as NextRequest & { geo?: { country?: string } }).geo?.country;

  if (country && (GCC_COUNTRY_CODES as readonly string[]).includes(country)) {
    const response = NextResponse.next();
    response.cookies.set(LANG_COOKIE, "ar", {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  return NextResponse.next();
}

/**
 * Geo-based country default for pricing/currency: visitors without an explicit
 * `sw-country` cookie get their detected country stored, so GCC traffic defaults
 * to SAR pricing (see CountryContext). Never overrides an existing choice.
 */
function setCountryCookie(request: NextRequest, response: NextResponse) {
  if (request.cookies.get(COUNTRY_COOKIE)?.value) return;

  const country =
    request.headers.get("x-vercel-ip-country") ??
    (request as NextRequest & { geo?: { country?: string } }).geo?.country;

  if (!country) return;

  response.cookies.set(COUNTRY_COOKIE, country.toUpperCase(), {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}

function handleMobileCors(request: NextRequest) {
  const origin = request.headers.get("origin");
  const isDevelopment = process.env.NODE_ENV === "development";

  // In development, allow all localhost origins (more permissive)
  // In production, use strict whitelist
  let isAllowedOrigin = false;

  if (isDevelopment) {
    // Allow any localhost or 127.0.0.1 origin in development
    isAllowedOrigin = origin ? (
      origin.startsWith("http://localhost:") ||
      origin.startsWith("http://127.0.0.1:") ||
      origin === request.nextUrl.origin
    ) : false;
  } else {
    // Production: strict whitelist
    const allowedOrigins = [
      request.nextUrl.origin, // Same origin
      // Add production origins here
      // "https://www.smartwave.name",
    ];

    // Also allow origins from environment variable (comma-separated)
    const envOrigins = process.env.ALLOWED_CORS_ORIGINS?.split(",").map(o => o.trim()).filter(Boolean) || [];
    allowedOrigins.push(...envOrigins);

    isAllowedOrigin = origin ? allowedOrigins.includes(origin) : false;
  }

  // Handle preflight OPTIONS requests
  if (request.method === "OPTIONS") {
    const response = new NextResponse(null, { status: 204 });

    if (isAllowedOrigin && origin) {
      response.headers.set("Access-Control-Allow-Origin", origin);
      response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
      response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
      response.headers.set("Access-Control-Max-Age", "86400"); // 24 hours
    }

    return response;
  }

  // For actual requests, add CORS headers
  const response = NextResponse.next();

  if (isAllowedOrigin && origin) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    response.headers.set("Access-Control-Allow-Credentials", "true");
  }

  return response;
}

export const config = {
  matcher: ["/", "/pricing", "/api/mobile/:path*"],
};
