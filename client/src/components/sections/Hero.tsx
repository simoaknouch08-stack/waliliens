/**
 * WALILIENS — 01 HERO.
 * Full viewport. Desktop uses the Waliliens brand film; mobile keeps the same
 * composition with a lightweight Meknès image. Pinned ascent: image zooms & darkens,
 * cyan beam strengthens. Minimal cinematic composition.
 */
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/scrollManager";
import { useRevealLineByLine } from "@/hooks/useReveal";
import { ASSETS, BRAND } from "@/lib/constants";
import { ArrowDown, ArrowRight } from "lucide-react";
import { emitOpenContact } from "@/lib/contactEvent";
import VideoBackground from "@/components/ui/VideoBackground";

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const kickerRef = useRef<HTMLParagraphElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollIndRef = useRef<HTMLDivElement>(null);

  // Cinematic line-by-line reveal for the hero headline
  useRevealLineByLine(headlineRef, { start: "top top", stagger: 0.14 });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      [kickerRef, taglineRef, ctaRef].forEach((r) => {
        if (r.current) r.current.style.opacity = "1";
      });
      if (headlineRef.current) headlineRef.current.style.opacity = "1";
      return;
    }
    const ctx = gsap.context(() => {
      // entry choreography (once) — staggered brand moment on load
      const tl = gsap.timeline({ delay: 0.4 });
      tl.fromTo(
        kickerRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 1.0, ease: "quart.out" }
      );
      tl.fromTo(
        taglineRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 1.0, ease: "quart.out" },
        "-=0.45"
      );
      tl.fromTo(
        ctaRef.current,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 1.0, ease: "quart.out" },
        "-=0.55"
      );
      tl.fromTo(
        scrollIndRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 1.1, ease: "quart.out" },
        "-=0.3"
      );
      // Pinned ascent phase: camera pushes in, darkens, beam strengthens
      // fromTo is explicit: without it GSAP resolves CSS "none" as brightness(0)
      gsap.fromTo(
        imgRef.current,
        { scale: 1, filter: "brightness(1)" },
        {
          scale: 1.18,
          filter: "brightness(0.55)",
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "+=60%",
            scrub: 1.2,
            pin: true,
          },
        }
      );
      // beam entrance + scroll-driven intensify with a subtle vertical pulse
      gsap.fromTo(
        beamRef.current,
        { opacity: 0, scaleY: 0.6 },
        {
          opacity: 1,
          scaleY: 1,
          duration: 1.6,
          ease: "quart.out",
        }
      );
      gsap.fromTo(
        beamRef.current,
        { opacity: 0.5, scaleY: 0.6 },
        {
          opacity: 1,
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "+=60%",
            scrub: 1.2,
          },
        }
      );
      // content fade out as we ascend
      gsap.to(contentRef.current, {
        opacity: 0,
        y: -60,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=45%",
          scrub: 1,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative h-[200vh] w-full overflow-hidden bg-[#02060A]"
      aria-label="Hero — We don't follow the future, we build it">
      {/* Sticky viewport container */}
      <div className="sticky top-0 h-screen h-dvh w-full overflow-hidden">
        {/* Background: desktop video with a mobile image fallback */}
        <div className="absolute inset-0" ref={imgRef}>
          <img
            src={ASSETS.heroMeknes}
            alt="Aerial night view of Meknès with a cyan energy beam rising to the sky"
            className="absolute inset-0 w-full h-full object-cover"
            draggable={false}
          />
          <VideoBackground
            webm={ASSETS.videoIntroWebm}
            mp4={ASSETS.videoIntroMp4}
            poster={ASSETS.heroMeknes}
            overlayOpacity={0}
            className="z-[1]"
          />
          {/* dark veil preserves headline contrast */}
          <div className="absolute inset-0 z-[2] bg-gradient-to-r from-[#02060A]/75 via-[#02060A]/35 to-[#02060A]/55" />
          <div className="absolute inset-0 z-[2] bg-gradient-to-b from-[#02060A]/50 via-transparent to-[#02060A]/75" />
        </div>

        {/* Cyan beam (separate layer that intensifies) */}
        <div
          ref={beamRef}
          className="absolute left-1/2 bottom-[18%] -translate-x-1/2 w-[2px] h-[82vh] origin-bottom pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, rgba(0,217,255,0.05), rgba(0,217,255,0.9) 40%, rgba(170,240,255,1) 70%, rgba(0,217,255,0))",
            boxShadow: "0 0 40px 8px rgba(0,217,255,0.35)",
            zIndex: 1,
          }}
        />

        {/* Content */}
        <div
          ref={contentRef}
          className="relative z-10 h-full flex flex-col justify-center max-w-[1400px] mx-auto px-6 lg:px-10 pt-16">
          <div className="max-w-[34rem]">
            <p ref={kickerRef} className="font-display text-xs tracking-[0.45em] text-foreground/80 mb-6 opacity-0">
              {BRAND.name}
            </p>
            <h1 ref={headlineRef} className="w-title text-[clamp(2.2rem,6.5vw,5.2rem)] text-foreground leading-[1.05]">
              WE DON&apos;T
              <br />
              FOLLOW THE FUTURE.
              <br />
              <span className="text-cyan-400 w-glow">WE BUILD IT.</span>
            </h1>
            <p ref={taglineRef} className="mt-6 font-display text-sm tracking-[0.35em] text-foreground/90 uppercase opacity-0">
              {BRAND.tagline}.
            </p>
            <div ref={ctaRef} className="mt-10 flex flex-wrap items-center gap-5 opacity-0">
              <a
                href="#services"
                onClick={(e) => {
                  e.preventDefault();
                  const el = document.getElementById("services");
                  el?.scrollIntoView({ behavior: "smooth" });
                }}
                className="group inline-flex items-center gap-2.5 font-display text-xs tracking-[0.3em] text-cyan-300 border-b border-cyan-400/50 pb-1 hover:border-cyan-400 hover:text-cyan-200 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-cyan-400">
                EXPLORE
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <button
                type="button"
                onClick={() => emitOpenContact()}
                className="inline-flex items-center font-display text-xs tracking-[0.3em] border border-cyan-400/40 text-cyan-300 px-5 py-2.5 rounded-full hover:bg-cyan-400/10 hover:border-cyan-400/70 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-cyan-400">
                LET&apos;S TALK
              </button>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div ref={scrollIndRef} className="absolute right-6 lg:right-10 bottom-10 z-10 hidden sm:flex flex-col items-center gap-3 opacity-0">
          <span className="font-display text-[9px] tracking-[0.35em] text-foreground/60 [writing-mode:vertical-rl]">
            SCROLL DOWN
          </span>
          <span className="w-px h-12 bg-gradient-to-b from-cyan-400/80 to-transparent animate-pulse" />
        </div>
        <div className="absolute left-6 bottom-10 z-10 sm:hidden">
          <ArrowDown className="h-4 w-4 text-cyan-400/70 animate-bounce" />
        </div>
      </div>
    </section>
  );
}
