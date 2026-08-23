/**
 * WALILIENS — subtle custom cursor (desktop only).
 * Default: small white point. Hover interactive: thin cyan circle.
 */
import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);
  const pos = useRef({ x: -100, y: -100 });
  const ring = useRef({ x: -100, y: -100 });

  useEffect(() => {
    // hide on touch
    if ("ontouchstart" in window) return;

    const onMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
    };

    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('a, button, [role="button"], input, textarea, select')) {
        setHovering(true);
      }
    };
    const onOut = () => setHovering(false);

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);

    let raf = 0;
    const tick = () => {
      const dot = dotRef.current;
      const r = ringRef.current;
      if (dot) {
        dot.style.transform = `translate(${pos.current.x - 1.5}px, ${pos.current.y - 1.5}px)`;
      }
      if (r) {
        // smooth follow
        ring.current.x += (pos.current.x - ring.current.x) * 0.16;
        ring.current.y += (pos.current.y - ring.current.y) * 0.16;
        r.style.transform = `translate(${ring.current.x - 14}px, ${ring.current.y - 14}px)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden
        className="w-custom-cursor fixed top-0 left-0 z-[70] pointer-events-none w-[3px] h-[3px] rounded-full bg-white"
      />
      <div
        ref={ringRef}
        aria-hidden
        className="w-custom-cursor fixed top-0 left-0 z-[70] pointer-events-none rounded-full border transition-colors duration-300"
        style={{
          width: 28,
          height: 28,
          borderColor: hovering ? "rgba(0,217,255,0.9)" : "rgba(243,247,250,0.35)",
          borderWidth: hovering ? 1 : 1,
          opacity: hovering ? 1 : 0.7,
        }}
      />
    </>
  );
}
