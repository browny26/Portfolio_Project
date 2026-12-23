"use client";

import { cvUrls } from "@/i18n/config";
import { useI18n } from "@/i18n/provider";
import { owner } from "@/site";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Button from "./Button";
import Languages from "./Languages";
import Logo from "./Logo";
import { TransitionLink } from "./PageTransition";
import { useLenis } from "./SmoothScroll";
import { useScrollFrame } from "./motion/hooks";
import { Roll } from "./motion/Text";

/** Pixels in one direction before the bar reacts, so it ignores a shaky finger. */
const TURN = 10;

export default function Header() {
  const { t, lang, href } = useI18n();
  const pathname = usePathname();
  const lenis = useLenis();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const turnRef = useRef(0);
  const [open, setOpen] = useState(false);
  // Arriving on another page closes it, unseen under the page transition.
  const [page, setPage] = useState(pathname);
  if (page !== pathname) {
    setPage(pathname);
    setOpen(false);
  }

  const links = [
    { text: t.ui.menu.home, href: href("/") },
    { text: t.nav.projects, href: href("/projects") },
    { text: t.nav.services, href: href("/#services") },
    { text: t.nav.about, href: href("/about") },
    { text: t.nav.contact, href: href("/contact") },
  ];

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const page = document.getElementById("page");
    const scroller = lenis?.current;
    root.dataset.menu = "";
    page?.setAttribute("inert", "");
    scroller?.stop();
    navRef.current?.querySelector("a")?.focus({ preventScroll: true });
    return () => {
      delete root.dataset.menu;
      page?.removeAttribute("inert");
      scroller?.start();
    };
  }, [open, lenis]);

  // Leaves while the page scrolls down, comes back as soon as it goes up.
  useScrollFrame(() => {
    const end = document.documentElement.scrollHeight - window.innerHeight;
    // Safari scrolls past both ends and bounces back: that is not a turn.
    const y = Math.max(0, Math.min(end, window.scrollY));
    const moved = y - turnRef.current;
    if (y > 80 && Math.abs(moved) < TURN) return;
    barRef.current?.toggleAttribute("data-away", y > 80 && moved > 0);
    turnRef.current = y;
  });

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  };

  return (
    <header
      className="top"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") close();
      }}
    >
      <div ref={barRef} className="bar">
        <TransitionLink
          id="logo"
          className="logo"
          href={href("/")}
          label={t.ui.menu.home}
          aria-label={`${owner.name}, home`}
        >
          <Logo />
        </TransitionLink>
        <div>
          <Button
            href={href("/contact")}
            tone="blue"
            small
            label={t.nav.contact}
          >
            {t.header.getInTouch}
          </Button>
          <button
            ref={buttonRef}
            type="button"
            className="btn small burger"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => (open ? close() : setOpen(true))}
          >
            <Roll>{open ? t.header.close : t.header.menu}</Roll>
            <i aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="menu" id="menu">
        <nav ref={navRef} aria-label={t.ui.menu.label}>
          {links.map((link, i) => (
            <TransitionLink
              key={link.href}
              href={link.href}
              label={link.text}
              aria-current={link.href === pathname ? "page" : undefined}
              onClick={() => {
                // Links to this same page scroll it, so the menu has to go now.
                if (link.href.split("#")[0] === pathname) setOpen(false);
              }}
            >
              <small aria-hidden="true">{i + 1}</small>
              <span>{link.text}</span>
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M10 2v16M2 10h16" />
              </svg>
            </TransitionLink>
          ))}
        </nav>
        <div className="menu-info">
          <div>
            <p className="menu-name">
              {owner.givenName} Cerin
              <br />
              Ogbeiwi
            </p>
            <p>
              {t.ui.menu.role}
              <br />
              {t.ui.menu.place}
            </p>
          </div>
          <dl>
            <div>
              <dt>{t.ui.menu.email}</dt>
              <dd>
                <a className="link" href={`mailto:${owner.email}`}>
                  {owner.email}
                </a>
              </dd>
            </div>
            <div>
              <dt>{t.ui.menu.social}</dt>
              <dd>
                <a className="link" href="https://linkedin.com/in/luisa-cerin">
                  LinkedIn
                </a>
                <a className="link" href="https://github.com/browny26">
                  GitHub
                </a>
              </dd>
            </div>
            <div>
              <dt>{t.ui.menu.status}</dt>
              <dd>{t.ui.menu.statusValue}</dd>
            </div>
            <div>
              <dt>CV</dt>
              <dd>
                <a className="link" href={cvUrls[lang]} hrefLang={lang}>
                  {t.ui.about.cv[lang]}
                </a>
                <a
                  className="link"
                  href={cvUrls[lang === "it" ? "en" : "it"]}
                  hrefLang={lang === "it" ? "en" : "it"}
                >
                  {t.ui.about.cv[lang === "it" ? "en" : "it"]}
                </a>
              </dd>
            </div>
          </dl>
          <div className="menu-end">
            <Languages />
            <p className="menu-year">©2026</p>
          </div>
        </div>
      </div>
    </header>
  );
}
