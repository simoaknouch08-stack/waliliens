/**
 * WALILIENS — reusable animated statistic counter.
 * Displays a big number that increments from 0 to its `target` when the
 * element scrolls into view, powered by useCountUp. An optional suffix
 * ("+", "%", "M") is appended once the count settles.
 */
import { useRef } from "react";
import { useCountUp } from "@/hooks/useReveal";

export default function StatCounter({
  target,
  label,
  suffix = "",
  decimals = 0,
  start = "top 85%",
  replay = false,
}: {
  target: number;
  label: string;
  suffix?: string;
  decimals?: number;
  start?: string;
  replay?: boolean;
}) {
  const valueRef = useRef<HTMLSpanElement>(null);
  useCountUp(valueRef, { start, from: 0, decimals, replay });

  return (
    <div className="flex flex-col items-start gap-1">
      <p className="font-display text-[clamp(2rem,4vw,3rem)] font-medium text-foreground leading-none">
        <span
          ref={valueRef}
          data-target={String(target)}
          className="text-cyan-300">
          {target.toLocaleString("en-US", { useGrouping: true })}
        </span>
        {suffix ? (
          <span className="text-cyan-400/80">{suffix}</span>
        ) : null}
      </p>
      <p className="font-display text-[10px] tracking-[0.3em] text-muted-foreground">
        {label}
      </p>
    </div>
  );
}
