"use server";
import { headers } from "next/headers";
import { enquirySchema, createEnquiry } from "@/lib/enquiry";
export type FormState = { ok?: boolean; reference?: string; error?: string };
export async function submitEnquiry(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = enquirySchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Please check the highlighted details: " + parsed.error.issues.map((i) => i.path.join(".")).join(", ") };
  if (parsed.data.website) return { ok: true, reference: "WRK-RECEIVED" }; // honeypot hit: pretend success
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim().slice(0, 64);
  try { const r = await createEnquiry(parsed.data, ip); return r.ok ? { ok: true, reference: r.reference } : { error: r.error }; }
  catch { return { error: "Something went wrong on our side. Please email us directly." }; }
}
