import Link from "next/link";
import { and, desc, eq, inArray, lt } from "drizzle-orm";
import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
import { ActionButton } from "@/components/ActionButton";
import { Info } from "@/components/Info";
import { ENTITIES, ENTITY_NAME, diffSnaps, type Entity, type Snap } from "@/lib/history-pure";
import { revertLog } from "./actions";
type Meta = { revertible?: boolean; ref?: string; label?: string; before?: Snap; after?: Snap; revertOf?: number } | null;
const when = (d: Date) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
const PAGE = 40;
export default async function History({ searchParams }: { searchParams: Promise<{ show?: string; before?: string }> }) {
  const q = await searchParams; const all = q.show === "all"; const before = Number(q.before) || 0;
  const where = and(all ? undefined : inArray(schema.activityLogs.entity, ENTITIES), before ? lt(schema.activityLogs.id, before) : undefined);
  const rows = await db().select({ l: schema.activityLogs, who: schema.adminUsers.name }).from(schema.activityLogs).leftJoin(schema.adminUsers, eq(schema.activityLogs.userId, schema.adminUsers.id)).where(where).orderBy(desc(schema.activityLogs.id)).limit(PAGE + 1);
  const page = rows.slice(0, PAGE), more = rows.length > PAGE;
  const reverted = new Set(page.map((r) => (r.l.meta as Meta)?.revertOf).filter(Boolean) as number[]);
  const latest = new Map<string, number>();
  for (const r of page) { const m = r.l.meta as Meta; if (m?.revertible) { const k = `${r.l.entity}|${m.ref}`; if (!latest.has(k)) latest.set(k, r.l.id); } }
  return <AdminShell title="Activity logs" roles={["owner"]} help="Every change made in the admin, newest first. Open “Compare” to see exactly what changed (before → after). “Revert” puts the earlier version back after you confirm. Reverting is itself logged, so you can undo a revert too.">
    <p><a href="/admin/settings">← Back to Settings</a></p>
    <p><Link href="/admin/activity-logs" style={{ fontWeight: all ? 300 : 600, marginRight: "1rem" }}>Content changes</Link><Link href="/admin/activity-logs?show=all" style={{ fontWeight: all ? 600 : 300 }}>Everything (incl. sign-ins)</Link></p>
    <div className="wrap-x"><table><thead><tr><th>When (IST)<Info text="Indian Standard Time." /></th><th>Who<Info text="The admin user who made the change." /></th><th>What happened<Info text="What was changed and the kind of item." /></th><th>Details<Info text="Compare shows before → after. Revert puts the earlier version back after you confirm." /></th></tr></thead><tbody>
      {page.map(({ l, who }) => {
        const m = l.meta as Meta; const ent = ENTITIES.includes(l.entity as Entity) ? (l.entity as Entity) : null;
        const kind = l.action.split(".")[1] ?? "";
        const diff = ent && m?.revertible ? diffSnaps(ent, m.before ?? null, m.after ?? null) : [];
        const isReverted = reverted.has(l.id), superseded = !!m?.revertible && latest.get(`${l.entity}|${m.ref}`) !== l.id;
        return <tr key={l.id}>
          <td>{when(l.createdAt)}</td><td>{who ?? (l.userId ? `user ${l.userId}` : "—")}</td>
          <td><strong>{m?.label ?? l.action}</strong><br /><span style={{ color: "var(--mut)" }}>{ent ? `${ENTITY_NAME[ent]} · ${m?.revertOf ? "revert" : kind}` : l.action}{l.ip ? ` · ${l.ip}` : ""}</span></td>
          <td style={{ minWidth: "18rem" }}>
            {diff.length > 0 && <details><summary>Compare</summary>
              <div className="wrap-x"><table><thead><tr><th>Field</th><th>Before</th><th>After</th></tr></thead><tbody>{diff.map((d) => <tr key={d.field}><td>{d.field}</td><td><pre style={{ whiteSpace: "pre-wrap", margin: 0, font: "inherit", color: "#ff9a9a" }}>{d.before.slice(0, 1500)}</pre></td><td><pre style={{ whiteSpace: "pre-wrap", margin: 0, font: "inherit", color: "#9ae6a6" }}>{d.after.slice(0, 1500)}</pre></td></tr>)}</tbody></table></div></details>}
            {m?.revertible && (isReverted ? <span style={{ color: "var(--mut)" }}>Already reverted</span>
              : <ActionButton action={revertLog} fields={{ id: String(l.id) }} label="Revert" okText="Reverted." confirm={`Revert “${m.label ?? l.action}” to how it was before ${when(l.createdAt)}?${superseded ? "\n\nNewer changes to this same item exist — they will be overwritten." : ""}\n\nThis will be logged and can be undone.`} />)}
          </td></tr>; })}
      {!page.length && <tr><td colSpan={4}>No changes recorded yet. Every edit you make from now on appears here.</td></tr>}
    </tbody></table></div>
    {more && <p><Link href={`/admin/activity-logs?${all ? "show=all&" : ""}before=${page[page.length - 1].l.id}`}>Older →</Link></p>}
  </AdminShell>;
}
