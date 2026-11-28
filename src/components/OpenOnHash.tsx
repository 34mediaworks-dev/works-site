"use client";
import { useEffect } from "react";
/** When the address ends in #something, open any collapsed section around it, scroll there and briefly highlight it. */
export function OpenOnHash() {
  useEffect(() => {
    const run = () => {
      const id = decodeURIComponent(location.hash.slice(1)); const el = id ? document.getElementById(id) : null; if (!el) return;
      for (let d = el.closest("details"); d; d = d.parentElement?.closest("details") ?? null) d.open = true;
      el.scrollIntoView({ block: "center", behavior: "smooth" }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 2500);
    };
    run(); window.addEventListener("hashchange", run); return () => window.removeEventListener("hashchange", run);
  }, []);
  return null;
}
