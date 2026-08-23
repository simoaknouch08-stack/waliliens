/**
 * WALILIENS — 07 THE CREW.
 * Team section: Mohamed Aknouche, Mehdi Mehtat, Hemza Battas.
 * Style: Cinematic Dark Luxury (ideas.md) — monogram avatars, stagger reveal.
 */
import { useRef, useEffect } from "react";
import { gsap } from "@/lib/scrollManager";
import { useRevealFadeUp } from "@/hooks/useReveal";
import SectionKicker from "./SectionKicker";
import { User, Code2, Workflow, Sparkles } from "lucide-react";

type Member = {
  name: string;
  role: string;
  icon: typeof Code2;
};

const MEMBERS: Member[] = [
  { name: "Mohamed Aknouche", role: "Co-Founder — Web & Code", icon: Code2 },
  { name: "Mehdi Mehtat", role: "Co-Founder — AI & Systems", icon: Sparkles },
  { name: "Hemza Battas", role: "Co-Founder — Automation & Ops", icon: Workflow },
];

export default function Team() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const membersRef = useRef<HTMLUListElement>(null);

  const memberRefs = useRef<React.RefObject<HTMLLIElement | null>[]>(
    MEMBERS.map(() => ({ current: null }))
  );
  useRevealFadeUp(memberRefs.current, { y: 44, stagger: 0.14, start: "top 84%" });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (reduced) return;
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
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );
      if (membersRef.current) {
        gsap.fromTo(
          membersRef.current,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.9,
            ease: "quart.out",
            scrollTrigger: {
              trigger: membersRef.current,
              start: "top 86%",
              toggleActions: "play none none none",
            },
          }
        );
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="team"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#02060A] py-28 lg:py-36"
      aria-label="Our team">
      {/* subtle radial glow behind the heading */}
      <div
        className="absolute left-1/2 top-0 -translate-x-1/2 w-[900px] h-[500px] pointer-events-none"
        style={{
          background: "radial-gradient(ellipse, rgba(0,217,255,0.07), transparent 65%)",
        }}
        aria-hidden
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-10">
        <div ref={titleRef} className="max-w-2xl opacity-0">
          <SectionKicker>07 — THE CREW</SectionKicker>
          <h2 className="w-title text-[clamp(1.8rem,4vw,3rem)] text-foreground">
            THREE MAKERS.
            <br />
            ONE MISSION TO SPACE.
          </h2>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted-foreground">
            A small, focused crew from Meknès building intelligent digital
            systems — and aiming higher with every mission.
          </p>
        </div>

        <ul
          ref={membersRef}
          className="mt-14 grid md:grid-cols-3 gap-6">
          {MEMBERS.map((member, i) => (
            <li
              key={member.name}
              ref={(el) => {
                (memberRefs.current[i] as { current: HTMLLIElement | null }).current = el;
              }}
              className="w-glass rounded-lg p-8 flex flex-col items-start gap-6 opacity-0 group transition-shadow duration-500 hover:shadow-[0_0_50px_-12px_rgba(0,217,255,0.35)]">
              <div className="w-12 h-12 rounded-full border border-cyan-400/25 bg-cyan-400/5 flex items-center justify-center group-hover:border-cyan-400/50 group-hover:bg-cyan-400/10 transition-colors duration-400">
                <User className="h-5 w-5 text-cyan-300 stroke-[1.4]" />
              </div>
              <div>
                <h3 className="font-display text-[15px] tracking-wide text-foreground">
                  {member.name}
                </h3>
                <p className="mt-2 flex items-center gap-2 font-display text-[10px] tracking-[0.28em] text-cyan-300/80 uppercase">
                  <member.icon className="h-3 w-3" />
                  {member.role}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
