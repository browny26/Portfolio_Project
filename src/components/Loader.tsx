"use client";

import { useEffect, useRef } from "react";
import { isStill } from "./motion/hooks";

const PAINT = 1250;
const PAUSE = 260;
const OPEN = 950;

const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** Progress in small steps and rests, the way something actually loads. */
const STEPS = [
  [0, 0],
  [0.26, 0.31],
  [0.42, 0.38],
  [0.7, 0.79],
  [0.84, 0.85],
  [1, 1],
];
function paint(t: number) {
  for (let i = 1; i < STEPS.length; i++) {
    const [from, a] = STEPS[i - 1];
    const [to, b] = STEPS[i];
    if (t <= to) {
      const x = (t - from) / (to - from);
      return a + (b - a) * x * x * (3 - 2 * x);
    }
  }
  return 1;
}

const inOut = (x: number) =>
  x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2;

/**
 * [ LCO ]: the logo is painted between two brackets, which then part and open
 * the page while the logo, the header's own, goes to its place.
 */
export default function Loader() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const logo = document.getElementById("logo");
    const page = document.getElementById("page");
    const brackets = ref.current?.children;
    if (root.dataset.load !== "in" || !logo || !page || !brackets) return;

    const [left, right] = [...brackets] as HTMLElement[];
    let frame = 0;
    let timer = 0;
    let geometry = { ox: 0, oy: 0, tx: 0, ty: 0, width: 0, scale: 1 };

    // Where the logo's box and its letters sit in the header, untransformed.
    const measure = () => {
      const style = logo.getAttribute("style");
      logo.removeAttribute("style");
      const box = logo.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(logo);
      const text = range.getBoundingClientRect();
      if (style) logo.setAttribute("style", style);
      geometry = {
        ox: box.left + box.width / 2,
        oy: box.top + box.height / 2,
        tx: text.left + text.width / 2,
        ty: text.top + text.height / 2,
        width: text.width,
        scale: window.innerWidth < 760 ? 1.5 : 2.1,
      };
    };

    const draw = (painted: number, opened: number) => {
      const { ox, oy, tx, ty, width, scale } = geometry;
      const W = root.clientWidth;
      const s = Math.pow(scale, 1 - opened);
      const x = W / 2 + (tx - W / 2) * opened;
      const y = window.innerHeight / 2 + (ty - window.innerHeight / 2) * opened;
      logo.style.transform = `translate(${x - ox - s * (tx - ox)}px, ${y - oy - s * (ty - oy)}px) scale(${s}) rotate(-6deg) skewX(-8deg)`;
      logo.style.clipPath =
        painted < 1 ? `inset(-40% ${102 - 82 * painted}% -40% -20%)` : "none";

      const start = (width * scale) / 2 + left.offsetWidth * 0.9;
      const gap = start + (W / 2 + left.offsetWidth - start) * opened;
      const opacity = String(Math.min(1, painted * 6, (1 - opened) * 6));
      left.style.transform = `translate(-50%, -56%) translateX(${-gap}px)`;
      right.style.transform = `translate(-50%, -56%) translateX(${gap}px)`;
      left.style.opacity = right.style.opacity = opacity;
      page.style.clipPath = `inset(0 ${Math.max(0, 50 - (gap / W) * 100)}%)`;
    };

    const open = () => {
      root.dataset.load = "out";
      root.dataset.first = "";
      delete root.dataset.hold;
      // Outlives the loader: the entrances it delays are still running.
      window.setTimeout(() => delete root.dataset.first, 3000);
    };

    const finish = () => {
      window.removeEventListener("resize", measure);
      logo.removeAttribute("style");
      page.style.clipPath = "";
      delete root.dataset.load;
      delete root.dataset.hold;
    };

    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      measure();
      window.scrollTo(0, 0);
      window.addEventListener("resize", measure);
      if (isStill()) {
        draw(1, 0);
        timer = window.setTimeout(finish, 500);
        return;
      }
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = now - t0;
        if (t < PAINT + PAUSE) {
          draw(paint(clamp(t / PAINT)), 0);
        } else {
          if (root.dataset.load === "in") open();
          const x = clamp((t - PAINT - PAUSE) / OPEN);
          draw(1, inOut(x));
          if (x === 1) return finish();
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("resize", measure);
      if (root.dataset.load === "out") finish();
    };
  }, []);

  return (
    <div ref={ref} className="loader" aria-hidden="true">
      <span>[</span>
      <span>]</span>
    </div>
  );
}
