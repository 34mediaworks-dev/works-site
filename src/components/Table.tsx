export function Table({ head, rows }: { head: string[]; rows: unknown[][] }) {
  return <div className="wrap-x"><table><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.length ? rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c instanceof Date ? c.toISOString().slice(0, 16).replace("T", " ") : String(c ?? "—")}</td>)}</tr>) : <tr><td colSpan={head.length}>Nothing yet.</td></tr>}</tbody></table></div>;
}
