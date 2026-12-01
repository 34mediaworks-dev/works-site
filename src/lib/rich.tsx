import type { ReactNode } from "react";
/** "Independent *Creative* Portfolio" → the starred word shown in the site's italic serif style. */
export function emText(text: string): ReactNode[] {
  return text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
}
const slug = (t: string, n: number) => `s${n}-` + t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

/** **bold** and [label](/path-or-https-link) inside a line of long text. */
function inline(text: string, k: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    const b = part.match(/^\*\*([^*]+)\*\*$/);
    if (b) return <strong key={`${k}${i}`}>{b[1]}</strong>;
    const l = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (l) {
      const href = l[2];
      if (href.startsWith("/")) return <a key={`${k}${i}`} href={href}>{l[1]}</a>;
      if (/^https?:\/\//.test(href)) return <a key={`${k}${i}`} href={href} target="_blank" rel="noopener noreferrer">{l[1]}</a>;
      return part; // anything else (javascript: etc.) is shown as plain text, never as a link
    }
    return part;
  });
}

/**
 * Long text for the Privacy and Terms pages: blank line = new paragraph; "## " heading (also builds a contents list);
 * "### " sub-heading; lines starting "- " = bullet list; **bold**; [label](/page) links.
 */
export function Blocks({ text, toc = true }: { text: string; toc?: boolean }) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const heads = blocks.map((b, i) => (b.startsWith("## ") ? { id: slug(b.slice(3), i), title: b.slice(3) } : null)).filter((x): x is { id: string; title: string } => !!x);
  return <>
    {toc && heads.length >= 5 && <nav className="toc" aria-label="Contents"><strong>Contents</strong><ol>{heads.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.title.replace(/^\d+\.\s*/, "")}</a></li>)}</ol></nav>}
    {blocks.map((b, i) => {
      if (b.startsWith("## ")) return <h2 key={i} id={slug(b.slice(3), i)}>{b.slice(3)}</h2>;
      if (b.startsWith("### ")) return <h3 key={i}>{b.slice(4)}</h3>;
      const lines = b.split("\n");
      const parts: ReactNode[] = [];
      let para: string[] = [], list: string[] = [];
      const flushP = () => { if (para.length) parts.push(<p key={`p${parts.length}`}>{inline(para.join(" "), `p${parts.length}`)}</p>); para = []; };
      const flushL = () => { if (list.length) parts.push(<ul key={`l${parts.length}`}>{list.map((x, n) => <li key={n}>{inline(x, `l${parts.length}-${n}`)}</li>)}</ul>); list = []; };
      for (const ln of lines) {
        if (ln.startsWith("- ")) { flushP(); list.push(ln.slice(2)); } else { flushL(); para.push(ln.trim()); }
      }
      flushP(); flushL();
      return <div key={i}>{parts}</div>;
    })}
  </>;
}
