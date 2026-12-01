"use client";
import { saveService, type ActionState } from "@/app/admin/services/actions";
import type { Service } from "@/lib/content";
import { useActionForm } from "./useActionForm";
import { Info } from "./Info";
export function ServiceForm({ s }: { s?: Service & { id?: number } }) {
  const f = useActionForm<ActionState>(saveService, {}, { resetOnSuccess: !s?.id });
  return <form className="f" ref={f.ref} onSubmit={f.onSubmit} onChange={f.onChange}>
    {s?.id && <input type="hidden" name="id" value={s.id} />}
    <label><span>Short name for the system (slug) <Info text="A unique internal name, lowercase with hyphens, e.g. “wedding-films”. Visitors don’t see it." /></span><input name="slug" defaultValue={s?.slug} required minLength={2} maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Lowercase letters, numbers and single hyphens" /></label>
    <label><span>Title <Info text="The service name shown on the Services page and in the contact form’s “What do you need?” list." /></span><input name="title" defaultValue={s?.title} required minLength={2} maxLength={160} /></label>
    <label><span>Description (10-1000 characters) <Info text="The sentence or two under the title on the Services page." /></span><textarea name="description" rows={3} required minLength={10} maxLength={1000} defaultValue={s?.text} /></label>
    <label><span>Order (lower first) <Info text="Controls the position on the Services page and in the contact form list. 0 is first." /></span><input name="sortOrder" type="number" min={-1000} max={1000} step={1} defaultValue={s?.sortOrder ?? 0} /></label>
    <label style={{ flexDirection: "row", display: "flex", gap: ".6rem", alignItems: "center" }}><input type="checkbox" name="published" value="1" defaultChecked={s?.published ?? true} style={{ width: "auto" }} /> <span>Published <Info text="Ticked = visible on the website and in the contact form. Unticked = hidden but kept here." /></span></label>
    <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
    <button className="btn" disabled={f.pending}>{f.pending ? "Saving…" : s?.id ? "Save changes" : "Add service"}</button>
  </form>;
}
