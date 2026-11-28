import { redirect } from "next/navigation";
// The dashboard was removed: the inbox (Enquiries) is now the home screen.
export default function Moved() { redirect("/admin/enquiries"); }
