// Pure helpers (no database) for the change history: turning saved snapshots into readable text and diffs.
import { parseSlot, itemsSummary } from "./slots";
export type Snap = Record<string, unknown> | null;
export type Entity = "project" | "service" | "content_block" | "setting" | "seo_meta" | "enquiry";
export const ENTITIES: Entity[] = ["project", "service", "content_block", "setting", "seo_meta", "enquiry"];
export const ENTITY_NAME: Record<Entity, string> = { project: "Project", service: "Service", content_block: "Page text / media", setting: "Setting", seo_meta: "Search appearance", enquiry: "Enquiry" };
const HIDDEN = new Set(["id", "createdAt", "updatedAt", "coverMediaId", "sortOrder_"]);
const FIELD_NAME: Record<string, string> = { coverPath: "cover image", coverAlt: "cover description", videoUrl: "video link", sortOrder: "order", adminNotes: "private notes", ogImage: "share image", published: "published" };

/** One readable string per field of a snapshot (slot data becomes a list of its pictures/videos with their times). */
export function flatten(entity: Entity, snap: Snap): Record<string, string> {
  if (!snap) return {};
  const out: Record<string, string> = {};
  if (entity === "content_block" && typeof snap.key === "string" && snap.key.startsWith("slot.")) {
    const d = parseSlot(String(snap.value ?? ""));
    out["where"] = snap.key.replace(/^slot\./, "");
    out["how shown"] = d ? (d.mode === "rotate" ? "rotating through all" : "first one only") : "(empty)";
    out["items"] = d ? itemsSummary(d.items) : "(original picture)";
    return out;
  }
  for (const [k, v] of Object.entries(snap)) { if (HIDDEN.has(k)) continue; out[FIELD_NAME[k] ?? k] = v === null || v === undefined || v === "" ? "-" : typeof v === "boolean" ? (v ? "yes" : "no") : String(v); }
  return out;
}
/** Only the fields that differ. A missing side (created / deleted) shows every field. */
export function diffSnaps(entity: Entity, before: Snap, after: Snap): { field: string; before: string; after: string }[] {
  const a = flatten(entity, before), b = flatten(entity, after);
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => (a[k] ?? "") !== (b[k] ?? "")).map((k) => ({ field: k, before: a[k] ?? "-", after: b[k] ?? "-" }));
}
export const sameSnap = (a: Snap, b: Snap) => JSON.stringify(strip(a)) === JSON.stringify(strip(b));
function strip(s: Snap) { if (!s) return null; const o: Record<string, unknown> = {}; for (const k of Object.keys(s).sort()) if (k !== "createdAt" && k !== "updatedAt") o[k] = s[k]; return o; }
export function changeKind(before: Snap, after: Snap) { return !before ? "created" : !after ? "deleted" : "edited"; }
