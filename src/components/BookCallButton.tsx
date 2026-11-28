"use client";
import { track } from "@vercel/analytics";
import { pushDataLayerEvent } from "@/components/GoogleTagManager";

/**
 * "Book a call" link to the configured booking page (Calendly, Google Calendar, etc.),
 * shown on Services and Contact. Renders nothing if no booking URL is configured.
 */
export function BookCallButton({ url }: { url?: string }) {
  if (!url) return null;
  return (
    <a
      className="btn ghost"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => { track("book_call_click"); pushDataLayerEvent("book_call_click"); }}
    >
      Book a call
    </a>
  );
}
