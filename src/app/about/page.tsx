import type { Metadata } from "next";
import Image from "next/image";
import { image } from "@/content/site";
import { getContent, getExpertise, getSlot, splitParas, withSeo } from "@/lib/content";
import { MediaSlot } from "@/components/MediaSlot";

export const revalidate = 60;
export async function generateMetadata(): Promise<Metadata> { return withSeo("/about", { title: "About Yogeshwar R — Filmmaker & Visual Storyteller", description: "Yogeshwar R is a filmmaker, cinematographer and visual storyteller working across documentary filmmaking, commercial content and digital media." }); }
export default async function About() {
  const [introRaw, portrait, eyebrow, greeting, buildingRaw, expertise] = await Promise.all([getContent("about.intro"), getSlot("about.portrait"), getContent("about.eyebrow"), getContent("about.greeting"), getContent("about.building"), getExpertise()]);
  const intro = splitParas(introRaw), building = splitParas(buildingRaw);
  return (<>
    <p className="eyebrow">{eyebrow}</p>
    <div className="split"><div>
      <h1>About <em>Me</em></h1><h2>{greeting}</h2>
      <div className="prose">{intro.map((t, i) => <p key={i}>{t}</p>)}</div>
    </div>{portrait ? <div style={{ borderRadius: "1.25rem", overflow: "hidden" }}><MediaSlot data={portrait} ratio="4/5" priority /></div> : <Image {...image("portrait-yogeshwar")} alt="Yogeshwar R smiling at his desk in front of an orange ring light" priority sizes="(max-width:800px) 100vw, 40vw" />}</div>
    <section><h2>Building <em>.WORKS</em></h2><div className="prose">{building.map((t, i) => <p key={i}>{t}</p>)}</div></section>
    <section><h2>Expertise</h2><ol className="prose">{expertise.map((x) => <li key={x}>{x}</li>)}</ol></section>
  </>);
}
