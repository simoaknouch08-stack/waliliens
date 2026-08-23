/**
 * WALILIENS — reusable animated section kicker.
 * "02 — OUR VISION" style labels where the cyan rule draws itself left→right
 * and the label fades up a beat later, powered by useRevealKicker.
 */
import { useRef } from "react";
import { useRevealKicker } from "@/hooks/useReveal";

export default function SectionKicker({
  children,
  className = "",
  start = "top 82%",
}: {
  children: React.ReactNode;
  className?: string;
  start?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useRevealKicker(ref, { start });

  return (
    <p ref={ref} className={`w-section-num flex items-center gap-3 mb-4 ${className}`}>
      <span
        data-kicker-line
        className="block h-px w-8 bg-cyan-400/70 origin-left"
        aria-hidden
      />
      <span data-kicker-label className="block -translate-y-0.5">
        {children}
      </span>
    </p>
  );
}
