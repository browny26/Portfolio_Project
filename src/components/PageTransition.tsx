"use client";

import gsap from "gsap";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { isStill } from "./motion/hooks";
import { useScrollTo } from "./SmoothScroll";

type Go = (href: string, label: string) => void;

const TransitionContext = createContext<Go | null>(null);

/**
 * Between pages the menu's two halves meet over the screen, name the next page
 * between brackets, then carry on in the same direction and uncover it. While
 * they are closed `data-hold` keeps the new page's entrance waiting.
 *
 * Only `TransitionLink` uses it: back/forward navigate as usual.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const scrollTo = useScrollTo();
  const curtainRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  // Set while the curtain is closed and a navigation is on its way.
  const pendingRef = useRef(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const failSafeRef = useRef(0);

  const open = useCallback(() => {
    const curtain = curtainRef.current;
    if (!curtain) return;
    const [left, right] = curtain.querySelectorAll("i");
    const brackets = curtain.querySelectorAll("b");
    window.clearTimeout(failSafeRef.current);
    timelineRef.current?.kill();
    timelineRef.current = gsap
      .timeline({ delay: 0.12 })
      .to(labelRef.current, {
        yPercent: -110,
        duration: 0.35,
        ease: "power3.in",
      })
      .to(brackets, { opacity: 0, duration: 0.25 }, "<0.1")
      .add(() => {
        delete document.documentElement.dataset.hold;
      }, "-=0.02")
      .to(left, { yPercent: 101, duration: 0.8, ease: "power4.inOut" }, "<")
      .to(right, { yPercent: -101, duration: 0.8, ease: "power4.inOut" }, "<")
      .set(curtain, { display: "none" });
  }, []);

  const go: Go = (href, label) => {
    if (pendingRef.current) return;
    const curtain = curtainRef.current;
    const target = new URL(href, window.location.href);

    if (target.pathname === window.location.pathname) {
      scrollTo(target.hash);
      return;
    }
    if (!curtain || !labelRef.current || isStill()) {
      router.push(href);
      return;
    }

    pendingRef.current = true;
    labelRef.current.textContent = label;
    const [left, right] = curtain.querySelectorAll("i");
    const brackets = curtain.querySelectorAll("b");
    timelineRef.current?.kill();
    timelineRef.current = gsap
      .timeline()
      .set(curtain, { display: "block" })
      .fromTo(
        left,
        { yPercent: -101 },
        { yPercent: 0, duration: 0.75, ease: "power4.inOut" },
      )
      .fromTo(
        right,
        { yPercent: 101 },
        { yPercent: 0, duration: 0.75, ease: "power4.inOut" },
        "<",
      )
      .fromTo(
        brackets,
        { opacity: 0, x: (i) => (i ? -40 : 40) },
        { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" },
        "-=0.25",
      )
      .fromTo(
        labelRef.current,
        { yPercent: 110 },
        { yPercent: 0, duration: 0.5, ease: "power3.out" },
        "<",
      )
      .add(() => {
        document.documentElement.dataset.hold = "";
        router.push(href);
        // A route that never commits must not leave the screen covered.
        failSafeRef.current = window.setTimeout(() => {
          pendingRef.current = false;
          open();
        }, 6000);
      });
  };

  // The new route has rendered underneath.
  useEffect(() => {
    if (!pendingRef.current) return;
    pendingRef.current = false;
    open();
  }, [pathname, open]);

  useEffect(
    () => () => {
      timelineRef.current?.kill();
      window.clearTimeout(failSafeRef.current);
    },
    [],
  );

  return (
    <TransitionContext.Provider value={go}>
      {children}
      <div ref={curtainRef} className="curtain" aria-hidden="true">
        <i />
        <i />
        <p>
          <b>[</b>
          <span>
            <span ref={labelRef} />
          </span>
          <b>]</b>
        </p>
      </div>
    </TransitionContext.Provider>
  );
}

type TransitionLinkProps = Omit<
  ComponentProps<typeof Link>,
  "href" | "onNavigate"
> & {
  href: string;
  /** What the curtain says while it covers the screen, e.g. "Newmann". */
  label: string;
};

export function TransitionLink({ href, label, ...props }: TransitionLinkProps) {
  const go = useContext(TransitionContext);
  return (
    <Link
      href={href}
      {...props}
      onNavigate={
        go
          ? (event) => {
              event.preventDefault();
              go(href, label);
            }
          : undefined
      }
    />
  );
}
