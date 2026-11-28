import type { Metadata } from "next";
import { getContent, SEO_DEFAULTS, withSeo } from "@/lib/content";
import { Blocks } from "@/lib/rich";
export const revalidate = 60;
export async function generateMetadata(): Promise<Metadata> { return withSeo("/terms", SEO_DEFAULTS["/terms"]); }
export default async function Terms() {
  return (<article className="prose"><h1>Terms of <em>Use</em></h1><Blocks text={await getContent("legal.terms")} /></article>);
}
