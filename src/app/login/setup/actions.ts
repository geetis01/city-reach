"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { setupOpenFor } from "@/lib/owner-setup";
import { clientIp, createSession, hashPassword, validatePasswordStrength } from "@/lib/auth";
import { rateLimit } from "@/lib/ratelimit";
import { logActivity, ACTIONS } from "@/lib/activity";
import type { ActionResult } from "@/lib/action";

export async function setupPasswordAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const ip = clientIp(await headers());
  if (!(await rateLimit(`setup:ip:${ip}`, 5, 900))) {
    return { ok: false, error: "Too many attempts. Wait 15 minutes and try again." };
  }
  const owner = await setupOpenFor();
  if (!owner) return { ok: false, error: "Password setup is closed. Sign in on the normal sign-in page." };

  const password = String(fd.get("password") ?? "").slice(0, 200);
  const confirm = String(fd.get("confirm") ?? "").slice(0, 200);
  if (password !== confirm) return { ok: false, error: "The two passwords don't match." };
  const weak = validatePasswordStrength(password);
  if (weak) return { ok: false, error: weak };

  await prisma.user.update({ where: { id: owner.id }, data: { passwordHash: await hashPassword(password) } });
  await prisma.session.deleteMany({});
  await createSession(owner.id); // also sets lastLoginAt, which closes setup permanently
  await logActivity(ACTIONS.AUTH, "user", owner.id, "Owner password set via one-time setup", { ip });
  redirect("/");
}
