"use client";
import { saveService, type ActionState } from "@/app/admin/services/actions";
import type { Service } from "@/lib/content";
import { useActionForm } from "./useActionForm";
export function ServiceForm({ s }: { s?: Service & { id?: number } }) {
  const f = useActionForm<ActionState>(saveService, {}, { resetOnSuccess: !s?.id });
  return <form className="f" ref={f.ref} onSubmit={f.onSubmit} onChange={f.onChange}>
    {s?.id && <input type="hidden" name="id" value={s.id} />}
    <label>Slug (lowercase, hyphens)<input name="slug" defaultValue={s?.slug} required minLength={2} maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Lowercase letters, numbers and single hyphens" /></label>
    <label>Title<input name="title" defaultValue={s?.title} required minLength={2} maxLength={160} /></label>
    <label>Description (10–1000 characters)<textarea name="description" rows={3} required minLength={10} maxLength={1000} defaultValue={s?.text} /></label>
    <label>Order on the Services page (lower numbers first)<input name="sortOrder" type="number" min={-1000} max={1000} step={1} defaultValue={s?.sortOrder ?? 0} /></label>
    <label style={{ flexDirection: "row", display: "flex", gap: ".6rem", alignItems: "center" }}><input type="checkbox" name="published" value="1" defaultChecked={s?.published ?? true} style={{ width: "auto" }} /> Published (visible on the live site)</label>
    <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
    <button className="btn" disabled={f.pending}>{f.pending ? "Saving…" : s?.id ? "Save changes" : "Add service"}</button>
  </form>;
}
