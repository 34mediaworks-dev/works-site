// Plain data only — no "server-only" import, so client components (SettingsForm) can use it too.
export const SETTING_FIELDS = [
  { key: "email", label: "Contact email" }, { key: "phone", label: "Contact phone" },
  { key: "handle", label: "Instagram handle shown on site" }, { key: "instagram", label: "Instagram URL" },
  { key: "booking_url", label: "Booking link (Calendly/Google Calendar) shown on site" },
  { key: "owner_notify_email", label: "Where new-enquiry alerts are sent (falls back to OWNER_NOTIFY_EMAIL)" },
] as const;
