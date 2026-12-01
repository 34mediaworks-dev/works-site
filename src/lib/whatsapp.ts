// Pure helpers (usable from server and client components).
export const DEFAULT_WA_MESSAGE = "Hello Yogeshwar, I came across your work on works34.art and would like to discuss a project. Could you please share your availability and how we can get started? Thank you.";
/** wa.me click-to-chat link for a phone number (any format) with an optional ready-typed message. */
export function waLink(phone: string, message?: string) {
  const d = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${d}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
