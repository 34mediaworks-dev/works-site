"use server";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { verifyPassword, verifyTotp, decrypt } from "@/lib/crypto";
import { clientIp, createSession, currentSession, loginBlocked, logActivity } from "@/lib/auth";
export type LoginState = { error?: string; step?: "mfa" };
const DUMMY = "scrypt$00000000000000000000000000000000$" + "0".repeat(128);
export async function passwordStep(_: LoginState, fd: FormData): Promise<LoginState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 255), pw = String(fd.get("password") ?? ""), ip = await clientIp();
  if (await loginBlocked(email, ip)) return { error: "Too many attempts. Try again in 15 minutes." };
  const [u] = await db().select().from(schema.adminUsers).where(eq(schema.adminUsers.email, email)).limit(1);
  const ok = await verifyPassword(pw, u?.passwordHash ?? DUMMY) && !!u && u.active && u.mfaEnabled;
  await db().insert(schema.loginAttempts).values({ email, ip, success: ok });
  if (!ok || !u) { await logActivity(null, "login.failed", "admin_user", undefined, { email }); return { error: "Invalid credentials." }; }
  await createSession(u.id, false);
  return { step: "mfa" };
}
export async function mfaStep(_: LoginState, fd: FormData): Promise<LoginState> {
  const s = await currentSession({ requireMfa: false }); if (!s) return { error: "Session expired. Start again." };
  const ip = await clientIp();
  if (await loginBlocked(s.email, ip)) return { error: "Too many attempts. Try again in 15 minutes." };
  const ok = !!s.secretEnc && verifyTotp(decrypt(s.secretEnc), String(fd.get("code") ?? "").trim());
  await db().insert(schema.loginAttempts).values({ email: s.email, ip, success: ok });
  if (!ok) return { error: "Invalid code.", step: "mfa" };
  const { sessions } = schema; await db().update(sessions).set({ mfaVerified: true }).where(eq(sessions.id, s.sid));
  await logActivity(s.uid, "login.success", "admin_user", s.uid);
  redirect("/admin/enquiries");
}
