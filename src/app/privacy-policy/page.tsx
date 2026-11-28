import type { Metadata } from "next";
import { getContent, withSeo } from "@/lib/content";
import { Blocks } from "@/lib/rich";
export const revalidate = 60;
export async function generateMetadata(): Promise<Metadata> { return withSeo("/privacy-policy", { title: "Privacy Policy", description: "How .WORKS collects and uses enquiry information." }); }
export default async function Privacy() {
  return (<article className="prose"><h1>Privacy <em>Policy</em></h1><Blocks text={await getContent("legal.privacy")} /></article>);
}
