"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { isHeld, isStill, useFrameInView } from "../motion/hooks";

/** Seconds before the first coloured word, and between one and the next. */
const FIRST = 1.5;
const PERIOD = 3.6;
/** How soft the word gets, in ems: past `#goo` its letters run together. */
const MELT = 0.078;
/** How far the pointer is felt by the letters, in ems. */
const REACH = 1;

const order = (i: number) => ({ "--i": i }) as CSSProperties;
/** A share of the way to go, the same at any frame rate. */
const ease = (speed: number, delta: number) => 1 - Math.exp(-speed * delta);

/**
 * The first word stays, melted like ink; the others are drawn over it by hand,
 * one after the other. The letters lean towards the mouse, and the handwriting
 * follows it more slowly.
 */
export default function Morph({ words }: { words: string[] }) {
  const [word, ...inks] = words;
  const wordRef = useRef<HTMLSpanElement>(null);
  const inksRef = useRef<HTMLSpanElement>(null);
  const time = useRef(0);
  const mouse = useRef<{ x: number; y: number } | null>(null);
  const letters = useRef<{ x: number; y: number }[]>([]);
  const hand = useRef({ x: 0, y: 0 });

  const ref = useFrameInView<HTMLSpanElement>((delta, box) => {
    const text = wordRef.current;
    const drawn = inksRef.current;
    if (!text || !drawn || isHeld()) return;
    time.current += delta;
    const t = time.current;

    const melted = Math.min(1, Math.max(0, (t - 0.7) / 1.1));
    text.style.filter = `blur(${(MELT * melted * (2 - melted)).toFixed(4)}em)`;

    const turn = Math.floor((t - FIRST) / PERIOD);
    [...drawn.children].forEach((ink, i) =>
      ink.toggleAttribute("data-on", turn >= 0 && turn % inks.length === i),
    );

    const at = mouse.current;
    const em = parseFloat(getComputedStyle(box).fontSize);
    const nodes = [...text.children] as HTMLElement[];
    // Read every position first, then write.
    const homes = nodes.map((node) => ({
      x: text.offsetLeft + node.offsetLeft + node.offsetWidth / 2,
      y: text.offsetTop + node.offsetTop + node.offsetHeight / 2,
    }));
    nodes.forEach((node, i) => {
      const now = (letters.current[i] ??= { x: 0, y: 0 });
      const dx = at ? (at.x - homes[i].x) / em : 0;
      const dy = at ? (at.y - homes[i].y) / em : 0;
      const pull = at ? 0.42 * Math.max(0, 1 - Math.hypot(dx, dy) / REACH) : 0;
      now.x += (dx * pull - now.x) * ease(11, delta);
      now.y += (dy * pull - now.y) * ease(11, delta);
      node.style.transform = `translate(${now.x.toFixed(4)}em, ${now.y.toFixed(4)}em)`;
    });

    const tx = at ? (at.x / box.offsetWidth - 0.5) * 0.5 : 0;
    const ty = at ? (at.y / box.offsetHeight - 0.5) * 0.16 : 0;
    hand.current.x += (tx - hand.current.x) * ease(5, delta);
    hand.current.y += (ty - hand.current.y) * ease(5, delta);
    drawn.style.transform = `translate(${hand.current.x.toFixed(4)}em, ${hand.current.y.toFixed(4)}em)`;
  });

  useEffect(() => {
    const box = ref.current;
    if (!box || isStill()) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const { left, top } = box.getBoundingClientRect();
      mouse.current = { x: event.clientX - left, y: event.clientY - top };
    };
    const leave = () => {
      mouse.current = null;
    };
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    return () => {
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
    };
  }, [ref]);

  return (
    <span ref={ref} className="morph enter-fade">
      <span className="morph-word">
        <span ref={wordRef}>
          {[...word].map((letter, i) => (
            <span key={i} style={order(i)}>
              {letter}
            </span>
          ))}
        </span>
      </span>
      <span ref={inksRef} className="morph-inks">
        {inks.map((ink) => (
          <svg key={ink} viewBox="0 0 100 100">
            <text x="50" y="50">
              {[...ink].map((letter, i) => (
                <tspan key={i} style={order(i)}>
                  {letter}
                </tspan>
              ))}
            </text>
          </svg>
        ))}
      </span>
    </span>
  );
}
