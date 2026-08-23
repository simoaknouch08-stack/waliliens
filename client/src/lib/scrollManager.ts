/**
 * Centralized scroll architecture — Lenis smooth scroll + GSAP ScrollTrigger sync.
 * Style: slow, intentional, cinematic. No aggressive scroll hijacking.
 */
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let ticker: ((time: number) => void) | null = null;

export function initSmoothScroll() {
  if (typeof window === "undefined") return;
  destroySmoothScroll();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    ScrollTrigger.refresh();
    return;
  }
  lenis = new Lenis({
    duration: 1.2,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  lenis.on("scroll", ScrollTrigger.update);

  // Single driver: GSAP ticker (no extra rAF loop — prevents double-integration
  // of scroll deltas which would overscroll and push scrub tweens to their end)
  ticker = (time: number) => {
    lenis?.raf(time * 1000);
  };
  gsap.ticker.add(ticker);
  gsap.ticker.lagSmoothing(0);
}

export function destroySmoothScroll() {
  if (ticker) {
    gsap.ticker.remove(ticker);
    ticker = null;
  }
  lenis?.destroy();
  lenis = null;
}

/** Smooth-scroll to an anchor id */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { duration: 1.6 });
  } else {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

export { ScrollTrigger, gsap };
