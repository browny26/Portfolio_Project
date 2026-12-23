"use client";

import type { Line } from "@/i18n/types";
import { Fragment, useRef, type CSSProperties, type ReactNode } from "react";
import { isStill, useInView, useScrollFrame } from "./hooks";

const index = (i: number) => ({ "--i": i }) as CSSProperties;

/** The word's letters rise one after the other when the page opens. */
export function Letters({ text }: { text: string }) {
  return [...text].map((letter, i) => (
    <span
      key={i}
      className="enter-letter"
      style={{ ...index(i), whiteSpace: "pre" }}
    >
      {letter}
    </span>
  ));
}

/** A word that goes from blurred to sharp as it comes into view. */
export function Soft({ children }: { children: ReactNode }) {
  const ref = useInView<HTMLSpanElement>("0px 0px -22% 0px");
  return (
    <span ref={ref} className="soft">
      <span>{children}</span>
    </span>
  );
}

const STROKES = [
  { color: "#2f6bff", path: "M3 9C60 4 120 11 180 6S270 5 297 8" },
  { color: "#8ec1ff", path: "M3 8C100 3 200 12 297 5" },
];

/** A phrase with a brush stroke that paints itself underneath. */
function Marked({ children, stroke }: { children: ReactNode; stroke: number }) {
  const ref = useInView<HTMLSpanElement>("0px 0px -22% 0px");
  const { color, path } = STROKES[stroke % STROKES.length];
  return (
    <span ref={ref} className="marked">
      {children}
      <svg aria-hidden="true" viewBox="0 0 300 14" preserveAspectRatio="none">
        <path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}

/** Section titles: each line rises from behind its own edge when scrolled to. */
export function Lines({
  lines,
  as: Tag = "h2",
  className = "h2",
}: {
  lines: Line[];
  as?: "h2" | "p";
  className?: string;
}) {
  const ref = useInView<HTMLHeadingElement & HTMLParagraphElement>();
  return (
    <Tag ref={ref} className={`lines ${className}`}>
      {lines.map((line, i) => (
        <span key={i} style={index(i)}>
          <span>
            {typeof line === "string"
              ? line
              : line.map((part, j) => {
                  if (typeof part === "string") {
                    return <Fragment key={j}>{part}</Fragment>;
                  }
                  return "soft" in part ? (
                    <Soft key={j}>{part.soft}</Soft>
                  ) : (
                    <Marked key={j} stroke={i}>
                      {part.mark}
                    </Marked>
                  );
                })}
          </span>
          {/* Keeps the lines apart when the title is read as plain text. */}
          {i < lines.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}

/** A paragraph whose words light up as it moves up the screen. */
export function Fill({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useScrollFrame(() => {
    const p = ref.current;
    if (!p || isStill()) return;
    const box = p.getBoundingClientRect();
    const view = window.innerHeight;
    const progress = (view * 0.88 - box.top) / (view * 0.42 + box.height * 0.6);
    const words = p.children;
    for (let i = 0; i < words.length; i++) {
      (words[i] as HTMLElement).style.opacity =
        progress * words.length > i ? "1" : "0.2";
    }
  });
  return (
    <p ref={ref} className="fill">
      {text.split(" ").map((word, i) => (
        <span key={i}>{word} </span>
      ))}
    </p>
  );
}

/** Anything else that comes up as it is scrolled to. `order` staggers siblings. */
export function Reveal({
  as: Tag = "div",
  className = "",
  order = 0,
  wipe = false,
  children,
}: {
  as?: "div" | "p" | "li" | "dl";
  className?: string;
  order?: number;
  /** Uncover from the top, for images and panels, instead of fading in. */
  wipe?: boolean;
  children: ReactNode;
}) {
  const ref = useInView<HTMLElement>("0px 0px -8% 0px");
  return (
    <Tag
      ref={ref as never}
      className={`${wipe ? "wipe" : "reveal"} ${className}`}
      style={index(order)}
    >
      {children}
    </Tag>
  );
}

/** A label that rolls over on hover. The hover itself is on the link around it. */
export function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span data-text={children}>{children}</span>
    </span>
  );
}

export function Arrow() {
  return (
    <span className="arrow" aria-hidden="true">
      ↗
    </span>
  );
}
