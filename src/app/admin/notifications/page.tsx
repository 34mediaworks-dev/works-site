import { redirect } from "next/navigation";
// This tab was merged into /admin/enquiries to keep the admin panel simple.
export default function Moved() { redirect("/admin/enquiries"); }
