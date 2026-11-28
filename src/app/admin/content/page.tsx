import { AdminShell } from "@/components/AdminShell";
import { ContentForm } from "@/components/ContentForm";
import { CONTENT, getAllContent } from "@/lib/content";
export default async function Content() {
  const values = await getAllContent();
  const keys = Object.keys(CONTENT) as (keyof typeof CONTENT)[];
  const pages = [...new Set(keys.map((k) => CONTENT[k].page))];
  return <AdminShell title="Pages" help="All the wording on your website, grouped by page. Edit a box and press Save — it appears on the live site within about a minute. Pictures and videos are under Media; projects under Work; services under Services; phone and email under Settings.">
    {pages.map((pg) => <section key={pg} style={{ padding: "1.5rem 0", borderTop: "1px solid #222" }}><h2 style={{ fontSize: "1.5rem" }}>{pg}</h2>
      {keys.filter((k) => CONTENT[k].page === pg).map((k) => <ContentForm key={k} fieldKey={k} label={CONTENT[k].label} help={CONTENT[k].help} long={CONTENT[k].long} value={values[k]} />)}</section>)}
  </AdminShell>;
}
