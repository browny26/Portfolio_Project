"use client";

import { useRef } from "react";
import { isHeld, useFrameInView } from "../motion/hooks";

const PERIOD = 4.4;

/** Smooth 0→1 between two moments of the period. */
const step = (p: number, from: number, to: number) => {
  const x = Math.max(0, Math.min(1, (p - from) / (to - from)));
  return x * x * (3 - 2 * x);
};

/** The word dissolves, the next one is brushed over it, then set in type. */
export default function Morph({ words }: { words: string[] }) {
  const wordRef = useRef<HTMLSpanElement>(null);
  const brushRef = useRef<HTMLSpanElement>(null);
  const time = useRef(0);

  const ref = useFrameInView<HTMLSpanElement>((delta) => {
    const word = wordRef.current;
    const brush = brushRef.current;
    if (!word || !brush || isHeld()) return;
    time.current += delta;
    const turn = Math.floor(time.current / PERIOD);
    const p = time.current / PERIOD - turn;
    const next = words[(turn + 1) % words.length];
    const text = p < 0.78 ? words[turn % words.length] : next;
    if (word.textContent !== text) word.textContent = text;
    if (brush.textContent !== next) brush.textContent = next;

    const blur = step(p, 0.45, 0.62) * (1 - step(p, 0.82, 0.98));
    word.style.filter = blur > 0.01 ? `blur(${(blur * 0.1).toFixed(3)}em)` : "";
    word.style.letterSpacing = `${(-0.055 + blur * 0.03).toFixed(3)}em`;
    const shown = (100 - 110 * step(p, 0.48, 0.66)).toFixed(1);
    const gone = (110 * step(p, 0.84, 0.98) - 10).toFixed(1);
    brush.style.clipPath = `inset(-10% ${shown}% -10% ${gone}%)`;
  });

  return (
    <span ref={ref} className="morph enter-fade">
      <span className="morph-word">
        <span ref={wordRef}>{words[0]}</span>
      </span>
      <span ref={brushRef} className="morph-brush">
        {words[1]}
      </span>
    </span>
  );
}
