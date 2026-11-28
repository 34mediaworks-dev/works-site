"use client";
import { saveSlot, type SlotState } from "@/app/admin/slots/actions";
import { useActionForm } from "./useActionForm";
export function SlotForm({ name, label, items, mode, interval }: { name: string; label: string; items: string; mode: "static" | "rotate"; interval: number }) {
  const f = useActionForm<SlotState>(saveSlot, {});
  return <form className="f" onSubmit={f.onSubmit} onChange={f.onChange} style={{ marginBottom: "2.5rem", paddingBottom: "1.5rem", borderBottom: "1px solid #222" }}>
    <input type="hidden" name="name" value={name} />
    <h2 style={{ fontSize: "1.25rem" }}>{label}</h2>
    <label>Pictures and/or YouTube links — one per line, as <code>link | description</code>
      <textarea name="items" rows={4} defaultValue={items} placeholder={"https://www.youtube.com/watch?v=XXXXXXXXXXX | Showreel\n/uploads/my-photo.webp | Short description of the photo"} /></label>
    <label>How to show them
      <select name="mode" defaultValue={mode}><option value="static">Just the first one (static)</option><option value="rotate">Rotate through all of them automatically</option></select></label>
    <label>Seconds per picture when rotating (2–30)<input name="interval" type="number" min={2} max={30} step={1} defaultValue={interval} /></label>
    <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
    <button className="btn ghost" disabled={pending} style={{ justifySelf: "start" }}>{pending ? "Saving…" : "Save"}</button>
  </form>;
}
