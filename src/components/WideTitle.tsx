"use client";

import type { CSSProperties, ReactNode } from "react";
import { Letters } from "./motion/Text";

/** The opening of the inner pages: a few words, then a title as wide as the page. */
export default function WideTitle({
  title,
  fit,
  intro,
  count,
  children,
}: {
  title: string;
  /** Font size, in vw, at which the title spans the page. */
  fit: number;
  intro: string;
  count?: number;
  children?: ReactNode;
}) {
  return (
    <section data-tone="a" className="wide">
      {children}
      <p className="wide-intro enter-fade">{intro}</p>
      <h1
        aria-label={count ? `${title}, ${count}` : title}
        style={{ "--fit": fit } as CSSProperties}
      >
        {count && (
          <span
            className="wide-count enter-fade"
            style={{ "--i": 4 } as CSSProperties}
            aria-hidden="true"
          >
            ({count})
          </span>
        )}
        <span className="wide-word" aria-hidden="true">
          <Letters text={title} />
        </span>
      </h1>
    </section>
  );
}
