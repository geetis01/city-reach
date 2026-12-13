import "server-only";
import { prisma } from "./db";

/**
 * One-time owner password setup is open only while BOTH are true:
 *   1. the OWNER_SETUP environment variable is "1", and
 *   2. the single owner account has never signed in (lastLoginAt is null).
 * Returns the owner's id and username when open, otherwise null.
 */
export async function setupOpenFor(): Promise<{ id: string; username: string } | null> {
  if (process.env.OWNER_SETUP !== "1") return null;
  const users = await prisma.user.findMany({ take: 2, select: { id: true, username: true, lastLoginAt: true } });
  if (users.length !== 1 || users[0].lastLoginAt) return null;
  return { id: users[0].id, username: users[0].username };
}
