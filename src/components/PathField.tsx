"use client";
/** Read-only text box that selects its whole content when clicked, so a path/link can be copied in one step. */
export function PathField({ value, label }: { value: string; label?: string }) {
  return <input readOnly value={value} aria-label={label} onFocus={(e) => e.currentTarget.select()} />;
}
