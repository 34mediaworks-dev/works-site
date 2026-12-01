// Plain data only, no "server-only" import, so client components (SettingsForm) can use it too.
/** Social profiles shown on the Contact page. Leave a link blank in Admin → Settings and that button simply doesn't appear. */
export const SOCIALS = [
  { key: "social_youtube", name: "YouTube", hosts: ["youtube.com", "youtu.be"], example: "https://youtube.com/@yourchannel" },
  { key: "social_facebook", name: "Facebook", hosts: ["facebook.com", "fb.com"], example: "https://facebook.com/yourpage" },
  { key: "social_linkedin", name: "LinkedIn", hosts: ["linkedin.com"], example: "https://linkedin.com/in/yourname" },
  { key: "social_x", name: "X (Twitter)", hosts: ["x.com", "twitter.com"], example: "https://x.com/yourname" },
  { key: "social_threads", name: "Threads", hosts: ["threads.net", "threads.com"], example: "https://threads.net/@yourname" },
  { key: "social_behance", name: "Behance", hosts: ["behance.net"], example: "https://behance.net/yourname" },
  { key: "social_vimeo", name: "Vimeo", hosts: ["vimeo.com"], example: "https://vimeo.com/yourname" },
  { key: "social_pinterest", name: "Pinterest", hosts: ["pinterest.com"], example: "https://pinterest.com/yourname" },
  { key: "google_business", name: "Google Business Profile", hosts: ["g.page", "google.com", "goo.gl", "maps.app.goo.gl", "business.google.com"], example: "https://g.page/your-business" },
] as const;

export const SETTING_FIELDS = [
  { key: "email", label: "Contact email", help: "Shown on the Contact page and in search-engine data. Visitors click it to email you." },
  { key: "phone", label: "Contact phone / WhatsApp number", help: "Shown on the Contact page. The green WhatsApp button on every page and the “Message on WhatsApp” link use this number too. Please include the country code, e.g. +91 98765 43210." },
  { key: "handle", label: "Instagram handle", help: "The @name shown in the footer and on the Contact page." },
  { key: "instagram", label: "Instagram link", help: "Where the handle links to when clicked. Must start with https://instagram.com/" },
  { key: "whatsapp_message", label: "WhatsApp opening message", help: "The ready-typed message that appears when a visitor taps the green WhatsApp button or “WhatsApp” on the Contact page. They can edit it before sending. 10-300 characters. Blank uses a polite built-in message." },
  { key: "booking_url", label: "Booking link (Calendly / Google Calendar)", help: "Powers the “Book a call” buttons on the Contact and Services pages. Blank goes back to the built-in link (calendly.com/works34)." },
  { key: "owner_notify_email", label: "Where new-enquiry alerts go", help: "The inbox that receives an email each time someone submits the contact form. Blank uses the address set up when the site was installed." },
  ...SOCIALS.map((x) => ({ key: x.key, label: `${x.name} link`, help: `Adds a “${x.name}” button to the Contact page. Must be an https:// link to ${x.name} (e.g. ${x.example}). Leave blank to hide it.` })),
] as const;
