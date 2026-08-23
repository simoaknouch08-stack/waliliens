/**
 * WALILIENS — 03 WHAT WE DO.
 * "SOLUTIONS THAT WORK." + three premium glass cards with 3D tilt hover.
 */
import { useRef, useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/scrollManager";
import SectionKicker from "./SectionKicker";
import { useRevealLineByLine } from "@/hooks/useReveal";
import { Bot, Globe2, Cpu, ArrowRight } from "lucide-react";
import { emitOpenContact } from "@/lib/contactEvent";

const CARDS = [
  {
    icon: Bot,
    title: "AI AUTOMATION",
    service: "AI Automation",
    desc: "Automate repetitive tasks, workflows and processes with intelligent systems.",
  },
  {
    icon: Globe2,
    title: "WEB DEVELOPMENT",
    service: "Web Development",
    desc: "Fast, modern and scalable digital experiences engineered for performance.",
  },
  {
    icon: Cpu,
    title: "AI AGENTS",
    service: "AI Agents",
    desc: "Intelligent AI agents that communicate, analyse and work for your business 24/7.",
  },
];

function ServiceCard({
  icon: Icon,
  title,
  service,
  desc,
  delay,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  service: string;
  desc: string;
  delay: number;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      if (cardRef.current) cardRef.current.style.opacity = "1";
      if (iconRef.current) iconRef.current.style.opacity = "1";
      return;
    }
    const ctx = gsap.context(() => {
      // card rises with stagger delay for a cascading entrance
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 48 },
        {
          opacity: 1,
          y: 0,
          duration: 1.1,
          delay,
          ease: "quart.out",
          scrollTrigger: {
            trigger: cardRef.current,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        }
      );
      // icon pops in a beat after the card (small scale entrance, never from 0)
      gsap.fromTo(
        iconRef.current,
        { opacity: 0, scale: 0.9 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.9,
          delay: delay + 0.18,
          ease: "quart.out",
          scrollTrigger: {
            trigger: cardRef.current,
            start: "top 88%",
            toggleActions: "play none none none",
          },
        }
      );
    });
    return () => ctx.revert();
  }, [delay]);

  const onMove = (e: React.MouseEvent) => {
    const el = innerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateZ(14px)`;
  };
  const onLeave = () => {
    const el = innerRef.current;
    if (!el) return;
    el.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg) translateZ(0px)";
  };

  return (
    <button
      type="button"
      ref={cardRef}
      onClick={() => emitOpenContact(service)}
      aria-label={`Learn more about ${title}`}
      className="opacity-0 h-full w-full text-left rounded-lg focus-visible:outline-2 focus-visible:outline-cyan-400 focus-visible:outline-offset-4"
      onMouseMove={onMove}
      onMouseLeave={onLeave}>
      <div
        ref={innerRef}
        className="w-glass rounded-lg p-8 h-full flex flex-col transition-shadow duration-500 hover:shadow-[0_0_50px_-12px_rgba(0,217,255,0.35)] group">
        <div ref={iconRef} className="opacity-0 w-11 h-11 rounded-md border border-cyan-400/25 flex items-center justify-center mb-7 bg-cyan-400/5 group-hover:border-cyan-400/50 group-hover:bg-cyan-400/10 transition-colors duration-400">
          <Icon className="h-5 w-5 text-cyan-300 stroke-[1.4]" />
        </div>
        <h3 className="font-display text-sm tracking-[0.28em] text-foreground mb-3">
          {title}
        </h3>
        <p className="text-[14px] leading-relaxed text-muted-foreground flex-1">{desc}</p>
        <span className="mt-8 inline-flex items-center gap-2 font-display text-[10px] tracking-[0.3em] text-cyan-300/80 group-hover:text-cyan-300 transition-colors">
          LEARN MORE
          <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </button>
  );
}

export default function Services() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  // cinematic line-by-line reveal for the services headline
  useRevealLineByLine(headlineRef, { start: "top 80%", stagger: 0.14 });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      if (titleRef.current) titleRef.current.style.opacity = "1";
      return;
    }
    const ctx = gsap.context(() => {
      // kicker + paragraph rise (headline lines handled by useRevealLineByLine)
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 44 },
        {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: "quart.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden bg-[#02060A] py-28 lg:py-36"
      aria-label="What we do">
      {/* subtle constellation backdrop */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(1px 1px at 20% 30%, rgba(0,217,255,0.5), transparent), radial-gradient(1px 1px at 70% 60%, rgba(0,217,255,0.35), transparent), radial-gradient(1px 1px at 45% 80%, rgba(138,154,168,0.4), transparent), radial-gradient(1px 1px at 85% 20%, rgba(0,191,255,0.3), transparent)",
          backgroundSize: "100% 100%",
        }}
      />
      <div className="absolute inset-0 bg-[#02060A]/60" />

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-10">
        <div ref={titleRef} className="opacity-0 mb-16 max-w-2xl">
          <SectionKicker>03 — WHAT WE DO</SectionKicker>
          <h2 ref={headlineRef} className="w-title text-[clamp(1.8rem,4vw,3.2rem)] text-foreground">
            SOLUTIONS
            <br />
            THAT WORK.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {CARDS.map((c, i) => (
            <ServiceCard key={c.title} {...c} delay={i * 0.15} />
          ))}
        </div>
      </div>
    </section>
  );
}
