import type { ReactNode } from "react";
/** "Independent *Creative* Portfolio" → the starred word shown in the site's italic serif style. */
export function emText(text: string): ReactNode[] {
  return text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
}
/** Long text: blank line = new paragraph, a line starting with "## " = a heading. Used for the Privacy and Terms pages. */
export function Blocks({ text }: { text: string }) {
  return <>{text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((b, i) => b.startsWith("## ") ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i}>{b}</p>)}</>;
}
