/**
 * WALILIENS — transparent navbar, blurs & darkens on scroll. Minimal.
 * Style: Cinematic Dark Luxury (ideas.md)
 */
import { useEffect, useState } from "react";
import { BRAND } from "@/lib/constants";
import { scrollToId } from "@/lib/scrollManager";
import { emitOpenContact } from "@/lib/contactEvent";
import BrandMark from "@/components/ui/BrandMark";
import { Menu, X } from "lucide-react";

const LINKS = [
  { label: "WORK", target: "work" },
  { label: "SERVICES", target: "services" },
  { label: "ABOUT", target: "vision" },
  { label: "TEAM", target: "team" },
  { label: "CONTACT", action: "contact" },
];

function isTargetLink(link: {
  label: string;
  target?: string;
  action?: string;
}): link is { label: string; target: string } {
  return typeof link.target === "string";
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousRootOverflow = document.documentElement.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.overflow = previousRootOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMobileOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  const activateLink = (link: (typeof LINKS)[number]) => {
    setMobileOpen(false);
    if (isTargetLink(link)) {
      window.requestAnimationFrame(() => scrollToId(link.target));
    }
    else emitOpenContact();
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled || mobileOpen
          ? "bg-[#02060A]/75 backdrop-blur-md border-b border-white/5"
          : "bg-transparent"
      }`}
      role="banner"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
        <button
          onClick={() => scrollToId("hero")}
          className="flex items-center gap-2.5 group focus-visible:outline-2 focus-visible:outline-cyan-400"
          aria-label="WALILIENS — return to top"
        >
          <BrandMark size={28} />
          <span className="font-display text-sm font-medium tracking-[0.3em] text-foreground">
            {BRAND.name}
          </span>
        </button>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {LINKS.map(l => (
            <button
              key={l.label}
              onClick={() =>
                isTargetLink(l) ? scrollToId(l.target) : emitOpenContact()
              }
              className="font-display text-[11px] tracking-[0.25em] text-muted-foreground hover:text-foreground transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              {l.label}
            </button>
          ))}
          <button
            onClick={() => emitOpenContact()}
            className="font-display text-[11px] tracking-[0.25em] border border-cyan-400/40 text-cyan-300 px-4 py-1.5 rounded-full hover:bg-cyan-400/10 hover:border-cyan-400/70 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            LET&apos;S TALK
          </button>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={() => emitOpenContact()}
            className="font-display text-[10px] tracking-[0.2em] border border-cyan-400/40 text-cyan-300 px-3 py-1.5 rounded-full focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            CONTACT
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(open => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-foreground transition-colors hover:border-cyan-400/50 hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-x-0 bottom-0 top-16 md:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-[#02060A]/75 backdrop-blur-sm"
          />
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="relative mx-4 mt-3 overflow-hidden rounded-2xl border border-white/10 bg-[#06111A]/95 p-3 shadow-2xl shadow-black/50"
          >
            {LINKS.map((link, index) => (
              <button
                key={link.label}
                type="button"
                onClick={() => activateLink(link)}
                className="group flex w-full items-center justify-between border-b border-white/[0.06] px-4 py-4 text-left font-display text-xs tracking-[0.25em] text-foreground transition-colors last:border-0 hover:bg-cyan-400/[0.06] hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <span>{link.label}</span>
                <span className="text-[10px] text-cyan-400/55" aria-hidden>
                  {String(index + 1).padStart(2, "0")}
                </span>
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
