"use client";

import { Arrow, Roll } from "./motion/Text";
import { TransitionLink } from "./PageTransition";

type Tone = "white" | "blue" | "black" | "quiet";

/** A link that looks like a button. Pages get the transition, the rest a plain link. */
export default function Button({
  href,
  children,
  tone,
  small = false,
  label,
  hrefLang,
}: {
  href: string;
  children: string;
  tone: Tone;
  small?: boolean;
  /** What the page transition says. Defaults to the button's own text. */
  label?: string;
  hrefLang?: string;
}) {
  const className = `btn ${tone}${small ? " small" : ""}`;
  const content = (
    <>
      <Roll>{children}</Roll>
      <Arrow />
    </>
  );
  const isPage = href.startsWith("/") && !href.endsWith(".pdf");
  return isPage ? (
    <TransitionLink href={href} label={label ?? children} className={className}>
      {content}
    </TransitionLink>
  ) : (
    <a
      href={href}
      hrefLang={hrefLang}
      className={className}
      target="_blank"
      rel="noopener noreferrer"
    >
      {content}
    </a>
  );
}
