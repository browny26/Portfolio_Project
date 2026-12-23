"use client";

import { useI18n } from "@/i18n/provider";
import Image from "next/image";
import {
  useEffect,
  useEffectEvent,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { gallery } from "../media";
import { isHeld, isStill, useFrameInView } from "../motion/hooks";
import { TransitionLink } from "../PageTransition";

/** Seconds a card stays on top when nobody is touching the deck. */
const STAY = 2.8;
/** How far a thrown card goes before it slips under the others, in card widths. */
const CLEAR = 1.06;

/** Where a card lies: offsets in percent of its own size, rotation in degrees. */
type Pose = { x: number; y: number; r: number };

/** One resting place per depth, from the top down. Deeper cards share the last. */
const POSES: Pose[] = [
  { x: 0, y: 0, r: -1.5 },
  { x: 8, y: -3.6, r: 5 },
  { x: -10, y: 4, r: -6 },
  { x: 13, y: 5.5, r: 9 },
  { x: -7, y: -5.5, r: -11 },
];
const poseAt = (depth: number) => POSES[Math.min(depth, POSES.length - 1)];

const transform = ({ x, y, r }: Pose) =>
  `translate(${x.toFixed(2)}%, ${y.toFixed(2)}%) rotate(${r.toFixed(2)}deg)`;

/**
 * A deck of work over the gradient. The top card can be thrown aside and goes
 * back under the others; left alone, the deck deals itself. Starts squared up
 * and fans out once it is on screen.
 */
export default function Gallery() {
  const { t, href } = useI18n();
  const deckRef = useRef<HTMLDivElement>(null);
  const namesRef = useRef<HTMLParagraphElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const state = useRef({
    /** Card indexes, top first. A card in flight is not in here. */
    order: gallery.map((_, i) => i),
    poses: gallery.map((): Pose => ({ ...POSES[0] })),
    flying: null as null | { card: number; side: number },
    fanned: false,
    hovered: false,
    waited: 0,
    side: 1,
    moved: 0,
    drag: null as null | {
      x: number;
      from: number;
      last: number;
      time: number;
      /** Pixels per millisecond. */
      speed: number;
      captured: boolean;
    },
  });

  const paint = () => {
    const { order, poses } = state.current;
    [...(deckRef.current?.children ?? [])].forEach((card, i) => {
      const { style } = card as HTMLElement;
      const depth = order.indexOf(i);
      style.zIndex = String(depth < 0 ? order.length + 1 : order.length - depth);
      style.transform = transform(poses[i]);
    });
  };

  /** Shows the top card's name; the one before leaves upwards. */
  const announce = () => {
    [...(namesRef.current?.children ?? [])].forEach((name, i) => {
      const on = i === state.current.order[0];
      name.toggleAttribute("data-out", !on && name.hasAttribute("data-on"));
      name.toggleAttribute("data-on", on);
    });
  };

  /** Everything in its place at once, for when motion is reduced. */
  const settle = () => {
    const s = state.current;
    s.order.forEach((card, depth) => {
      s.poses[card] = { ...poseAt(depth) };
    });
    paint();
  };

  const land = () => {
    const s = state.current;
    if (s.flying) s.order.push(s.flying.card);
    s.flying = null;
  };

  const deal = (side: number) => {
    const s = state.current;
    land();
    s.waited = 0;
    s.flying = { card: s.order.shift()!, side };
    announce();
    if (isStill()) {
      land();
      settle();
    }
  };

  const ref = useFrameInView<HTMLElement>((delta, root) => {
    const s = state.current;
    if (!s.fanned) {
      s.fanned =
        !isHeld() &&
        root.getBoundingClientRect().top < window.innerHeight * 0.65;
      if (!s.fanned) return;
    }
    if (!s.drag && !s.hovered && !root.contains(document.activeElement)) {
      s.waited += delta;
      if (s.waited > STAY) {
        s.side = -s.side;
        deal(s.side);
      }
    }
    const ease = 1 - Math.exp(-7 * delta);
    s.order.forEach((card, depth) => {
      if (depth === 0 && s.drag?.captured) return;
      const pose = s.poses[card];
      const goal = poseAt(depth);
      pose.x += (goal.x - pose.x) * ease;
      pose.y += (goal.y - pose.y) * ease;
      pose.r += (goal.r - pose.r) * ease;
    });
    if (s.flying) {
      const pose = s.poses[s.flying.card];
      const { side } = s.flying;
      pose.x +=
        (side * CLEAR * 112 - pose.x) * (1 - Math.exp(-9 * delta));
      pose.r += (side * 14 - pose.r) * ease;
      if (Math.abs(pose.x) >= CLEAR * 100) land();
    }
    paint();
  });

  const settleIfStill = useEffectEvent(() => {
    if (isStill()) settle();
  });
  useEffect(() => settleIfStill(), []);

  const followCursor = (event: ReactPointerEvent) => {
    const cursor = cursorRef.current;
    if (!cursor || event.pointerType === "touch") return;
    const s = state.current;
    const card = (event.target as Element).closest("a");
    s.hovered = Boolean(card);
    cursor.toggleAttribute(
      "data-on",
      !s.drag?.captured &&
        card !== null &&
        card === deckRef.current?.children[s.order[0]],
    );
    cursor.style.transform = `translate(${event.clientX + 16}px, ${event.clientY + 16}px)`;
  };

  const release = (thrown: boolean) => {
    const s = state.current;
    const { drag } = s;
    s.drag = null;
    if (!drag?.captured) return;
    const { x } = s.poses[s.order[0]];
    const fast = Math.abs(drag.speed) > 0.6;
    if (thrown && (fast || Math.abs(x) > 27))
      deal(Math.sign(fast ? drag.speed : x));
    else if (isStill()) settle();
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
          if (event.button) return;
          const s = state.current;
          s.moved = 0;
          s.drag = {
            x: event.clientX,
            from: 0,
            last: event.clientX,
            time: event.timeStamp,
            speed: 0,
            captured: false,
          };
        }}
        onPointerMove={(event) => {
          followCursor(event);
          const s = state.current;
          const { drag } = s;
          if (!drag) return;
          const dx = event.clientX - drag.x;
          const pose = s.poses[s.order[0]];
          s.moved = Math.max(s.moved, Math.abs(dx));
          if (!drag.captured) {
            if (s.moved <= 5) return;
            drag.captured = true;
            drag.from = pose.x;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          const elapsed = Math.max(1, event.timeStamp - drag.time);
          drag.speed =
            drag.speed * 0.5 + ((event.clientX - drag.last) / elapsed) * 0.5;
          drag.last = event.clientX;
          drag.time = event.timeStamp;
          pose.x = drag.from + (dx / (deckRef.current?.clientWidth || 1)) * 100;
          pose.r = POSES[0].r + pose.x * 0.11;
          if (isStill()) paint();
        }}
        onPointerUp={() => release(true)}
        onPointerCancel={() => release(false)}
        onPointerLeave={() => {
          state.current.hovered = false;
          cursorRef.current?.removeAttribute("data-on");
        }}
      >
        <div ref={deckRef} className="deck">
          {gallery.map((item, i) => (
            <TransitionLink
              key={item.image}
              href={href(item.slug ? `/projects/${item.slug}` : "/projects")}
              label={item.slug ? item.name : t.nav.projects}
              aria-label={item.name}
              draggable={false}
              style={{
                zIndex: gallery.length - i,
                transform: transform(POSES[0]),
              }}
              onClick={(event) => {
                const s = state.current;
                if (s.moved > 5) event.preventDefault();
                else if (i !== s.order[0]) {
                  // A card further down: deal the top one instead of leaving.
                  event.preventDefault();
                  deal(1);
                }
                s.moved = 0;
              }}
              onFocus={(event) => {
                const s = state.current;
                if (!event.currentTarget.matches(":focus-visible")) return;
                land();
                const depth = s.order.indexOf(i);
                if (depth > 0) {
                  s.order = [
                    ...s.order.slice(depth),
                    ...s.order.slice(0, depth),
                  ];
                  announce();
                }
                if (isStill()) settle();
              }}
            >
              <Image
                src={item.image}
                alt=""
                width={1200}
                height={900}
                sizes="(max-width: 760px) 125vw, 48vw"
                draggable={false}
              />
            </TransitionLink>
          ))}
        </div>
        <p ref={namesRef} className="deck-name" aria-hidden="true">
          {gallery.map((item, i) => (
            <span key={item.image} data-on={i === 0 ? "" : undefined}>
              {item.name}
            </span>
          ))}
        </p>
      </section>
      <span ref={cursorRef} className="cursor mono" aria-hidden="true">
        {t.ui.home.view} ↗
      </span>
    </>
  );
}
