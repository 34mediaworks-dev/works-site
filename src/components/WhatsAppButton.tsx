"use client";
import { track } from "@vercel/analytics";
import { pushDataLayerEvent } from "@/components/GoogleTagManager";
import { DEFAULT_WA_MESSAGE, waLink } from "@/lib/whatsapp";

/**
 * Floating WhatsApp click-to-chat button, shown on every page. Free alternative to SMS —
 * opens WhatsApp (app or web) with the site's number and a pre-filled enquiry message.
 * Renders nothing if no phone number is configured.
 */
export function WhatsAppButton({ phone, message }: { phone: string; message?: string }) {
  const digits = phone.replace(/[^\d]/g, "");
  if (!digits) return null;
  const href = waLink(phone, message || DEFAULT_WA_MESSAGE);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-fab"
      aria-label="Chat on WhatsApp"
      onClick={() => { track("whatsapp_click"); pushDataLayerEvent("whatsapp_click"); }}
    >
      <svg viewBox="0 0 32 32" width="28" height="28" fill="currentColor" aria-hidden="true">
        <path d="M16.004 3C9.096 3 3.5 8.597 3.5 15.505c0 2.355.654 4.552 1.79 6.43L3 29l7.236-2.256a12.42 12.42 0 0 0 5.768 1.42h.004c6.907 0 12.503-5.597 12.503-12.505C28.511 8.75 22.912 3 16.004 3Zm0 22.73h-.003a10.36 10.36 0 0 1-5.284-1.448l-.379-.225-3.829 1.194 1.21-3.735-.247-.384a10.223 10.223 0 0 1-1.573-5.428c0-5.675 4.618-10.292 10.31-10.292 2.755 0 5.345 1.072 7.29 3.019a10.233 10.233 0 0 1 3.016 7.29c0 5.676-4.618 10.293-10.311 10.293Zm5.65-7.71c-.31-.155-1.831-.903-2.114-1.007-.284-.103-.49-.155-.697.156-.207.31-.8 1.006-.981 1.213-.18.207-.362.233-.671.078-.31-.155-1.307-.482-2.49-1.537-.92-.82-1.541-1.833-1.722-2.143-.18-.31-.019-.477.136-.631.14-.139.31-.362.465-.543.155-.18.207-.31.31-.517.103-.207.052-.388-.026-.543-.078-.155-.697-1.68-.955-2.3-.252-.604-.508-.523-.697-.533-.18-.009-.388-.011-.595-.011-.207 0-.543.078-.827.388-.284.31-1.084 1.06-1.084 2.583 0 1.523 1.11 2.996 1.265 3.203.155.207 2.185 3.335 5.293 4.677.74.32 1.317.511 1.767.654.742.236 1.418.203 1.952.123.596-.089 1.831-.748 2.09-1.47.258-.723.258-1.342.18-1.47-.077-.129-.284-.207-.594-.362Z" />
      </svg>
    </a>
  );
}
