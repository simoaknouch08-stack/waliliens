/**
 * WALILIENS — 05 HOW IT WORKS.
 * "FROM IDEA TO IMPACT." + animated horizontal 3D workflow.
 * Energy travels CLIENT → AI STRATEGY → AUTOMATION → RESULTS based on scroll.
 */
import { lazy, Suspense, useRef, useEffect, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/scrollManager";
import SectionKicker from "./SectionKicker";
import { useRevealLineByLine } from "@/hooks/useReveal";
import { WORKFLOW_NODES } from "@/components/three/workflowNodes";
import { useIsMobile } from "@/hooks/useMobile";
import { useNearViewport } from "@/hooks/useNearViewport";

const ProcessCanvas = lazy(() => import("@/components/three/ProcessCanvas"));

const ICONS = ["user", "brain", "settings", "trending-up"] as const;

export default function Process() {
  const isMobile = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const isNearViewport = useNearViewport(canvasWrapRef);

  // cinematic line-by-line reveal for the process headline
  useRevealLineByLine(headlineRef, { start: "top 78%", stagger: 0.15 });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      // kicker + paragraph fade (headline lines handled by useRevealLineByLine)
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: "quart.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            toggleActions: "play none none reverse",
          },
        }
      );
      if (!reduced && labelsRef.current) {
        // workflow labels light up one by one as the 3D energy passes through
        gsap.set(labelsRef.current.children, { opacity: 0.35, y: 10 });
        gsap.to(labelsRef.current.children, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.16,
          ease: "quart.out",
          scrollTrigger: {
            trigger: canvasWrapRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        });
      }
      if (!reduced) {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top 70%",
          end: "bottom 40%",
          scrub: 0.8,
          onUpdate: (self) => setProgress(self.progress),
        });
      } else {
        setProgress(1);
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const reduced =
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  return (
    <section
      id="process"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden bg-[#02060A] py-28 lg:py-36"
      aria-label="How it works">
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-10">
        <div ref={titleRef} className="opacity-0 mb-16 max-w-2xl">
          <SectionKicker>05 — HOW IT WORKS</SectionKicker>
          <h2 ref={headlineRef} className="w-title text-[clamp(1.8rem,4vw,3.2rem)] text-foreground">
            FROM IDEA
            <br />
            TO IMPACT.
          </h2>
        </div>

        {/* 3D workflow */}
        <div
          ref={canvasWrapRef}
          className="relative h-[340px] lg:h-[420px] mb-16">
          {!reduced && !isMobile && isNearViewport ? (
            <Suspense fallback={<StaticWorkflow />}>
              <ProcessCanvas progress={progress} fallback={<StaticWorkflow />} />
            </Suspense>
          ) : (
            <StaticWorkflow />
          )}
        </div>

        {/* labels row — light up as the 3D energy travels through */}
        <div ref={labelsRef} className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {WORKFLOW_NODES.map((n, i) => (
            <div
              key={n.name}
              className="border-t border-white/10 pt-4"
              style={{ opacity: i / 3 <= progress ? 1 : 0.35, transition: "opacity 0.4s" }}>
              <p className="font-display text-[11px] tracking-[0.3em] text-cyan-300 mb-2">
                {n.name}
              </p>
              <p className="text-[13px] leading-relaxed text-muted-foreground">{n.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Static fallback when 3D or reduced motion */
function StaticWorkflow() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 h-full items-center">
      {WORKFLOW_NODES.map((n, i) => (
        <div key={n.name} className="flex flex-col items-center text-center gap-3">
          <div className="w-16 h-16 rounded-lg border border-cyan-400/30 bg-cyan-400/5 flex items-center justify-center">
            <span className="font-display text-cyan-300 text-xs tracking-[0.2em]">
              {String(i + 1).padStart(2, "0")}
            </span>
          </div>
          <p className="font-display text-[10px] tracking-[0.25em] text-foreground/80">{n.name}</p>
        </div>
      ))}
    </div>
  );
}
