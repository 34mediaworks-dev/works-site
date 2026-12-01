import Image from "next/image";
import Link from "next/link";
import { imgDims } from "@/lib/dims";
import type { Project } from "@/lib/content";
export function ProjectCard({ p }: { p: Project }) {
  const d = imgDims(p.cover) ?? { width: 1600, height: 900 };
  return (
    <Link href={`/work/${p.slug}`} className="card">
      <Image src={p.cover} alt={p.alt} width={d.width} height={d.height} sizes="(max-width:800px) 100vw, 400px" />
      <h3>{p.title}</h3><p>{[p.client && p.client !== p.title ? p.client : "", p.tags[0] ?? ""].filter(Boolean).join(" · ")}</p>
    </Link>
  );
}
