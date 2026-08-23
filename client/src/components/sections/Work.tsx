/**
 * WALILIENS — public WORK section (section 03b), powered by the database.
 * Style: Cinematic Dark Luxury (see ideas.md)
 */
import { useRef, useEffect, useState, useCallback } from "react";
import { COLORS } from "@/lib/constants";
import { ArrowUpRight, Orbit } from "lucide-react";
import { gsap } from "@/lib/scrollManager";
import { emitOpenContact } from "@/lib/contactEvent";

export default function Work() {
  type Project = {
    id: number;
    title: string;
    category: string;
    description: string;
    imageUrl: string | null;
    linkUrl: string | null;
  };

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);

  const loadProjects = useCallback(() => {
    const controller = new AbortController();
    fetch("/api/projects", { signal: controller.signal })
      .then(response => (response.ok ? response.json() : []))
      .then(data => setProjects(Array.isArray(data) ? data : []))
      .catch(() => setProjects([]))
      .finally(() => setIsLoading(false));
    return controller;
  }, []);

  useEffect(() => {
    const controller = loadProjects();
    const channel = "BroadcastChannel" in window ? new BroadcastChannel("waliliens-projects") : null;
    if (channel) channel.onmessage = () => loadProjects();
    return () => {
      controller.abort();
      channel?.close();
    };
  }, [loadProjects]);

  // staggered reveal of the project cards as they enter the viewport
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const section = sectionRef.current;
    if (reduced) {
      // no motion: keep all cards instantly visible
      if (section) {
        section.querySelectorAll<HTMLElement>("[data-project-card]").forEach(c => (c.style.opacity = "1"));
      }
      return;
    }
    const ctx = gsap.context(() => {
      if (!section) return;
      const cards = section.querySelectorAll<HTMLElement>("[data-project-card]");
      if (cards.length === 0) return;
      gsap.fromTo(
        cards,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1.0,
          stagger: 0.12,
          ease: "quart.out",
          scrollTrigger: {
            trigger: sectionRef.current as HTMLElement,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [projects]);

  return (
    <section id="work" className="relative overflow-hidden">
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-[#02060A]"
        style={{
          backgroundImage: `radial-gradient(1200px 500px at 70% 0%, rgba(0, 217, 255, 0.06), transparent 60%),
            radial-gradient(800px 400px at 20% 100%, rgba(0, 191, 255, 0.05), transparent 60%)`,
        }}
        aria-hidden
      />

      <div className="relative max-w-[1400px] mx-auto px-6 lg:px-10 py-28 lg:py-36">
        {/* header */}
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-10 items-end mb-14">
          <div>
            <p className="font-display text-[11px] tracking-[0.35em] text-cyan-400 mb-4">
              OUR WORK
            </p>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-medium uppercase leading-[1.1] tracking-tight text-foreground">
              Missions
              <br />
              <span style={{ color: COLORS.cyan }}>Accomplies.</span>
            </h2>
          </div>
          <p className="text-sm text-muted-foreground max-w-md lg:justify-self-end">
            Chaque projet est une mission : objectifs clairs, exécution précise,
            résultats mesurables.
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="h-48 rounded-xl border border-white/5 bg-white/[0.03] animate-pulse"
              />
            ))}
          </div>
        ) : !projects || projects.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-white/10 py-16 text-center">
            <Orbit className="h-8 w-8 text-muted-foreground/60" />
            <p className="text-sm text-muted-foreground max-w-sm">
              Les prochaines missions sont en préparation. Contactez-nous pour lancer
              la vôtre.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => {
              const cardClass = "group relative flex w-full flex-col overflow-hidden rounded-xl border border-white/5 bg-white/[0.025] text-left backdrop-blur-sm opacity-0 transition-all duration-500 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-white/[0.045] focus-visible:outline-2 focus-visible:outline-cyan-400";
              const content = (
                <>
                  <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-cyan-950/35 via-[#071520] to-[#02060A]">
                    <div className="absolute inset-0 grid place-items-center font-display text-[10px] tracking-[0.3em] text-white/25" aria-hidden="true">
                      WALILIENS MISSION
                    </div>
                    {project.imageUrl && (
                      <img
                        src={project.imageUrl}
                        alt={`Aperçu du projet ${project.title}`}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover"
                        onError={event => {
                          event.currentTarget.hidden = true;
                        }}
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <span className="font-display text-[10px] tracking-[0.3em] text-cyan-400/80">
                          {project.category.toUpperCase()}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-300" />
                      </div>
                      <h3 className="mb-2 font-display text-lg font-medium uppercase tracking-tight text-foreground">
                        {project.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{project.description}</p>
                    </div>
                    <div className="mt-6 border-t border-white/5 pt-4 font-display text-[10px] tracking-[0.25em] text-muted-foreground/60">
                      WALILIENS MISSION {String(index + 1).padStart(2, "0")}
                    </div>
                  </div>
                </>
              );

              return project.linkUrl ? (
                <a
                  key={project.id}
                  href={project.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-project-card
                  className={cardClass}>
                  {content}
                </a>
              ) : (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => emitOpenContact(project.category)}
                  data-project-card
                  className={cardClass}
                  aria-label={`Discuter du projet ${project.title}`}>
                  {content}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
