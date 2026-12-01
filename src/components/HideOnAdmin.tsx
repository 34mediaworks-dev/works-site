"use client";
import { usePathname } from "next/navigation";
/** Keeps visitor-only things (analytics, tracking, the WhatsApp button) off the private admin pages. */
export function HideOnAdmin({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "";
  return path.startsWith("/admin") ? null : <>{children}</>;
}
