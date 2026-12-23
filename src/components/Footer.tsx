"use client";

import { useI18n } from "@/i18n/provider";
import { owner } from "@/site";
import Button from "./Button";
import Languages from "./Languages";
import { TransitionLink } from "./PageTransition";
import { Lines, Roll } from "./motion/Text";
import Shout from "./Shout";
import { useScrollTo } from "./SmoothScroll";

export default function Footer() {
  const { t, href } = useI18n();
  const f = t.ui.footer;
  const scrollTo = useScrollTo();
  const links = [
    { text: t.nav.projects, href: href("/projects") },
    { text: t.nav.services, href: href("/#services") },
    { text: t.nav.about, href: href("/about") },
    { text: f.path, href: href("/#experience") },
    { text: t.nav.contact, href: href("/contact") },
  ];

  return (
    <footer className="footer">
      <div>
        <Lines lines={f.title} />
        <Button href={href("/contact")} tone="blue" label={t.nav.contact}>
          {f.cta}
        </Button>
      </div>
      <nav aria-label={f.label}>
        {links.map((link) => (
          <TransitionLink key={link.href} href={link.href} label={link.text}>
            <Roll>{link.text}</Roll>
          </TransitionLink>
        ))}
      </nav>
      <div className="footer-links">
        <p>
          <a href="https://linkedin.com/in/luisa-cerin">
            <Roll>LinkedIn</Roll>
          </a>
          <a href="https://github.com/browny26">
            <Roll>GitHub</Roll>
          </a>
        </p>
        <p className="mono">{f.mail}</p>
        <p>
          <a className="link mail" href={`mailto:${owner.email}`}>
            {owner.email}
          </a>
        </p>
      </div>
      <div className="footer-base">
        <p className="mono">©2026 {owner.name}</p>
        <button type="button" className="to-top" onClick={() => scrollTo("")}>
          <span aria-hidden="true">↑</span>
          <Roll>{f.top}</Roll>
        </button>
        <Languages />
      </div>
      <Shout
        text={f.big}
        fit={f.bigFit}
        href={`mailto:${owner.email}`}
        label={f.bigLabel}
      />
    </footer>
  );
}
