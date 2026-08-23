/**
 * WALILIENS — professional scroll reveal hook suite.
 * Lightweight, reusable GSAP ScrollTrigger reveal primitives used across all
 * sections. All animations respect prefers-reduced-motion.
 *
 * Variants:
 *  - useRevealLineByLine : splits a heading into lines, reveals each one
 *    (clip-path mask + translate) for a cinematic editorial effect.
 *  - useRevealFadeUp : classic premium fade-up entrance with stagger support.
 *  - useParallax : smooth background/visual parallax tied to viewport travel.
 *  - useRevealMask : horizontal clip reveal (left→right wipe).
 *  - useRevealScale : premium scale-up entrance (never from scale 0).
 */
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/scrollManager";

/**
 * Soft, fluid easings. `quart.out` decelerates more gently than power3.out,
 * so reveals settle gradually instead of snapping — the key to a "fluid" feel.
 * `smooth.inOut` is used for symmetric, glassy motion (never for entrances).
 */
export const EASE_OUT = "quart.out";
export const EASE_IN_OUT = "smooth.inOut";

/** Split an element's textContent into per-line spans for line-by-line reveal. */
export function splitLines(el: HTMLElement | null): HTMLSpanElement[] | null {
  if (!el) return null;
  if (el.dataset.splitDone) return Array.from(el.querySelectorAll<HTMLSpanElement>("[data-line]"));
  el.dataset.splitDone = "1";
  el.style.display = "block";
  const original = el.innerHTML;
  el.innerHTML = "";
  const lines = original.split("<br>");
  const parts: HTMLSpanElement[] = [];
  lines.forEach((lineHtml, i) => {
    if (i > 0) {
      const br = document.createElement("br");
      el.appendChild(br);
    }
    const span = document.createElement("span");
    span.dataset.line = "1";
    span.style.display = "inline-block";
    span.innerHTML = lineHtml;
    el.appendChild(span);
    parts.push(span);
  });
  return parts;
}

/**
 * Cinematic line-by-line reveal for headings.
 * Each line slides up from under a clip mask with a small stagger.
 */
export function useRevealLineByLine(
  ref: React.RefObject<HTMLElement | null>,
  options?: {
    start?: string;
    stagger?: number;
    amount?: number;
  }
) {
  const { start = "top 82%", stagger = 0.1, amount = 28 } = options ?? {};
  const linesRef = useRef<HTMLSpanElement[] | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      if (ref.current) ref.current.style.opacity = "1";
      return;
    }
    const parts = splitLines(ref.current);
    linesRef.current = parts;
    if (!parts) {
      if (ref.current) ref.current.style.opacity = "1";
      return;
    }
    const ctx = gsap.context(() => {
      gsap.set(parts, { y: "110%", opacity: 0 });
      gsap.to(parts, {
        y: "0%",
        opacity: 1,
        duration: 1.2,
        stagger,
        ease: EASE_OUT,
        scrollTrigger: {
          trigger: ref.current,
          start,
          toggleActions: "play none none reverse",
        },
      });
    }, ref);
    return () => {
      ctx.revert();
      // restore original markup so a remount can split again
      if (ref.current) delete ref.current.dataset.splitDone;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amount]);
}

/**
 * Premium fade-up entrance. Pass a single element or a NodeList of siblings
 * (for staggered groups).
 */
export function useRevealFadeUp(
  ref: React.RefObject<HTMLElement | null> | React.RefObject<HTMLElement | null>[],
  options?: {
    y?: number;
    duration?: number;
    stagger?: number;
    start?: string;
    once?: boolean;
  }
) {
  const { y = 44, duration = 1.1, stagger = 0, start = "top 85%", once = false } =
    options ?? {};
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const els = Array.isArray(ref) ? ref.map((r) => r.current) : [ref.current];
      els.forEach((el) => {
        if (el) el.style.opacity = "1";
      });
      return;
    }
    const targets = Array.isArray(ref)
      ? ref
          .map((r) => r.current)
          .filter(Boolean) as HTMLElement[]
      : ref.current
        ? [ref.current]
        : [];
    if (targets.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration,
          stagger,
          ease: EASE_OUT,
          scrollTrigger: {
            trigger: targets[0],
            start,
            ...(once ? {} : { toggleActions: "play none none reverse" }),
          },
        }
      );
    }, targets[0]);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Smooth viewport-tied parallax for a background/visual layer. */
export function useParallax(
  ref: React.RefObject<HTMLElement | null>,
  options?: {
    y?: number;
    start?: string;
    end?: string;
    scale?: number;
  }
) {
  const { y = 0, start = "top bottom", end = "bottom top", scale = 1 } =
    options ?? {};
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.to(ref.current, {
        y,
        ...(scale !== 1 ? { scale } : {}),
        ease: "none",
        scrollTrigger: {
          trigger: ref.current,
          start,
          end,
          scrub: 1.8,
        },
      });
    }, ref);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Horizontal wipe reveal (clip-path mask, left → right). */
