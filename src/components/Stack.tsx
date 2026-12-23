"use client";

import { useRef, type ReactNode } from "react";
import { isStill, useScrollFrame } from "./motion/hooks";

export type Card = {
  title: string;
  text: string;
  /** Small heading over the list. */
  listLabel: string;
  items: string[];
  background: string;
  /** Light text, for a dark background. */
  dark?: boolean;
  action: ReactNode;
  media: ReactNode;
};

/** Everything loops by half its length, so each list is laid out twice. */
export const twice = <T,>(list: T[]) => [...list, ...list];

/** Words that scroll by in a card's media box. */
export function Words({ words }: { words: string[] }) {
  return (
    <div className="media-words">
      <div>
        {twice(words).map((word, i) => (
          <span key={i}>{word}</span>
        ))}
      </div>
    </div>
  );
}

/** Cards that stick and pile up, each one stepping back as the next arrives. */
export default function Stack({
  label,
  cards,
  tone,
  className = "",
}: {
  label: string;
  cards: Card[];
  tone: "a" | "b";
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useScrollFrame(() => {
    if (!ref.current || isStill()) return;
    const slots = [...ref.current.querySelectorAll<HTMLElement>(".slot")];
    const tops = slots.map((slot) => slot.getBoundingClientRect().top);
    // Up to 27px in all, or a tall pile would climb over the label.
    const step = Math.min(9, 27 / (slots.length - 1));
    slots.forEach((slot, i) => {
      const card = slot.firstElementChild as HTMLElement;
      let covered = 0;
      for (let j = i + 1; j < tops.length; j++) {
        const away = (tops[j] - tops[i]) / (card.offsetHeight + 24);
        covered += Math.max(0, Math.min(1, 1 - away));
      }
      card.style.transform = covered
        ? `translateY(${(-step * covered).toFixed(1)}px) scale(${(1 - 0.0039 * step * covered).toFixed(4)})`
        : "";
    });
  });

  return (
    <section ref={ref} data-tone={tone} className={`services ${className}`}>
      <p className="label">[ {label} ]</p>
      {cards.map((card, i) => (
        <div key={card.title} className="slot">
          <article
            className={card.dark ? "is-dark" : undefined}
            style={{ background: card.background }}
          >
            <h3>
              <span>0{i + 1}</span>
              {card.title}
            </h3>
            <div className="slot-text">
              <p>{card.text}</p>
              <p className="mono">{card.listLabel}</p>
              <ul>
                {card.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {card.action}
            </div>
            <div className="media" aria-hidden="true">
              {card.media}
            </div>
          </article>
        </div>
      ))}
    </section>
  );
}
