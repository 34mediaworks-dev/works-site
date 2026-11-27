import { AdminShell } from "@/components/AdminShell";
import { ContentForm } from "@/components/ContentForm";
import { CONTENT, getAllContent } from "@/lib/content";
export default async function Content() {
  const values = await getAllContent();
  return <AdminShell title="Content"><p className="lead">Short pieces of text shown on the public pages. Changes appear on the live site within about a minute.</p>
    {(Object.keys(CONTENT) as (keyof typeof CONTENT)[]).map((k) => <ContentForm key={k} fieldKey={k} label={CONTENT[k].label} long={CONTENT[k].long} value={values[k]} />)}
  </AdminShell>;
}
