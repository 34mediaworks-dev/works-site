import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/content";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const b = process.env.SITE_URL ?? "http://localhost:3000";
  const projects = await getProjects();
  return ["", "/about", "/work", "/services", "/contact", "/privacy-policy", "/terms", ...projects.map((p) => `/work/${p.slug}`)].map((p) => ({ url: b + p, lastModified: new Date() }));
}
