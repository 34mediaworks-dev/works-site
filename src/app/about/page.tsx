import type { Metadata } from "next";
import Image from "next/image";
import { image } from "@/content/site";
import { getContent, getSlot, splitParas, withSeo } from "@/lib/content";
import { MediaSlot } from "@/components/MediaSlot";

export const revalidate = 60;
export async function generateMetadata(): Promise<Metadata> { return withSeo("/about", { title: "About Yogeshwar R — Filmmaker & Visual Storyteller", description: "Yogeshwar R is a filmmaker, cinematographer and visual storyteller working across documentary filmmaking, commercial content and digital media." }); }
export default async function About() {
  const [introRaw, portrait] = await Promise.all([getContent("about.intro"), getSlot("about.portrait")]);
  const intro = splitParas(introRaw);
  return (<>
    <p className="eyebrow">I believe every story deserves to be seen.</p>
    <div className="split"><div>
      <h1>About <em>Me</em></h1><h2>Hello, I’m Yogeshwar</h2>
      <div className="prose">{intro.map((t, i) => <p key={i}>{t}</p>)}</div>
    </div>{portrait ? <div style={{ borderRadius: "1.25rem", overflow: "hidden" }}><MediaSlot data={portrait} ratio="4/5" priority /></div> : <Image {...image("portrait-yogeshwar")} alt="Yogeshwar R smiling at his desk in front of an orange ring light" priority sizes="(max-width:800px) 100vw, 40vw" />}</div>
    <section><h2>Building <em>.WORKS</em></h2><div className="prose">
      <p>.WORKS is a vision for a creative brand that brings storytelling, visual production and digital experiences together, built on the belief that good creative work should do more than look good. From films and photographs to websites and digital content, the goal is work that is purposeful, cohesive and recognisable.</p>
      <p>The long-term vision is to grow .WORKS into a creative studio working with ambitious brands, independent businesses and people with meaningful stories to tell.</p></div></section>
    <section><h2>Expertise</h2><ol className="prose">{["Creative & artistic skills", "Video editing & post-production", "Leadership & management", "Digital creative services", "Communication & collaboration", "Reliable delivery"].map((x) => <li key={x}>{x}</li>)}</ol></section>
  </>);
}
