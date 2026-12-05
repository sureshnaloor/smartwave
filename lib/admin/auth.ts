import { hash, compare } from "bcrypt";
import jwt from "jsonwebtoken";
import { getAdminUsersCollection } from "./db";
import type { AdminSessionPayload, AdminUser } from "./types";
import { DEFAULT_ADMIN_LIMITS } from "./types";

const COOKIE_NAME = "admin_session";

function jwtSecret(): string | undefined {
  return process.env.NEXTAUTH_SECRET?.trim();
}

function superAdminEmail(): string {
  return process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase() ?? "";
}

function superAdminPassword(): string {
  return process.env.SUPER_ADMIN_PASSWORD?.trim() ?? "";
}

/** Check if super admin credentials (from .env) are configured */
export function isSuperAdminConfigured(): boolean {
  return !!(superAdminEmail() && superAdminPassword());
}

/** Verify super admin email + password against .env */
export function verifySuperAdminCredentials(
  email: string,
  password: string
): boolean {
  const expectedEmail = superAdminEmail();
  const expectedPassword = superAdminPassword();
  if (!expectedEmail || !expectedPassword) return false;
  return email.trim().toLowerCase() === expectedEmail && password === expectedPassword;
}

/** Session cookie. Secure only on HTTPS so `next start` on http still keeps the login. */
export function adminSessionCookie(secure: boolean) {
  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    maxAge: 7 * 24 * 60 * 60,
    path: "/",
  };
}

/** Verify admin user (from MongoDB) credentials */
export async function verifyAdminUserCredentials(
  email: string,
  password: string
): Promise<AdminUser | null> {
  const coll = await getAdminUsersCollection();
  const user = await coll.findOne({ email: email.trim().toLowerCase() });
  if (!user?.password) return null;
  const valid = await compare(password, user.password);
  return valid ? user : null;
}

/** Hash password for storing in DB */
export async function hashPassword(password: string): Promise<string> {
  return hash(password, 10);
}

/** Create JWT for admin session */
export function signAdminSession(payload: AdminSessionPayload): string {
  const secret = jwtSecret();
  if (!secret) throw new Error("NEXTAUTH_SECRET required for admin session");
  return jwt.sign(payload, secret, { expiresIn: "7d" });
}

/** Verify and decode admin session JWT */
export function verifyAdminSession(token: string): AdminSessionPayload | null {
  const secret = jwtSecret();
  if (!secret) return null;
  try {
    const decoded = jwt.verify(token, secret) as AdminSessionPayload;
    return decoded;
  } catch {
    return null;
  }
}

export { COOKIE_NAME };
