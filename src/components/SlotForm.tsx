"use client";
import { useRef } from "react";
import { saveSlot, type SlotState } from "@/app/admin/slots/actions";
import { useActionForm } from "./useActionForm";
import { Info } from "./Info";
export function SlotForm({ name, label, items, mode, interval, library }: { name: string; label: string; items: string; mode: "static" | "rotate"; interval: number; library: { path: string; alt: string }[] }) {
  const f = useActionForm<SlotState>(saveSlot, {});
  const box = useRef<HTMLTextAreaElement>(null);
  return <form className="f" onSubmit={f.onSubmit} onChange={f.onChange} style={{ margin: "1rem 0 1.5rem" }}>
    <input type="hidden" name="name" value={name} />
    <label><span>Pictures and/or YouTube links — one per line, as <code>link | description</code> <Info text="A YouTube link plays as a video on the page. An image path or https:// link shows a picture. Leave empty to go back to the original picture. Max 12 lines." /></span>
      <textarea ref={box} name="items" rows={4} defaultValue={items} placeholder={"https://www.youtube.com/watch?v=XXXXXXXXXXX | Showreel\n/uploads/my-photo.webp | Short description of the photo"} /></label>
    {library.length > 0 && <label><span>Add from library <Info text="Adds a line for the chosen uploaded image to the box above — then press Save." /></span>
      <select defaultValue="" onChange={(e) => { const m = library[Number(e.target.value)]; if (m && box.current) { box.current.value = (box.current.value.trim() ? box.current.value.trim() + "\n" : "") + `${m.path} | ${m.alt}`; } e.target.value = ""; }}>
        <option value="">Choose an uploaded image…</option>{library.map((m, i) => <option key={m.path} value={i}>{m.alt.slice(0, 60)}</option>)}</select></label>}
    <label><span>How to show them <Info text="Static shows only the first item. Rotate cycles through all of them automatically, with dots to jump between them; a video pauses the rotation so it can finish playing." /></span>
      <select name="mode" defaultValue={mode}><option value="static">Just the first one (static)</option><option value="rotate">Rotate through all of them automatically</option></select></label>
    <label><span>Seconds per picture when rotating (2–30) <Info text="How long each picture stays before the next one fades in. Ignored when static." /></span><input name="interval" type="number" min={2} max={30} step={1} defaultValue={interval} /></label>
    <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
    <button className="btn ghost" disabled={f.pending} style={{ justifySelf: "start" }}>{f.pending ? "Saving…" : "Save"}</button>
  </form>;
}
