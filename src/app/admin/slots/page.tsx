import { redirect } from "next/navigation";
// This tab was merged into /admin/media to keep the admin panel simple.
export default function Moved() { redirect("/admin/media"); }
