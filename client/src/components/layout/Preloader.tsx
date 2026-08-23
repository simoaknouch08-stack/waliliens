import { useCallback, useEffect, useRef, useState } from "react";
import { ASSETS } from "@/lib/constants";

export default function Preloader({ onDone }: { onDone: () => void }) {
  const [entered, setEntered] = useState(false);
  const [exiting, setExiting] = useState(false);
  const finishedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const finish = useCallback(() => {
    if (finishedRef.current) return;

    finishedRef.current = true;
    setExiting(true);
    exitTimerRef.current = window.setTimeout(onDone, 620);
  }, [onDone]);

  useEffect(() => {
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const frame = window.requestAnimationFrame(() => setEntered(true));
    const displayTimer = window.setTimeout(finish, 1_650);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(displayTimer);
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [finish]);

  return (
    <div
      className={`w-intro fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-[#02060A] ${
        exiting ? "w-intro--exiting pointer-events-none" : ""
      }`}
      data-entered={entered}
      role="status"
      aria-label="WALILIENS is loading">
      <div className="w-intro-bloom pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="w-grain opacity-[0.035]" aria-hidden="true" />

      <div className="relative z-10 flex flex-col items-center gap-5">
        <div className="w-intro-logo-wrap relative overflow-hidden">
          <img
            src={ASSETS.logoSymbol}
            alt="WALILIENS"
            draggable={false}
            className="w-intro-logo h-auto w-48 sm:w-56"
          />
          <span className="w-intro-scan" aria-hidden="true" />
        </div>

        <span className="w-intro-word font-display text-sm tracking-[0.48em] text-cyan-100">
          WALILIENS
        </span>

        <div className="h-px w-44 overflow-hidden bg-white/10">
          <div className="w-intro-line h-full origin-left bg-cyan-300 shadow-[0_0_12px_rgba(45,241,224,0.8)]" />
        </div>
      </div>
    </div>
  );
}
