import { useEffect, useState } from "react";

const VERIFIED_SIGNALS = [
  { value: "3", label: "Expertises intégrées" },
  { value: "4", label: "Étapes de delivery" },
  { value: "3", label: "Co-founders spécialisés" },
] as const;

export default function TrustSignals() {
  const [projectCount, setProjectCount] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/projects", { signal: controller.signal })
      .then(response => (response.ok ? response.json() : []))
      .then(data => setProjectCount(Array.isArray(data) ? data.length : 0))
      .catch(error => {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        setProjectCount(0);
      });
    return () => controller.abort();
  }, []);

  const signals = [
    {
      value: projectCount === null ? "—" : String(projectCount),
      label: "Missions publiées",
      live: true,
    },
    ...VERIFIED_SIGNALS,
  ];

  return (
    <section
      id="trust"
      aria-label="Trust signals"
      className="relative border-y border-white/[0.06] bg-[#030A10]"
    >
      <div className="mx-auto max-w-[1400px] px-6 py-10 lg:px-10 lg:py-12">
        <div className="mb-8 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <p className="font-display text-[10px] tracking-[0.32em] text-cyan-400">
            BUILT FOR TRUST
          </p>
          <p className="max-w-lg text-sm leading-relaxed text-muted-foreground md:text-right">
            Des repères vérifiables, issus de notre équipe, notre méthode et
            notre portfolio public.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.07] lg:grid-cols-4">
          {signals.map(signal => (
            <div key={signal.label} className="bg-[#061019] px-5 py-7 sm:px-7">
              <dd
                aria-live={
                  "live" in signal && signal.live ? "polite" : undefined
                }
                className="font-display text-3xl font-medium leading-none text-cyan-300 sm:text-4xl"
              >
                {signal.value}
              </dd>
              <dt className="mt-3 font-display text-[9px] uppercase tracking-[0.22em] text-muted-foreground sm:text-[10px]">
                {signal.label}
              </dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
