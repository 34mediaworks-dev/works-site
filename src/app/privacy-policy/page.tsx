import type { Metadata } from "next";
import { getContent, SEO_DEFAULTS, withSeo } from "@/lib/content";
import { Blocks } from "@/lib/rich";
export const revalidate = 60;
export async function generateMetadata(): Promise<Metadata> { return withSeo("/privacy-policy", SEO_DEFAULTS["/privacy-policy"]); }
export default async function Privacy() {
  return (<article className="prose"><h1>Privacy <em>Policy</em></h1><Blocks text={await getContent("legal.privacy")} /></article>);
}
