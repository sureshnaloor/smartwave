"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ensureLockedWalletPush, getDigitalAccess, type DigitalAccessState } from "@/lib/digital-access";

export async function getMyDigitalAccess(): Promise<DigitalAccessState | null> {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email) return null;

  const access = await getDigitalAccess(email);
  if (access.locked) {
    void ensureLockedWalletPush(email);
  }
  return access;
}
