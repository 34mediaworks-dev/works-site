import { Info } from "./Info";
/** `head` entries may be "Name" or ["Name", "what this column means"] (shown as an (i)). */
export function Table({ head, rows }: { head: (string | [string, string])[]; rows: unknown[][] }) {
  return <div className="wrap-x"><table><thead><tr>{head.map((h) => { const [t, help] = Array.isArray(h) ? h : [h, ""]; return <th key={t} scope="col">{t}{help && <Info text={help} />}</th>; })}</tr></thead>
    <tbody>{rows.length ? rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c instanceof Date ? c.toISOString().slice(0, 16).replace("T", " ") : String(c ?? "-")}</td>)}</tr>) : <tr><td colSpan={head.length}>Nothing yet.</td></tr>}</tbody></table></div>;
}
