import { redirect } from "next/navigation";
// This tab was merged into /admin/settings to keep the admin panel simple.
export default function Moved() { redirect("/admin/settings"); }
