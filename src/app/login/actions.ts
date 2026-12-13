"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clientIp, createSession, destroySession, verifyCredentials } from "@/lib/auth";
import { rateLimit, clearRateLimit } from "@/lib/ratelimit";
import { logActivity, ACTIONS } from "@/lib/activity";
import type { ActionResult } from "@/lib/action";

export async function loginAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const username = String(fd.get("username") ?? "").slice(0, 100);
  const password = String(fd.get("password") ?? "").slice(0, 200);
  const ip = clientIp(await headers());
  const ipKey = `login:ip:${ip}`;
  const userKey = `login:user:${username.toLowerCase()}`;
  // 5 attempts per 15 minutes per IP, and 10 per account (stops distributed guessing).
  const allowed = (await rateLimit(ipKey, 5, 900)) && (await rateLimit(userKey, 10, 900));
  if (!allowed) return { ok: false, error: "Too many sign-in attempts. Wait 15 minutes and try again." };
  const user = await verifyCredentials(username, password);
  if (!user) {
    await logActivity(ACTIONS.AUTH, "user", null, "Failed sign-in attempt", { ip });
    return { ok: false, error: "Incorrect username or password." };
  }
  await clearRateLimit(ipKey);
  await clearRateLimit(userKey);
  await createSession(user.id);
  await logActivity(ACTIONS.AUTH, "user", user.id, "Signed in", { ip });
  redirect("/");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
