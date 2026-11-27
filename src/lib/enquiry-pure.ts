import { randomBytes } from "node:crypto";
import { z } from "zod";
import { sha256 } from "./crypto";
export const enquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).regex(/^[0-9+()\-\s]*$/).optional().or(z.literal("")),
  service: z.string().trim().max(80).optional().or(z.literal("")),
  message: z.string().trim().min(10).max(5000),
  kind: z.enum(["enquiry", "callback"]).default("enquiry"),
  website: z.string().max(0).optional(), // honeypot: must stay empty
  ts: z.coerce.number(),                  // form render time, for min-fill-time check
});
export const makeReference = () => "WRK-" + new Date().getFullYear() + "-" + randomBytes(3).toString("hex").toUpperCase();
export const dedupeKey = (email: string, message: string) => sha256(email.toLowerCase() + "|" + message.replace(/\s+/g, " ").toLowerCase());

