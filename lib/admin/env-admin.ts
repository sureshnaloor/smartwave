import { cookies } from "next/headers";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { COOKIE_NAME, verifyAdminSession } from "@/lib/admin/auth";

function envAdminEmails() {
  return [process.env.SUPER_ADMIN_EMAIL, process.env.PRICING_ADMIN_EMAIL]
    .map((email) => email?.trim().toLowerCase())
    .filter((email): email is string => Boolean(email));
}

/** The admin accounts configured in environment variables. */
export async function requireEnvAdmin() {
  const allowed = envAdminEmails();
  if (!allowed.length) return null;

  const token = cookies().get(COOKIE_NAME)?.value;
  if (token) {
    const payload = verifyAdminSession(token);
    if (payload?.type === "super") {
      return { email: allowed[0] };
    }
  }

  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.trim().toLowerCase();
  if (email && allowed.includes(email)) return { email };
  return null;
}
