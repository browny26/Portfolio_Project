"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { isStill } from "./motion/hooks";

const LenisContext = createContext<RefObject<Lenis | null> | null>(null);

export function useLenis() {
  return useContext(LenisContext);
}

/** Scrolls this page to a section ("#services"), or to its top. */
export function useScrollTo() {
  const lenis = useLenis();
  return (hash: string) => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    const scroller = lenis?.current;
    if (scroller) {
      // The menu may have just stopped it.
      scroller.start();
      scroller.scrollTo(target ?? 0, { duration: 1.4 });
    } else if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  };
}

export default function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (isStill()) return;
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      autoRaf: true,
    });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // A new page starts at its top, or at the section named in the address.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const { hash } = window.location;
      const target = hash ? document.getElementById(hash.slice(1)) : null;
      const lenis = lenisRef.current;
      if (!lenis) {
        if (target) target.scrollIntoView();
        return;
      }
      lenis.resize();
      lenis.scrollTo(target ?? 0, { immediate: true, force: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>
  );
}
