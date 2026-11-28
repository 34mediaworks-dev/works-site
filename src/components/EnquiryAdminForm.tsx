"use client";
import { updateEnquiry, type ActionState } from "@/app/admin/enquiries/[id]/actions";
import { useActionForm } from "./useActionForm";
export function EnquiryAdminForm({ id, status, notes }: { id: number; status: string; notes: string }) {
  const f = useActionForm<ActionState>(updateEnquiry, {});
  return <form className="f" onSubmit={f.onSubmit} onChange={f.onChange}><input type="hidden" name="id" value={id} />
    <label>Status<select name="status" defaultValue={status}>{["new", "in_progress", "replied", "closed", "spam"].map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select></label>
    <label>Admin notes (private, up to 5000 characters)<textarea name="notes" rows={5} maxLength={5000} defaultValue={notes} /></label>
    <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
    <button className="btn" disabled={f.pending}>{f.pending ? "Saving…" : "Save"}</button></form>;
}
