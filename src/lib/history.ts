import "server-only";
import { and, eq, gt, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { clientIp } from "./auth";
import { ENTITIES, sameSnap, changeKind, type Entity, type Snap } from "./history-pure";

const plain = (row: unknown): Snap => (row ? (JSON.parse(JSON.stringify(row)) as Record<string, unknown>) : null);
const clean = (s: Snap) => { if (!s) return null; const { createdAt: _c, updatedAt: _u, ...rest } = s; return rest; };

/** The current saved state of one thing (null if it doesn't exist). `ref` is the id, key or path that identifies it. */
export async function snapshot(entity: Entity, ref: string | number): Promise<Snap> {
  const d = db();
  switch (entity) {
    case "project": return clean(plain((await d.select().from(schema.projects).where(eq(schema.projects.id, Number(ref))).limit(1))[0]));
    case "service": return clean(plain((await d.select().from(schema.services).where(eq(schema.services.id, Number(ref))).limit(1))[0]));
    case "content_block": { const r = (await d.select().from(schema.contentBlocks).where(eq(schema.contentBlocks.key, String(ref))).limit(1))[0]; return r ? { key: r.key, value: r.value } : null; }
    case "setting": { const r = (await d.select().from(schema.settings).where(eq(schema.settings.key, String(ref))).limit(1))[0]; return r ? { key: r.key, value: r.value } : null; }
    case "seo_meta": return clean(plain((await d.select().from(schema.seoMeta).where(eq(schema.seoMeta.path, String(ref))).limit(1))[0]));
    case "enquiry": { const r = (await d.select().from(schema.enquiries).where(eq(schema.enquiries.id, Number(ref))).limit(1))[0]; return r ? { id: r.id, status: r.status, adminNotes: r.adminNotes } : null; }
  }
}

/** Saves a before/after record in the activity log so the change can be compared and reverted later. Skips no-op saves. */
export async function recordChange(userId: number | null, entity: Entity, ref: string | number, before: Snap, after: Snap, label: string, extra: object = {}) {
  if (sameSnap(before, after)) return;
  await db().insert(schema.activityLogs).values({ userId, action: `${entity}.${changeKind(before, after)}`, entity, entityId: String(ref).slice(0, 40), meta: { revertible: true, ref: String(ref), label, before, after, ...extra }, ip: await clientIp() });
}

/** Writes a snapshot back (or deletes the row when the snapshot is null). */
async function apply(entity: Entity, ref: string, snap: Snap) {
  const d = db(); const s = clean(snap) as Record<string, never> | null;
  switch (entity) {
    case "project": if (!s) await d.delete(schema.projects).where(eq(schema.projects.id, Number(ref))); else await d.insert(schema.projects).values(s as never).onDuplicateKeyUpdate({ set: s as never }); return;
    case "service": if (!s) await d.delete(schema.services).where(eq(schema.services.id, Number(ref))); else await d.insert(schema.services).values(s as never).onDuplicateKeyUpdate({ set: s as never }); return;
    case "content_block": if (!s) await d.delete(schema.contentBlocks).where(eq(schema.contentBlocks.key, ref)); else await d.insert(schema.contentBlocks).values({ key: ref, value: String(s.value) }).onDuplicateKeyUpdate({ set: { value: String(s.value) } }); return;
    case "setting": if (!s) await d.delete(schema.settings).where(eq(schema.settings.key, ref)); else await d.insert(schema.settings).values({ key: ref, value: String(s.value) }).onDuplicateKeyUpdate({ set: { value: String(s.value) } }); return;
    case "seo_meta": if (!s) await d.delete(schema.seoMeta).where(eq(schema.seoMeta.path, ref)); else await d.insert(schema.seoMeta).values(s as never).onDuplicateKeyUpdate({ set: s as never }); return;
    case "enquiry": if (s) await d.update(schema.enquiries).set({ status: s.status as never, adminNotes: (s.adminNotes ?? null) as never }).where(eq(schema.enquiries.id, Number(ref))); return;
  }
}

export type RevertResult = { ok?: boolean; error?: string; message?: string };
/** Puts one logged change back to how it was before. The revert is itself logged (and can be reverted). */
export async function revertChange(logId: number, userId: number): Promise<RevertResult> {
  const [log] = await db().select().from(schema.activityLogs).where(eq(schema.activityLogs.id, logId)).limit(1);
  const m = (log?.meta ?? null) as { revertible?: boolean; ref?: string; label?: string; before?: Snap; after?: Snap } | null;
  if (!log || !m?.revertible || m.ref === undefined || !ENTITIES.includes(log.entity as Entity)) return { error: "That entry can't be reverted." };
  const entity = log.entity as Entity;
  const [done] = await db().select({ id: schema.activityLogs.id }).from(schema.activityLogs).where(and(gt(schema.activityLogs.id, logId), sql`JSON_EXTRACT(${schema.activityLogs.meta}, '$.revertOf') = ${logId}`)).limit(1);
  if (done) return { error: "This change was already reverted." };
  const current = await snapshot(entity, m.ref);
  if (sameSnap(current, m.before ?? null)) return { error: "There is nothing to revert. It already matches the earlier version." };
  try { await apply(entity, m.ref, m.before ?? null); }
  catch { return { error: "Couldn't restore it because something that depends on it changed (for example another item now uses the same web address). Nothing was changed." }; }
  await recordChange(userId, entity, m.ref, current, await snapshot(entity, m.ref), `Reverted: ${m.label ?? entity}`, { revertOf: logId });
  revalidatePath("/", "layout");
  return { ok: true, message: `Restored the earlier version of ${m.label ?? "that item"}.` };
}
