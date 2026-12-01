"use client";
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="en"><body style={{ background: "#000", color: "#f4f2ee", fontFamily: "system-ui, sans-serif", padding: "4rem 1.5rem", maxWidth: 640, margin: "0 auto", lineHeight: 1.6 }}>
    <p style={{ color: "#c1121f", letterSpacing: ".15em", textTransform: "uppercase", fontSize: ".8rem" }}>.WORKS</p>
    <h1 style={{ fontWeight: 300, fontSize: "2rem" }}>Sorry, the website could not load</h1>
    <p>This is a problem on my side, not yours. Please try again in a moment. If it keeps happening, you can reach me at the contact details on my home page or by WhatsApp.</p>
    <p><button onClick={() => reset()} style={{ padding: ".8rem 2rem", borderRadius: 99, border: 0, background: "#c1121f", color: "#fff", fontSize: "1rem", cursor: "pointer" }}>Try again</button>{" "}
      <a href="/" style={{ color: "#f4f2ee", marginLeft: "1rem" }}>Go to the home page</a></p>
    {error.digest ? <p style={{ opacity: .6, fontSize: ".85rem" }}>Reference: {error.digest}</p> : null}
  </body></html>;
}
