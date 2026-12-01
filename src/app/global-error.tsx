"use client";
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="en"><body style={{ background: "#000", color: "#f4f2ee", fontFamily: "system-ui, sans-serif", padding: "3rem 1.5rem" }}>
    <h1 style={{ fontWeight: 300 }}>Sorry, something went wrong</h1>
    <p>The website could not load just now. Please try again in a moment.</p>
    <button onClick={() => reset()} style={{ padding: ".8rem 2rem", borderRadius: 99, border: 0, background: "#c1121f", color: "#fff", fontSize: "1rem", cursor: "pointer" }}>Try again</button></body></html>;
}
