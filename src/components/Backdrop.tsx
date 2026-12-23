"use client";

import { useLayoutEffect } from "react";
import { useScrollFrame } from "./motion/hooks";

/**
 * The gradient behind the page. Sections declare a tone with `data-tone`, and
 * the one past the middle of the screen decides whether it shows.
 */
export default function Backdrop() {
  // Switching language rebuilds <html>, which drops what the boot script set.
  useLayoutEffect(() => {
    document.documentElement.dataset.js = "";
  }, []);

  useScrollFrame(() => {
    const line = window.innerHeight * 0.55;
    let tone = "a";
    document.querySelectorAll<HTMLElement>("[data-tone]").forEach((section) => {
      if (section.getBoundingClientRect().top <= line) {
        tone = section.dataset.tone ?? "a";
      }
    });
    const { dataset } = document.documentElement;
    if (dataset.now !== tone) dataset.now = tone;
  });

  return (
    <>
      <div className="backdrop" aria-hidden="true">
        <i />
      </div>
      {/* Filters: letters that fuse together, and strokes with a dry-brush edge. */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        style={{ position: "absolute" }}
      >
        <filter
          id="goo"
          colorInterpolationFilters="sRGB"
          x="-10%"
          y="-30%"
          width="120%"
          height="160%"
        >
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9"
          />
        </filter>
        <filter id="brush" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".035 .09"
            numOctaves="2"
            seed="4"
          />
          <feDisplacementMap
            in="SourceGraphic"
            scale="9"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
    </>
  );
}