export function useRevealMask(
  ref: React.RefObject<HTMLElement | null>,
  options?: { start?: string; duration?: number }
) {
  const { start = "top 85%", duration = 1.2 } = options ?? {};
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      if (ref.current) ref.current.style.opacity = "1";
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { opacity: 0, clipPath: "inset(0 100% 0 0)" },
        {
          opacity: 1,
          clipPath: "inset(0 0% 0 0)",
          duration,
          ease: EASE_OUT,
          scrollTrigger: {
            trigger: ref.current,
            start,
            toggleActions: "play none none reverse",
          },
        }
      );
    }, ref);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Premium scale-up entrance (starts at 0.97, never 0). */
export function useRevealScale(
  ref: React.RefObject<HTMLElement | null>,
  options?: { start?: string; from?: number }
) {
  const { start = "top 85%", from = 0.97 } = options ?? {};
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      if (ref.current) ref.current.style.opacity = "1";
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { opacity: 0, scale: from },
        {
          opacity: 1,
          scale: 1,
          duration: 1.4,
          ease: EASE_OUT,
          scrollTrigger: {
            trigger: ref.current,
            start,
            toggleActions: "play none none reverse",
          },
        }
      );
    }, ref);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * Reusable animated section kicker ("01 — WHO WE ARE").
 * The horizontal rule draws itself left→right as the section enters, then
 * the label fades up a beat later. Accepts the raw children (string or JSX).
 */
export function useRevealKicker(
  ref: React.RefObject<HTMLDivElement | null>,
  options?: { start?: string }
) {
  const { start = "top 82%" } = options ?? {};
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !ref.current) return;
    const line = ref.current.querySelector<HTMLSpanElement>("[data-kicker-line]");
    const label = ref.current.querySelector<HTMLSpanElement>("[data-kicker-label]");
    const ctx = gsap.context(() => {
      gsap.set([line, label], { opacity: 0 });
      if (line) {
        gsap.fromTo(
          line,
          { scaleX: 0 },
          {
            scaleX: 1,
            opacity: 1,
            duration: 1.2,
            ease: EASE_OUT,
            scrollTrigger: { trigger: ref.current, start, toggleActions: "play none none reverse" },
          }
        );
      }
      if (label) {
        gsap.to(
          label,
          {
            opacity: 1,
            y: 0,
            duration: 1.0,
            delay: 0.22,
            ease: EASE_OUT,
            scrollTrigger: { trigger: ref.current, start, toggleActions: "play none none reverse" },
          }
        );
      }
    }, ref);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * Slide-in from the left or right with a clip mask. Useful for image cards
 * and asymmetric layouts (works with a Node list for staggered groups).
 */
export function useRevealSlide(
  ref: React.RefObject<HTMLElement | null> | React.RefObject<HTMLElement | null>[],
  options?: {
    direction?: "left" | "right";
    stagger?: number;
    start?: string;
    duration?: number;
  }
) {
  const { direction = "left", stagger = 0, start = "top 85%", duration = 1.1 } =
    options ?? {};
  const clipFrom = direction === "left" ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)";
  const clipTo = "inset(0 0% 0 0%)";
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const els = Array.isArray(ref) ? ref.map((r) => r.current) : [ref.current];
      els.forEach((el) => {
        if (el) el.style.opacity = "1";
      });
      return;
    }
    const targets = Array.isArray(ref)
      ? ref
          .map((r) => r.current)
          .filter(Boolean) as HTMLElement[]
      : ref.current
        ? [ref.current]
        : [];
    if (targets.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { opacity: 0, clipPath: clipFrom },
        {
          opacity: 1,
          clipPath: clipTo,
          duration,
          stagger,
          ease: EASE_OUT,
          scrollTrigger: {
            trigger: targets[0],
            start,
            toggleActions: "play none none reverse",
          },
        }
      );
    }, targets[0]);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * Animated counter that increments from a base value to a target when the
 * element enters the viewport. Reads `data-target` from the element (number,
 * may include thousands separators) and formats the live value with the same
 * separator style. Respects prefers-reduced-motion (shows target directly).
 */
export function useCountUp(
  ref: React.RefObject<HTMLElement | null>,
  options?: {
    start?: string;
    duration?: number;
    from?: number;
    decimals?: number;
    replay?: boolean;
  }
) {
  const {
    start = "top 82%",
    duration = 2.5,
    from = 0,
    decimals = 0,
    replay = false,
  } = options ?? {};
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = ref.current;
    if (!el) return;

    // keep a stable reference to the parsed target (avoid re-parsing issues)
    const targetStr = el.dataset.target ?? "0";
    const target = parseFloat(targetStr.replace(/[^0-9.-]/g, ""));
    if (Number.isNaN(target)) return;

    if (reduced) {
      el.textContent = targetStr;
      return;
    }

    const obj = { val: from };
    const ctx = gsap.context(() => {
      gsap.to(obj, {
        val: target,
        duration,
        ease: "power3.out",
        // replay: restart the count every time the section re-enters the
        // viewport. `play none none reverse` rewinds the tween when leaving
        // (back to `from`), so the next onEnter triggers a fresh count-up.
        scrollTrigger: {
          trigger: el,
          start,
          toggleActions: replay
            ? "restart none none reverse"
            : "play none none none",
        },
        onUpdate: () => {
          let value: string;
          if (decimals > 0) {
            value = obj.val.toFixed(decimals);
          } else {
            value = Math.round(obj.val).toLocaleString("en-US", { useGrouping: true });
          }
          el.textContent = value;
        },
      });
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export { ScrollTrigger, gsap };
