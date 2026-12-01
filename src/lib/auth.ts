import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { newToken, sha256 } from "./crypto";

const COOKIE = "works_admin";
const TTL_MS = 8 * 60 * 60 * 1000;
export type Role = "owner" | "editor";

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim().slice(0, 64);
}
export async function createSession(userId: number, mfaVerified: boolean) {
  const token = newToken();
  await db().delete(schema.sessions).where(lt(schema.sessions.expiresAt, new Date())).catch(() => {});
  await db().insert(schema.sessions).values({ tokenHash: sha256(token), userId, mfaVerified, expiresAt: new Date(Date.now() + TTL_MS) });
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: TTL_MS / 1000 });
}
export async function currentSession(opts: { requireMfa?: boolean } = { requireMfa: true }) {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db().select({ sid: schema.sessions.id, mfa: schema.sessions.mfaVerified, uid: schema.adminUsers.id, email: schema.adminUsers.email, name: schema.adminUsers.name, role: schema.roles.name, mfaEnabled: schema.adminUsers.mfaEnabled, secretEnc: schema.adminUsers.mfaSecretEnc })
    .from(schema.sessions).innerJoin(schema.adminUsers, eq(schema.sessions.userId, schema.adminUsers.id)).innerJoin(schema.roles, eq(schema.adminUsers.roleId, schema.roles.id))
    .where(and(eq(schema.sessions.tokenHash, sha256(token)), gt(schema.sessions.expiresAt, new Date()), eq(schema.adminUsers.active, true))).limit(1);
  if (!row) return null;
  if (opts.requireMfa !== false && !row.mfa) return null;
  return row;
}
/** Use at the top of every admin page / server action. Redirects when unauthenticated. */
export async function requireAdmin(roles: Role[] = ["owner", "editor"]) {
  const s = await currentSession();
  if (!s) redirect("/admin/login");
  if (!roles.includes(s.role as Role)) redirect("/admin/enquiries");
  return s;
}
export async function destroySession() {
  const c = await cookies(); const token = c.get(COOKIE)?.value;
  if (token) await db().delete(schema.sessions).where(eq(schema.sessions.tokenHash, sha256(token)));
  c.delete(COOKIE);
}
export async function logActivity(userId: number | null, action: string, entity?: string, entityId?: string | number, meta?: object) {
  await db().insert(schema.activityLogs).values({ userId, action, entity, entityId: entityId?.toString(), meta, ip: await clientIp() });
}
/** Max 5 failed attempts per email or 20 per IP in 15 minutes. */
export async function loginBlocked(email: string, ip: string) {
  const since = new Date(Date.now() - 15 * 60 * 1000);
  const q = (col: typeof schema.loginAttempts.email | typeof schema.loginAttempts.ip, v: string) =>
    db().select({ n: sql<number>`count(*)` }).from(schema.loginAttempts).where(and(eq(col, v), eq(schema.loginAttempts.success, false), gt(schema.loginAttempts.createdAt, since)));
  const [[a], [b]] = await Promise.all([q(schema.loginAttempts.email, email), q(schema.loginAttempts.ip, ip)]);
  return Number(a.n) >= 5 || Number(b.n) >= 20;
}
