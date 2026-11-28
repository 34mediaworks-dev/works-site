"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SearchEntry } from "@/lib/admin-index";
const rank = (e: SearchEntry, terms: string[]) => { const t = e.title.toLowerCase(), h = e.hint.toLowerCase(); let s = 0; for (const w of terms) { if (t.includes(w)) s += 3; else if (h.includes(w)) s += 1; else return 0; } return s; };
/** "Go to…" box: type a word (e.g. “whatsapp”, “privacy”, “hero”) and jump straight to that exact setting. Press / to focus it. */
export function AdminSearch({ entries }: { entries: SearchEntry[] }) {
  const [q, setQ] = useState(""); const [sel, setSel] = useState(0); const input = useRef<HTMLInputElement>(null);
  const hits = useMemo(() => { const terms = q.toLowerCase().split(/\s+/).filter(Boolean); if (!terms.length) return []; return entries.map((e) => ({ e, s: rank(e, terms) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 8).map((x) => x.e); }, [q, entries]);
  useEffect(() => { const k = (ev: KeyboardEvent) => { const t = ev.target as HTMLElement; if (ev.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !t.isContentEditable) { ev.preventDefault(); input.current?.focus(); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  const go = (e: SearchEntry) => { const u = new URL(e.href, location.href); setQ(""); if (u.pathname === location.pathname && u.search === location.search) { if (location.hash === u.hash) window.dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = u.hash; } else location.assign(e.href); };
  return <div role="search" style={{ position: "relative", margin: "0 0 1rem", maxWidth: "32rem" }}>
    <input ref={input} type="search" value={q} placeholder="Go to… (try: whatsapp, privacy, hero, email)  ·  press /" aria-label="Search the admin and jump to a section" aria-controls="admin-search-results" aria-expanded={hits.length > 0} autoComplete="off"
      onChange={(e) => { setQ(e.target.value); setSel(0); }}
      onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, hits.length - 1)); } else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); } else if (e.key === "Enter" && hits[sel]) { e.preventDefault(); go(hits[sel]); } else if (e.key === "Escape") setQ(""); }} />
    {q.trim() && <ul id="admin-search-results" role="listbox" className="search-results">
      {hits.length === 0 && <li style={{ color: "var(--mut)", padding: ".6rem .9rem" }}>Nothing matches “{q}”. Try a shorter word.</li>}
      {hits.map((h, i) => <li key={h.href + h.title} role="option" aria-selected={i === sel}><button type="button" onMouseEnter={() => setSel(i)} onClick={() => go(h)} className={i === sel ? "on" : ""}><strong>{h.title}</strong></button></li>)}
    </ul>}
  </div>;
}
