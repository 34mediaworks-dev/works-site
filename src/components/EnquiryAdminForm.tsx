"use client";
import { updateEnquiry, type ActionState } from "@/app/admin/enquiries/[id]/actions";
import { useActionForm } from "./useActionForm";
import { Info } from "./Info";
export function EnquiryAdminForm({ id, status, notes }: { id: number; status: string; notes: string }) {
  const f = useActionForm<ActionState>(updateEnquiry, {});
  return <form className="f" onSubmit={f.onSubmit} onChange={f.onChange}><input type="hidden" name="id" value={id} />
    <label><span>Status <Info text="Your own tracking label — it is never shown to the client. “new” = unread, “spam” = junk." /></span><select name="status" defaultValue={status}>{["new", "in_progress", "replied", "closed", "spam"].map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select></label>
    <label><span>Private notes <Info text="Only you can see these. Use them for call details, quotes or follow-up reminders." /></span><textarea name="notes" rows={5} maxLength={5000} defaultValue={notes} /></label>
    <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
    <button className="btn" disabled={f.pending}>{f.pending ? "Saving…" : "Save"}</button></form>;
}
