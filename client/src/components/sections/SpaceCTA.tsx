/**
 * WALILIENS — 06 THE JOURNEY CONTINUES + FINAL CTA.
 * Earth from space, cyan signal from Morocco rising into space,
 * "FROM MEKNÈS TO SPACE." then deep-black final CTA.
 */
import { lazy, Suspense, useRef, useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/scrollManager";
import SectionKicker from "./SectionKicker";
import { useRevealLineByLine, useParallax } from "@/hooks/useReveal";
import { ASSETS, BRAND } from "@/lib/constants";
import { emitOpenContact } from "@/lib/contactEvent";
import { ArrowRight } from "lucide-react";
import { useIsMobile } from "@/hooks/useMobile";
import { useNearViewport } from "@/hooks/useNearViewport";

const SpaceCanvas = lazy(() => import("@/components/three/SpaceCanvas"));

export default function SpaceCTA() {
  const isMobile = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const finalRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const finalHeadlineRef = useRef<HTMLHeadingElement>(null);
  const earthBgRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const isNearViewport = useNearViewport(visualRef);

  // cinematic line-by-line reveals for both section headlines
  useRevealLineByLine(headlineRef, { start: "top 75%", stagger: 0.15 });
  useRevealLineByLine(finalHeadlineRef, { start: "top 80%", stagger: 0.15 });
  // earth backdrop drifts upward as we reach space
  useParallax(earthBgRef, { y: -50, start: "top bottom", end: "bottom top" });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      // kicker + paragraph fade (headline lines handled by useRevealLineByLine)
      gsap.fromTo(
        textRef.current,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          ease: "quart.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        }
      );
      // final CTA enters as a full cinematic block
      gsap.fromTo(
        finalRef.current,
        { opacity: 0, y: 46 },
        {
          opacity: 1,
          y: 0,
          duration: 1.4,
          ease: "quart.out",
          scrollTrigger: {
            trigger: finalRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );
      if (reduced) return;
      // slow reveal parallax for the earth visual
      gsap.fromTo(
        ".w-earth-visual",
        { y: 80, opacity: 0.6 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "center center",
            scrub: 1.4,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const reduced =
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  return (
    <section
      id="space"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#02060A]"
      aria-label="From Meknès to space">
      {/* 06 — Earth scene */}
      <div className="relative min-h-screen flex items-center">
        <div className="absolute inset-0" ref={earthBgRef}>
          <img
            src={ASSETS.earthSpace}
            alt="Earth at night seen from space"
            className="w-full h-[120%] object-cover object-center opacity-55"
            draggable={false}
          />
          <div className="absolute inset-0 bg-[#02060A]/55" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#02060A]/95 via-[#02060A]/30 to-transparent" />
        </div>

        {/* 3D earth + beam (desktop) */}
        <div
          ref={visualRef}
          className="w-earth-visual absolute right-0 top-0 h-full w-full lg:w-[55%] hidden sm:block">
          {!reduced && !isMobile && isNearViewport && (
            <Suspense fallback={null}>
              <SpaceCanvas />
            </Suspense>
          )}
        </div>

        <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-10 py-28 lg:py-36 w-full">
          <div ref={textRef} className="opacity-0 max-w-xl">
            <SectionKicker>06 — THE JOURNEY CONTINUES</SectionKicker>
            <h2 ref={headlineRef} className="w-title text-[clamp(1.9rem,4.5vw,3.8rem)] text-foreground">
              FROM MEKNÈS
              <br />
              <span className="text-cyan-400 w-glow">TO SPACE.</span>
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-muted-foreground max-w-md">
              We&apos;re just getting started.
              <br />
              The future is ours to build.
            </p>
            <button
              onClick={() => emitOpenContact()}
              className="group mt-10 inline-flex items-center gap-3 font-display text-xs tracking-[0.3em] text-foreground border border-cyan-400/40 px-6 py-3.5 rounded-full hover:bg-cyan-400/10 hover:border-cyan-400/70 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-cyan-400">
              START YOUR MISSION
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>

      {/* FINAL CTA — deep space */}
      <div className="relative min-h-[70vh] flex items-center justify-center bg-[#02060A]">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(1px 1px at 25% 25%, rgba(243,247,250,0.5), transparent), radial-gradient(1px 1px at 72% 38%, rgba(243,247,250,0.35), transparent), radial-gradient(1px 1px at 40% 70%, rgba(0,217,255,0.4), transparent), radial-gradient(1px 1px at 82% 78%, rgba(243,247,250,0.3), transparent), radial-gradient(1.5px 1.5px at 58% 15%, rgba(0,191,255,0.5), transparent)",
          }}
        />
        <div ref={finalRef} className="opacity-0 relative z-10 text-center px-6 max-w-3xl mx-auto py-24">
          <h2 ref={finalHeadlineRef} className="w-title text-[clamp(1.9rem,5vw,4rem)] text-foreground leading-[1.1]">
            READY TO BUILD
            <br />
            WHAT&apos;S NEXT?
          </h2>
          <p className="mt-5 font-display text-xs tracking-[0.4em] text-muted-foreground uppercase">
            Let&apos;s create something extraordinary.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-5">
            <button
              onClick={() => emitOpenContact()}
              className="group inline-flex items-center gap-3 font-display text-xs tracking-[0.3em] bg-cyan-400/10 text-cyan-200 border border-cyan-400/50 px-7 py-4 rounded-full hover:bg-cyan-400/20 hover:border-cyan-400 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-cyan-400">
              START YOUR MISSION
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <span
              onClick={() => emitOpenContact()}
              role="button"
              tabIndex={0}
              onKeyDown={e => e.key === "Enter" && emitOpenContact()}
              className="font-display text-xs tracking-[0.25em] text-muted-foreground hover:text-cyan-300 transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 underline-offset-4 hover:underline">
              {BRAND.email}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
