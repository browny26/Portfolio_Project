"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Fragment, useEffect, useMemo, useRef } from "react";
import ArrowLabel from "@/components/ArrowLabel";
import { TransitionLink } from "@/components/PageTransition";
import { cvLinks, localeNames } from "@/i18n/config";
import { useI18n } from "@/i18n/provider";

gsap.registerPlugin(ScrollTrigger);

// Spacing of the words along the scrubbed timeline, in timeline seconds: each
// word lights over WORD_LENGTH, starting WORD_STEP after the previous one.
const WORD_STEP = 0.35;
const WORD_LENGTH = 0.5;

/**
 * The bio, lit word by word as it scrolls past. The home page shows the short
 * version with a way through to the About page; the About page shows the full
 * one, closed by the facts.
 */
export default function AboutSection({ full = false }: { full?: boolean }) {
  const { t, href, lang } = useI18n();
  const copy = full ? t.about : t.aboutTeaser;
  const sectionRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const factsRef = useRef<HTMLDivElement>(null);

  // One span per word. Words, not characters: a screen reader still reads the
  // bio as a sentence, and the DOM stays in the dozens of nodes. Words that
  // belong to a highlight phrase are marked, with trailing punctuation kept
  // outside the highlight block.
  const words = useMemo(() => {
    const keys = new Set(copy.highlights.flatMap((h) => h.split(/\s+/)));
    return copy.bio.split(/\s+/).map((raw) => {
      const [, core = raw, tail = ""] = raw.match(/^(.*?)([.,:;]?)$/) ?? [];
      return { raw, core, tail, highlight: keys.has(core) };
    });
  }, [copy]);

  useEffect(() => {
    const copy = copyRef.current;
    if (!copy) return;
    const spans = Array.from(copy.children) as HTMLElement[];

    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // No scrubbing for anyone who asked for less motion: the text is simply
        // there, highlights included. The CSS resting state is faint, so it has
        // to be cleared here rather than left alone.
        gsap.set(spans, { opacity: 1 });
        gsap.set(copy.querySelectorAll(".about-kw-bg"), { scaleX: 1 });
        gsap.set(copy.querySelectorAll(".about-kw"), { color: "#1a1a1a" });
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          end: "bottom 62%",
          scrub: 0.4,
        },
      });

      spans.forEach((span, i) => {
        const at = i * WORD_STEP;
        tl.to(span, { opacity: 1, duration: WORD_LENGTH, ease: "none" }, at);

        // A key word, once lit, is covered by a cream block drawn from the
        // left, and its ink flips to dark just as the block passes under it.
        const key = span.querySelector<HTMLElement>(".about-kw");
        if (key) {
          tl.to(key.firstElementChild, { scaleX: 1, duration: WORD_LENGTH, ease: "none" }, at + 0.2);
          tl.to(key, { color: "#1a1a1a", duration: 0.15, ease: "none" }, at + 0.45);
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [words]);

  // The facts (or, on the home page, the link to the About page) arrive as a
  // colophon: the rule above them draws from the left, then each item rises in
  // turn.
  useEffect(() => {
    const facts = factsRef.current;
    if (!facts || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ scrollTrigger: { trigger: facts, start: "top 88%" } })
        .fromTo(".about-facts-rule", { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "power4.inOut" })
        .fromTo(
          ".about-fact",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.07, ease: "power3.out" },
          0.45,
        );
    }, facts);

    return () => ctx.revert();
  }, []);

  const facts: {
    label: string;
    value?: string;
    live?: boolean;
    links?: { text: string; href: string; ariaLabel: string }[];
  }[] = [
    { label: t.about.facts.location, value: t.about.facts.locationValue },
    { label: t.about.facts.university, value: t.about.facts.universityValue },
    { label: t.about.facts.languages, value: t.about.facts.languagesValue },
    { label: t.about.facts.status, value: t.about.facts.statusValue, live: true },
    {
      label: t.about.facts.cv,
      links: cvLinks(lang).map(({ locale, href: link }) => ({
        text: `${localeNames[locale]} ↗`,
        href: link,
        ariaLabel: t.cvLinkLabel[locale],
      })),
    },
  ];

  return (
    <div className="bg-[#1a1a1a] w-full">
      <div
        ref={sectionRef}
        id="about"
        className="scroll-mt-24"
        style={{
          // A light hairline, because on the home page this section and the
          // projects banner below it are both dark: without it the two read as
          // one block.
          borderBottom: full
            ? undefined
            : "1px solid color-mix(in srgb, #f5f3ef 12%, transparent)",
        }}
      >
        <div className="section">
          {/* h2 for the section landmark; the .label class only carries the
              visual size — search engines and screen readers read a heading.
              On the About page the page's own h1 already names it. */}
          {!full && (
            <h2 className="label block m-0" style={{ marginBottom: "2rem" }}>
              {t.aboutTeaser.label}
            </h2>
          )}

          {/* Full bleed inside the section: no max-width, so the bio runs the
              whole measure. The type scales up with it to keep the lines from
              growing past what a display size can carry. */}
          <p
            ref={copyRef}
            className="about-copy font-bold tracking-[-0.02em] text-cream"
            style={{
              fontSize: "clamp(1.7rem, 3.8vw, 3.2rem)",
              lineHeight: 1.3,
              textWrap: "pretty",
            }}
          >
            {words.map((word, i) => (
              <Fragment key={`${word.raw}-${i}`}>
                <span>
                  {word.highlight ? (
                    <>
                      <span className="about-kw">
                        <span className="about-kw-bg" aria-hidden="true" />
                        {word.core}
                      </span>
                      {word.tail}
                    </>
                  ) : (
                    word.raw
                  )}
                </span>
                {i < words.length - 1 ? " " : ""}
              </Fragment>
            ))}
          </p>

          {/* The facts read as a colophon under the statement, so they get a
              rule of their own rather than sitting loose under the type. */}
          <div
            ref={factsRef}
            className={
              full
                ? "grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3 lg:grid-cols-5"
                : "flex"
            }
            style={{ position: "relative", marginTop: "3.5rem", paddingTop: "2rem" }}
          >
            <i
              aria-hidden
              className="about-facts-rule"
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                height: "1px",
                background: "color-mix(in srgb, #f5f3ef 12%, transparent)",
                transformOrigin: "left",
              }}
            />
            {!full && (
              <div className="about-fact">
                <TransitionLink
                  href={href("/about")}
                  label={t.nav.about}
                  className="btn btn-filled-inverted"
                >
                  <ArrowLabel text={t.aboutTeaser.cta} />
                </TransitionLink>
              </div>
            )}
            {full && facts.map(({ label, value, links, live }) => (
              <div key={label} className="about-fact">
                <p className="label mb-1">{label}</p>
                {links ? (
                  <p className="flex flex-wrap gap-x-4 gap-y-1">
                    {links.map((l) => (
                      <a
                        key={l.href}
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={l.ariaLabel}
                        className="link-underline text-sm font-medium text-cream hover:text-taupe transition-colors"
                      >
                        <ArrowLabel text={l.text} />
                      </a>
                    ))}
                  </p>
                ) : (
                  <p className="text-sm font-medium text-cream">
                    {live && <span className="status-dot" aria-hidden="true" />}
                    {value}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
