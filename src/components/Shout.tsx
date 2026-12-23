"use client";

import type { CSSProperties } from "react";
import { useInView } from "./motion/hooks";

/**
 * The giant word that closes the page. Each letter fills with the gradient
 * under the pointer and lets go of it slowly, so passing over leaves a trail.
 */
export default function Shout({
  text,
  fit,
  href,
  label,
}: {
  text: string;
  fit: number;
  href: string;
  label: string;
}) {
  // The last thing on the page: any margin and it would never be reached.
  const ref = useInView<HTMLAnchorElement>("0px");
  const letters = [...text];

  return (
    <a
      ref={ref}
      className="shout"
      href={href}
      aria-label={label}
      style={{ "--fit": fit, "--last": letters.length - 1 } as CSSProperties}
    >
      {letters.map((letter, i) => (
        <i key={i} data-text={letter} style={{ "--i": i } as CSSProperties}>
          {letter}
        </i>
      ))}
    </a>
  );
}
