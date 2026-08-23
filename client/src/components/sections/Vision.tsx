/**
 * WALILIENS — 02 OUR VISION.
 * Headline "LIMITLESS IDEAS. INTELLIGENT SYSTEMS." over Earth-from-space
 * backdrop with a floating 3D Waliliens monogram (metal + glass + cyan rim).
 */
import { lazy, Suspense, useRef, useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/scrollManager";
import SectionKicker from "./SectionKicker";
import StatCounter from "./StatCounter";
import { useRevealLineByLine, useParallax } from "@/hooks/useReveal";
import { ASSETS } from "@/lib/constants";
import { useIsMobile } from "@/hooks/useMobile";
import { useNearViewport } from "@/hooks/useNearViewport";

const VisionCanvas = lazy(() => import("@/components/three/VisionCanvas"));

export default function Vision() {
  const isMobile = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const isNearViewport = useNearViewport(visualRef);

  // Cinematic line-by-line reveal for the vision headline
  useRevealLineByLine(headlineRef, { start: "top 78%", stagger: 0.15 });
  // deeper parallax on the earth backdrop for a floating-in-space feel
  useParallax(backdropRef, { y: -70, start: "top bottom", end: "bottom top" });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      // kicker + paragraph staggered reveal (headline handled by useRevealLineByLine)
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          ease: "quart.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            toggleActions: "play none none reverse",
          },
        }
      );
      gsap.fromTo(
        visualRef.current,
        { opacity: 0, scale: 0.97 },
        {
          opacity: 1,
          scale: 1,
          duration: 1.6,
          ease: "quart.out",
          scrollTrigger: {
            trigger: visualRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );
      if (reduced) return;
      // slow parallax on visual as we scroll through
      gsap.to(visualRef.current, {
        y: -24,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.5,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const reduced =
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  return (
    <section
      id="vision"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden bg-[#02060A] py-28 lg:py-36"
      aria-label="Our vision">
      {/* backdrop — Earth horizon anchored to the bottom like the mockup */}
      <div className="absolute inset-0" ref={backdropRef}>
        <img
          src={ASSETS.spaceVisionBg}
          alt=""
          className="absolute bottom-0 left-0 w-full h-[115%] object-cover object-bottom opacity-90"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#02060A]/75 via-[#02060A]/15 to-[#02060A]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#02060A]/35 via-transparent to-[#02060A]/70" />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-10 grid lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-8 items-center">
        {/* text */}
        <div ref={titleRef} className="opacity-0">
          <SectionKicker>02 — OUR VISION</SectionKicker>
          <h2 ref={headlineRef} className="w-title text-[clamp(1.8rem,4vw,3.2rem)] text-foreground">
            LIMITLESS IDEAS.
            <br />
            INTELLIGENT SYSTEMS.
          </h2>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted-foreground">
            We combine AI, automation and code to create intelligent digital
            systems that move businesses forward.
          </p>

          {/* animated statistics — counters increment on scroll */}
          <div className="mt-12 grid grid-cols-3 gap-8 max-w-md border-t border-white/10 pt-8">
            <StatCounter target={99} suffix="%" label="UPTIME" replay />
            <StatCounter target={24} suffix="/7" label="AI SUPPORT" replay />
            <StatCounter target={10} suffix="+" label="MISSIONS" start="top 90%" replay />
          </div>
        </div>

        {/* 3D visual */}
        <div ref={visualRef} className="relative h-[380px] lg:h-[500px] opacity-0">
          {!reduced && !isMobile && isNearViewport ? (
            <Suspense fallback={<StaticEarthVisual />}>
              <VisionCanvas fallback={<StaticEarthVisual />} />
            </Suspense>
          ) : (
            <StaticEarthVisual />
          )}
          {/* subtle cyan rim under the monogram */}
          <div
            className="absolute left-1/2 top-[26%] -translate-x-1/2 w-40 h-40 rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, rgba(0,217,255,0.18), transparent 70%)",
              filter: "blur(20px)",
            }}
          />
        </div>
      </div>
    </section>
  );
}

function StaticEarthVisual() {
  return (
    <img
      src={ASSETS.earthSpace}
      alt="Earth from space with the Waliliens symbol floating above"
      className="w-full h-full object-cover"
      draggable={false}
    />
  );
}
