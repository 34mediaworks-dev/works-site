import { AdminShell } from "@/components/AdminShell";
import { SeoForm } from "@/components/SeoForm";
import { getAllSeo, SEO_PATHS } from "@/lib/content";
export default async function Seo() {
  const rows = await getAllSeo();
  return <AdminShell title="SEO"><p className="lead">Override the title and description search engines show for each page. Leave blank to keep the built-in default.</p>
    {SEO_PATHS.map((p) => <SeoForm key={p} path={p} row={rows.find((r) => r.path === p)} />)}
  </AdminShell>;
}
