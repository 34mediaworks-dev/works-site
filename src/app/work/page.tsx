import type { Metadata } from "next";
import { ProjectCard } from "@/components/ProjectCard";
import { getContent, getProjects, withSeo } from "@/lib/content";

export const revalidate = 60;
export async function generateMetadata(): Promise<Metadata> { return withSeo("/work", { title: "Work — Films, Documentaries & Brand Content", description: "Selected films, documentaries and brand content by Yogeshwar R." }); }
export default async function Work() {
  const [projects, lead] = await Promise.all([getProjects(), getContent("work.lead")]);
  return (<><h1>Selected <em>work</em></h1><p className="lead">{lead}</p>
    <section><div className="grid">{projects.map((p) => <ProjectCard key={p.slug} p={p} />)}</div></section></>);
}
