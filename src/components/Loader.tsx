"use client";

import { useEffect, useRef } from "react";
import { isStill } from "./motion/hooks";

/** The mark in 26 materials: a sheet of square frames, read left to right. */
const materials = "/imgs/logo-materials.webp";
const FRAMES = 26;
const COLUMNS = 6;
const ROWS = 5;
/** Side of a frame, and width of the mark inside it, in the sheet's pixels. */
const FRAME = 400;
const MARK = 326;

const FRAME_TIME = 90;
const OPEN = 950;
/** Longest wait for the sheet before going on without it. */
const PATIENCE = 2500;

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const inOut = (x: number) =>
  x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2;

const load = async () => {
  const image = new Image();
  image.src = materials;
  await image.decode();
  return true;
};
const giveUp = () =>
  new Promise<false>((resolve) =>
    window.setTimeout(() => resolve(false), PATIENCE),
  );

/**
 * The mark runs through its materials, then turns into the header's own logo
 * and goes to its place while the page opens from the middle.
 */
export default function Loader() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const logo = document.getElementById("logo");
    const page = document.getElementById("page");
    const sheet = ref.current?.firstElementChild as HTMLElement | null;
    if (root.dataset.load !== "in" || !logo || !page || !sheet) return;

    let frame = 0;
    let timer = 0;
    let geometry = { x: 0, y: 0, scale: 1 };

    // Where the logo sits in the header, untransformed.
    const measure = () => {
      const style = logo.getAttribute("style");
      logo.removeAttribute("style");
      const box = logo.getBoundingClientRect();
      if (style) logo.setAttribute("style", style);
      const width = window.innerWidth < 760 ? 130 : 190;
      geometry = {
        x: box.left + box.width / 2,
        y: box.top + box.height / 2,
        scale: width / box.width,
      };
      const side = (width / MARK) * FRAME;
      sheet.style.width = sheet.style.height = `${side}px`;
    };

    const showMaterial = (i: number) => {
      const column = i % COLUMNS;
      const row = Math.floor(i / COLUMNS);
      sheet.style.backgroundPosition = `${(column / (COLUMNS - 1)) * 100}% ${(row / (ROWS - 1)) * 100}%`;
    };

    /** `solid` is how much of the plain logo has replaced the material. */
    const draw = (arrived: number, solid: number, opened: number) => {
      const { x, y, scale } = geometry;
      const W = root.clientWidth;
      const H = window.innerHeight;
      const s = Math.pow(scale, 1 - opened);
      logo.style.transform = `translate(${(W / 2 - x) * (1 - opened)}px, ${(H / 2 - y) * (1 - opened)}px) scale(${s})`;
      logo.style.opacity = String(solid);
      sheet.style.opacity = String(arrived * (1 - solid));

      page.style.clipPath = `inset(0 ${(50 * (1 - opened)).toFixed(2)}%)`;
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
    Promise.all([
      isStill() ? false : Promise.race([load().catch(() => false), giveUp()]),
      document.fonts.ready,
    ]).then(([ready]) => {
      if (cancelled || root.dataset.load !== "in") return;
      measure();
      window.scrollTo(0, 0);
      window.addEventListener("resize", measure);
      // Reduced motion, or no sheet: the plain logo, briefly.
      if (!ready) {
        draw(1, 1, 0);
        timer = window.setTimeout(finish, 500);
        return;
      }
      sheet.style.backgroundImage = `url("${materials}")`;
      const run = FRAMES * FRAME_TIME;
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = Math.max(0, now - t0);
        showMaterial(Math.min(FRAMES - 1, Math.floor(t / FRAME_TIME)));
        if (t < run) {
          draw(clamp(t / 160), 0, 0);
        } else {
          if (root.dataset.load === "in") open();
          const x = clamp((t - run) / OPEN);
          draw(1, clamp(x / 0.22), inOut(x));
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
      <i />
    </div>
  );
}
