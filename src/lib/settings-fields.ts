// Plain data only — no "server-only" import, so client components (SettingsForm) can use it too.
export const SETTING_FIELDS = [
  { key: "email", label: "Contact email", help: "Shown on the Contact page and in search-engine data. Visitors click it to email you." },
  { key: "phone", label: "Contact phone / WhatsApp number", help: "Shown on the Contact page. The green WhatsApp button on every page and the “Message on WhatsApp” link use this number too — include the country code, e.g. +91 98765 43210." },
  { key: "handle", label: "Instagram handle", help: "The @name shown in the footer and on the Contact page." },
  { key: "instagram", label: "Instagram link", help: "Where the handle links to when clicked. Must start with https://instagram.com/" },
  { key: "booking_url", label: "Booking link (Calendly / Google Calendar)", help: "Powers the “Book a call” buttons on the Contact and Services pages. Blank goes back to the built-in link (calendly.com/works34)." },
  { key: "owner_notify_email", label: "Where new-enquiry alerts go", help: "The inbox that receives an email each time someone submits the contact form. Blank uses the address set up when the site was installed." },
] as const;
