/** A small "i" that explains, on hover / keyboard focus / tap, what a field changes and where it shows. No JavaScript needed. */
export function Info({ text }: { text: string }) {
  return <span className="info" tabIndex={0} role="img" aria-label={`Info: ${text}`} data-tip={text}>i</span>;
}
