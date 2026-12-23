"use client";

import { useEffect, useEffectEvent, useRef } from "react";

export const isStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The loader or the page transition is covering the page. */
export const isHeld = () => "hold" in document.documentElement.dataset;

/**
 * Marks an element with `data-in` once it has been scrolled into view; the
 * styles in `motion.css` do the rest. An attribute rather than state, so a
 * page full of these does not re-render while it scrolls.
 */
export function useInView<T extends Element>(margin = "0px 0px -14% 0px") {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Already above the fold after a jump down the page: show it as well.
        if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0)
          return;
        element.setAttribute("data-in", "");
        observer.disconnect();
      },
      { rootMargin: margin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [margin]);
  return ref;
}

/** Runs once on mount, then at most once per frame while the page scrolls or resizes. */
export function useScrollFrame(callback: () => void) {
  const run = useEffectEvent(callback);
  useEffect(() => {
    let frame = 0;
    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          run();
        });
      }
    };
    run();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
}

/** Runs on every frame while the element is on screen, with the seconds since the last one. */
export function useFrameInView<T extends Element>(
  callback: (delta: number, element: T) => void,
) {
  const ref = useRef<T>(null);
  const run = useEffectEvent(callback);
  useEffect(() => {
    const element = ref.current;
    if (!element || isStill()) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      run(Math.min(0.05, (now - last) / 1000), element);
      last = now;
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return ref;
}
