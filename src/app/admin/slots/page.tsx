import { AdminShell } from "@/components/AdminShell";
import { SlotForm } from "@/components/SlotForm";
import { getAllProjectsAdmin, getSlot } from "@/lib/content";
import { SLOTS, itemsToText } from "@/lib/slots";
export default async function Slots() {
  const projects = await getAllProjectsAdmin();
  const places = [...SLOTS.map((s) => ({ name: s.name as string, label: s.label as string })), ...projects.map((p) => ({ name: `project.${p.slug}`, label: `Project page — ${p.title}` }))];
  const data = await Promise.all(places.map((p) => getSlot(p.name)));
  return <AdminShell title="Media slots">
    <p className="lead">Choose what appears in each place on the site. Paste a <strong>YouTube link</strong> for a video that plays on the page, a picture link (an uploaded file path from the Media page, or any https:// image), or several lines to make a set that rotates. Leave a box empty and save to go back to the original picture.</p>
    {places.map((p, i) => <SlotForm key={p.name} name={p.name} label={p.label} items={data[i] ? itemsToText(data[i]!.items) : ""} mode={data[i]?.mode ?? "static"} interval={data[i]?.interval ?? 5} />)}
  </AdminShell>;
}
