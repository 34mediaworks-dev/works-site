import { randomBytes } from "node:crypto";
import { z } from "zod";
import { sha256 } from "./crypto";
export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name (at least 2 characters).").max(120, "Your name is too long (max 120 characters)."),
  email: z.string().trim().email("Please enter a valid email address, like name@example.com.").max(255, "That email address is too long."),
  phone: z.string().trim().max(40, "Phone number is too long.").regex(/^[0-9+()\-\s]*$/, "Phone can only contain digits, spaces, + ( ) and -.").optional().or(z.literal("")),
  service: z.string().trim().max(80, "Service name is too long.").optional().or(z.literal("")),
  message: z.string().trim().min(10, "Please tell me a little more about your project (at least 10 characters).").max(5000, "Your message is too long (max 5000 characters)."),
  kind: z.enum(["enquiry", "callback"], { errorMap: () => ({ message: "Choose a request type." }) }).default("enquiry"),
  website: z.string().max(0).optional(), // honeypot: must stay empty
  ts: z.coerce.number(),                  // form render time, for min-fill-time check
}).superRefine((v, ctx) => {
  if (v.kind === "callback" && (v.phone ?? "").replace(/\D/g, "").length < 7) ctx.addIssue({ code: "custom", path: ["phone"], message: "For a callback please add a phone number (at least 7 digits) so I can ring you." });
});
export const makeReference = () => "WRK-" + new Date().getFullYear() + "-" + randomBytes(3).toString("hex").toUpperCase();
export const dedupeKey = (email: string, message: string) => sha256(email.toLowerCase() + "|" + message.replace(/\s+/g, " ").toLowerCase());

