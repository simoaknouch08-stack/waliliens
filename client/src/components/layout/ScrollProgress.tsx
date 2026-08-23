/**
 * WALILIENS — vertical scroll progress indicator (desktop only).
 * Numbers 01–06; active section glows cyan. Style: minimal, cinematic.
 */
import { useEffect, useState } from "react";
import { SECTION_IDS } from "@/lib/constants";
import { scrollToId } from "@/lib/scrollManager";

const LABELS: Record<string, string> = {
  hero: "",
  vision: "",
  services: "",
  worlds: "",
  process: "",
  space: "",
};

export default function ScrollProgress() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const count = SECTION_IDS.length;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const idx = SECTION_IDS.indexOf(e.target.id as (typeof SECTION_IDS)[number]);
            if (idx >= 0) setActive(idx);
          }
        });
      },
      { threshold: 0.45 }
    );
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label="Section progress"
      className="fixed left-5 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col gap-0">
      {SECTION_IDS.map((id, i) => {
        const isActive = i === active;
        return (
          <button
            key={id}
            onClick={() => scrollToId(id)}
            aria-label={`Go to section ${String(i + 1).padStart(2, "0")}`}
            className="group relative flex items-center h-14 focus-visible:outline-2 focus-visible:outline-cyan-400 focus-visible:outline-offset-4">
            <span className="w-6 flex justify-start">
              <span className="font-display text-[11px] tracking-[0.25em] text-muted-foreground transition-colors duration-500 group-hover:text-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
            </span>
            <span className="relative ml-1 flex items-center h-10">
              <span className="w-px h-full bg-white/10 absolute left-1/2 -translate-x-1/2" />
              <span
                className={`absolute left-1/2 -translate-x-1/2 rounded-full transition-all duration-500 ${
                  isActive
                    ? "w-[7px] h-[7px] bg-cyan-400 shadow-[0_0_10px_rgba(0,217,255,0.8)]"
                    : "w-[3px] h-[3px] bg-white/25"
                }`}
              />
            </span>
          </button>
        );
      })}
    </nav>
  );
}
