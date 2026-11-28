import type { Metadata } from "next";
import { getContent, withSeo } from "@/lib/content";
import { Blocks } from "@/lib/rich";
export const revalidate = 60;
export async function generateMetadata(): Promise<Metadata> { return withSeo("/terms", { title: "Terms of Use", description: "Terms of use for the .WORKS website." }); }
export default async function Terms() {
  return (<article className="prose"><h1>Terms of <em>Use</em></h1><Blocks text={await getContent("legal.terms")} /></article>);
}
