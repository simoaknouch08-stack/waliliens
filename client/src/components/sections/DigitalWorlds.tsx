/**
 * WALILIENS — 04 OUR APPROACH.
 * "WE BUILD DIGITAL WORLDS." over futuristic corridor; camera travels slowly
 * inside the corridor while scrolling (scale + translate parallax).
 */
import { useRef, useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/scrollManager";
import SectionKicker from "./SectionKicker";
import { splitLines } from "@/hooks/useReveal";
import { ASSETS } from "@/lib/constants";

export default function DigitalWorlds() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (!reduced) {
        // cinematic line-by-line reveal for the corridor headline
        const parts = splitLines(headlineRef.current);
        if (parts) {
          gsap.set(parts, { y: "110%", opacity: 0 });
          gsap.to(parts, {
            y: "0%",
            opacity: 1,
            duration: 1.1,
            stagger: 0.14,
            ease: "quart.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 72%",
              toggleActions: "play none none reverse",
            },
          });
        } else if (headlineRef.current) {
          headlineRef.current.style.opacity = "1";
        }
      }
      // kicker + paragraph fade (headline handled line-by-line)
      gsap.fromTo(
        textRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: "quart.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 72%",
            toggleActions: "play none none reverse",
          },
        }
      );
      if (!reduced) {
        // corridor dolly: slow zoom + slight drift into the corridor while pinned
        gsap.to(bgRef.current, {
          scale: 1.22,
          xPercent: 2,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 1.5,
          },
        });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="worlds"
      ref={sectionRef}
      className="relative h-[180vh] w-full overflow-hidden bg-[#02060A]"
      aria-label="We build digital worlds">
      <div className="sticky top-0 h-screen h-dvh w-full overflow-hidden">
        {/* corridor background with dolly travel */}
        <div ref={bgRef} className="absolute inset-[-10%] will-change-transform">
          <img
            src={ASSETS.corridor}
            alt="Futuristic dark metallic technology corridor with subtle cyan light"
            className="w-full h-full object-cover"
            draggable={false}
          />
          <div className="absolute inset-0 bg-[#02060A]/45" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#02060A]/85 via-[#02060A]/20 to-[#02060A]/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#02060A]/90 via-transparent to-[#02060A]/40" />
        </div>

        <div className="relative z-10 h-full flex flex-col justify-center max-w-[1400px] mx-auto px-6 lg:px-10">
          <div ref={textRef} className="opacity-0 max-w-xl">
            <SectionKicker>04 — OUR APPROACH</SectionKicker>
            <h2 ref={headlineRef} className="w-title text-[clamp(1.8rem,4.5vw,3.6rem)] text-foreground">
              WE BUILD DIGITAL
              <br />
              WORLDS.
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted-foreground">
              We turn complex problems into seamless digital systems built for
              performance, automation and results.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
