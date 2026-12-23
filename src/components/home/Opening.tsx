"use client";

import { useRef, type ReactNode } from "react";
import { isStill, useScrollFrame } from "../motion/hooks";
import { useScrollTo } from "../SmoothScroll";

/**
 * The hero stays where it is while the section after it slides up and covers
 * it. Expects those two as its children, in this order.
 */
export default function Opening({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const scrollTo = useScrollTo();

  useScrollFrame(() => {
    const [hero, cover] = (ref.current?.children ?? []) as HTMLElement[];
    if (!hero || !cover) return;
    const covered = Math.max(
      0,
      Math.min(1, 1 - cover.getBoundingClientRect().top / hero.offsetHeight),
    );
    hero.style.opacity = Math.min(1, (0.9 - covered) / 0.55).toFixed(3);
    hero.style.transform =
      covered > 0 && !isStill() ? `scale(${(1 - covered * 0.07).toFixed(4)})` : "";
    // Covered, it must not be reachable by the pointer around the edges.
    hero.style.pointerEvents = covered > 0.6 ? "none" : "";
  });

  return (
    <div
      ref={ref}
      className="opening"
      onFocus={(event) => {
        // Going back with the keyboard: the browser believes the hero is visible.
        const hero = ref.current?.children[0];
        if (
          hero?.contains(event.target) &&
          event.target.matches(":focus-visible")
        )
          scrollTo("");
      }}
    >
      {children}
    </div>
  );
}
