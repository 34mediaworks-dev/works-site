"use client";
import { useState } from "react";
import { saveSlot, type SlotState } from "@/app/admin/slots/actions";
import { SECONDS, youTubeId, type SlotItem } from "@/lib/slots";
import { useActionForm } from "./useActionForm";
import { Info } from "./Info";
type Row = { src: string; alt: string; seconds: number };
const typeOf = (src: string) => (youTubeId(src) ? "youtube" : "image") as SlotItem["type"];
const toRow = (x: SlotItem): Row => ({ src: x.src, alt: x.alt, seconds: x.seconds ?? SECONDS[x.type].def });
const thumb = (src: string) => { const id = youTubeId(src); return id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : src; };

/** Lists every picture/video in one place on the site (including the original ones) with a preview and its own on-screen time. */
export function SlotEditor({ name, items, mode, custom, library }: { name: string; items: SlotItem[]; mode: "static" | "rotate"; custom: boolean; library: { path: string; alt: string }[] }) {
  const f = useActionForm<SlotState>(saveSlot, {});
  const [rows, setRows] = useState<Row[]>(items.map(toRow));
  const [how, setHow] = useState(mode);
  const [paste, setPaste] = useState(""); const [pasteAlt, setPasteAlt] = useState("");
  const set = (i: number, p: Partial<Row>) => setRows((r) => r.map((x, n) => (n === i ? { ...x, ...p } : x)));
  const move = (i: number, d: number) => setRows((r) => { const n = [...r]; const j = i + d; if (j < 0 || j >= n.length) return r; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const add = (src: string, alt: string) => { const t = typeOf(src.trim()); setRows((r) => [...r, { src: src.trim(), alt: alt.trim() || (t === "youtube" ? "Video" : ""), seconds: SECONDS[t].def }]); };
  return <form className="f" onSubmit={f.onSubmit} onChange={f.onChange} style={{ margin: "1rem 0 1.5rem" }}>
    <input type="hidden" name="name" value={name} />
    <input type="hidden" name="items" value={JSON.stringify(rows)} />
    <p style={{ color: "var(--mut)", margin: 0 }}>{custom ? "Customised — this is what visitors see." : "Showing the original picture. Change anything below and press Save to customise it."}</p>
    {rows.length === 0 && <p className="err">Nothing here yet — add a picture or video below, or press “Back to original”.</p>}
    {rows.map((r, i) => { const t = typeOf(r.src), lim = SECONDS[t]; return (
      <div key={i} style={{ display: "grid", gridTemplateColumns: "96px 1fr", gap: "1rem", border: "1px solid #222", borderRadius: ".75rem", padding: ".75rem" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumb(r.src)} alt="" style={{ width: 96, height: 72, objectFit: "cover", borderRadius: ".5rem", background: "#111" }} />
        <div style={{ display: "grid", gap: ".5rem" }}>
          <strong>{i + 1}. {t === "youtube" ? "▶ Video" : "Picture"}</strong>
          <label><span>Link or path <Info text="A YouTube link (plays as a video) or a picture: an uploaded path like /uploads/… or an https:// link." /></span><input value={r.src} onChange={(e) => set(i, { src: e.target.value })} maxLength={500} required /></label>
          <label><span>Description <Info text={t === "youtube" ? "Title of the video, read out for blind visitors." : "Describes the picture for blind visitors and Google Images. Required."} /></span><input value={r.alt} onChange={(e) => set(i, { alt: e.target.value })} maxLength={300} /></label>
          <label><span>Stays on screen for (seconds, {lim.min}–{lim.max}) <Info text={t === "youtube" ? "How long this video plays before the next item appears when the place is rotating. Videos start automatically, muted; visitors can tap to hear them. Minimum 30 seconds so there is time to watch." : "How long this picture is shown before the next item appears when the place is rotating. Ignored if only the first one is shown."} /></span>
            <input type="number" min={lim.min} max={lim.max} step={1} value={r.seconds} onChange={(e) => set(i, { seconds: Number(e.target.value) })} /></label>
          <span style={{ display: "inline-flex", gap: ".5rem" }}>
            <button type="button" className="btn ghost" style={{ padding: ".1rem .7rem" }} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
            <button type="button" className="btn ghost" style={{ padding: ".1rem .7rem" }} onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Move down">↓</button>
            <button type="button" className="btn ghost" style={{ padding: ".1rem .7rem" }} onClick={() => setRows((x) => x.filter((_, n) => n !== i))}>Remove</button>
          </span>
        </div>
      </div>); })}
    <fieldset style={{ border: "1px dashed #333", borderRadius: ".75rem", padding: ".75rem" }}><legend>Add <Info text="Paste a YouTube link or an image link/path, or choose one you already uploaded (or a built-in picture)." /></legend>
      <div style={{ display: "grid", gap: ".5rem" }}>
        <input value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="Paste a YouTube link or image link" maxLength={500} aria-label="Link to add" />
        <input value={pasteAlt} onChange={(e) => setPasteAlt(e.target.value)} placeholder="Description (required for pictures)" maxLength={300} aria-label="Description of the item to add" />
        <button type="button" className="btn ghost" style={{ justifySelf: "start" }} disabled={!paste.trim() || rows.length >= 12} onClick={() => { add(paste, pasteAlt); setPaste(""); setPasteAlt(""); }}>Add this link</button>
        {library.length > 0 && <select value="" aria-label="Add from library" onChange={(e) => { const m = library[Number(e.target.value)]; if (m && rows.length < 12) add(m.path, m.alt); }}>
          <option value="">…or choose from the library</option>{library.map((m, i) => <option key={m.path} value={i}>{m.alt.slice(0, 60)}</option>)}</select>}
      </div></fieldset>
    <label><span>How to show them <Info text="“First one only” shows just the top item. “Rotate” cycles through all of them in order, each for its own number of seconds, with dots to jump between them." /></span>
      <select name="mode" value={how} onChange={(e) => setHow(e.target.value as "static" | "rotate")}><option value="static">First one only</option><option value="rotate">Rotate through all, each for its own time</option></select></label>
    <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
    <span style={{ display: "inline-flex", gap: ".75rem", flexWrap: "wrap" }}>
      <button className="btn ghost" disabled={f.pending}>{f.pending ? "Saving…" : "Save"}</button>
      {custom && <button type="submit" name="reset" value="1" className="btn ghost" disabled={f.pending} onClick={(e) => { if (!window.confirm("Remove your changes here and go back to the original picture?")) e.preventDefault(); }}>Back to original</button>}
    </span>
  </form>;
}
