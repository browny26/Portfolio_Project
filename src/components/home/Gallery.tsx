"use client";

import { useI18n } from "@/i18n/provider";
import Image from "next/image";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { gallery } from "../media";
import { isStill, useFrameInView } from "../motion/hooks";
import { Arrow } from "../motion/Text";
import { TransitionLink } from "../PageTransition";

const COUNT = gallery.length;
/** Cards per second when nobody is touching it. */
const DRIFT = 0.11;

/** Signed distance of a card from the centre, going round the short way. */
const distance = (i: number, offset: number) => {
  const d = (((i - offset) % COUNT) + COUNT) % COUNT;
  return d > COUNT / 2 ? d - COUNT : d;
};

/**
 * A row of work that swells towards the middle. It moves slowly by itself,
 * can be dragged, and follows the keyboard focus.
 */
export default function Gallery() {
  const { t, href } = useI18n();
  const cursorRef = useRef<HTMLSpanElement>(null);
  const state = useRef({
    offset: 0,
    velocity: 0,
    goal: null as number | null,
    moved: 0,
    drag: null as null | {
      x: number;
      offset: number;
      time: number;
      last: number;
      captured: boolean;
    },
  });

  const lay = (root: HTMLElement | null) => {
    if (!root) return;
    const W = root.clientWidth;
    const small = W < 760;
    const max = W * (small ? 0.64 : 0.317);
    const min = W * (small ? 0.2 : 0.075);
    const spread = small ? 1 : 1.55;
    const gap = small ? 8 : 14;
    const cards = [...root.querySelectorAll<HTMLElement>(":scope > a")]
      .map((card, i) => {
        const d = distance(i, state.current.offset);
        const width =
          min + (max - min) * Math.exp(-(d * d) / (spread * spread));
        return { card, d, width, x: 0 };
      })
      .sort((a, b) => a.d - b.d);
    let x = 0;
    for (const item of cards) {
      item.x = x;
      x += item.width + gap;
    }
    const middle = cards.reduce((a, b) =>
      Math.abs(b.d) < Math.abs(a.d) ? b : a,
    );
    const shift =
      W / 2 - (middle.x + (middle.width + gap) * (0.5 - middle.d) - gap / 2);
    for (const { card, width, x: left } of cards) {
      const at = left + shift;
      const top = ((max - width) * 1.25) / 2;
      card.style.width = `${width.toFixed(1)}px`;
      card.style.transform = `translate(${at.toFixed(1)}px, ${top.toFixed(1)}px)`;
      card.style.visibility =
        at > W + 40 || at + width < -40 ? "hidden" : "visible";
      const name = card.lastElementChild as HTMLElement;
      name.style.opacity = Math.max(
        0,
        Math.min(1, (width / max - 0.5) * 5),
      ).toFixed(2);
    }
  };

  const ref = useFrameInView<HTMLElement>((delta, root) => {
    const s = state.current;
    if (!s.drag) {
      if (s.goal === null) s.offset += (s.velocity + DRIFT) * delta;
      else s.offset += (s.goal - s.offset) * Math.min(1, 7 * delta);
      s.velocity *= Math.exp(-3 * delta);
    }
    lay(root);
  });

  useLayoutEffect(() => {
    lay(ref.current);
  });
  useEffect(() => {
    const onResize = () => lay(ref.current);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  });

  const cardWidth = () => (ref.current?.clientWidth ?? 1) * 0.27;

  const followCursor = (event: ReactPointerEvent) => {
    const cursor = cursorRef.current;
    if (!cursor || event.pointerType === "touch") return;
    const over = (event.target as Element).closest("a");
    cursor.toggleAttribute("data-on", Boolean(over));
    cursor.style.transform = `translate(${event.clientX + 16}px, ${event.clientY + 16}px)`;
  };

  return (
    <>
      <section
        ref={ref}
        id="work"
        data-tone="a"
        className="gallery"
        aria-label={t.ui.home.galleryLabel}
        onPointerDown={(event) => {
          Object.assign(state.current, { moved: 0, velocity: 0, goal: null });
          state.current.drag = {
            x: event.clientX,
            offset: state.current.offset,
            time: event.timeStamp,
            last: event.clientX,
            captured: false,
          };
        }}
        onPointerMove={(event) => {
          followCursor(event);
          const s = state.current;
          if (!s.drag) return;
          const dx = event.clientX - s.drag.x;
          s.moved = Math.max(s.moved, Math.abs(dx));
          if (s.moved > 5 && !s.drag.captured) {
            s.drag.captured = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          const dt = Math.max(1, event.timeStamp - s.drag.time);
          s.velocity =
            (-(event.clientX - s.drag.last) / cardWidth() / dt) * 1000 * 0.6;
          s.drag.time = event.timeStamp;
          s.drag.last = event.clientX;
          s.offset = s.drag.offset - dx / cardWidth();
          if (isStill()) lay(ref.current);
        }}
        onPointerUp={() => {
          state.current.drag = null;
        }}
        onPointerCancel={() => {
          state.current.drag = null;
        }}
        onPointerLeave={() => cursorRef.current?.removeAttribute("data-on")}
      >
        {gallery.map((item, i) => (
          <TransitionLink
            key={item.image}
            href={href(item.slug ? `/projects/${item.slug}` : "/projects")}
            label={item.slug ? item.name : t.nav.projects}
            draggable={false}
            onClick={(event) => {
              if (state.current.moved > 5) event.preventDefault();
              state.current.moved = 0;
            }}
            onFocus={(event) => {
              const s = state.current;
              if (s.drag || !event.currentTarget.matches(":focus-visible"))
                return;
              s.goal = s.offset + distance(i, s.offset);
              if (isStill()) {
                s.offset = s.goal;
                lay(ref.current);
              }
              // The browser scrolls the row to show the focused card: undo it.
              if (ref.current) ref.current.scrollLeft = 0;
            }}
          >
            <span className="gallery-image">
              <Image
                src={item.image}
                alt=""
                width={800}
                height={1000}
                sizes="(max-width: 760px) 100vw, 45vw"
                draggable={false}
              />
            </span>
            <span className="gallery-name mono">
              {item.name} <Arrow />
            </span>
          </TransitionLink>
        ))}
      </section>
      <span ref={cursorRef} className="cursor mono" aria-hidden="true">
        {t.ui.home.view} ↗
      </span>
    </>
  );
}
