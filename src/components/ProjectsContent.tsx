"use client";

import { projectLinks } from "@/i18n/projectLinks";
import { useI18n } from "@/i18n/provider";
import Image from "next/image";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import Footer from "./Footer";
import { projectImage } from "./media";
import { isStill } from "./motion/hooks";
import { Reveal } from "./motion/Text";
import { TransitionLink } from "./PageTransition";
import WideTitle from "./WideTitle";

export default function ProjectsContent() {
  const { t, href } = useI18n();
  const copy = t.ui.projects;
  const previewRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, toX: 0, toY: 0, on: false, frame: 0 });

  useEffect(() => {
    const p = pointer.current;
    return () => cancelAnimationFrame(p.frame);
  }, []);

  // The picture trails the pointer up and down, staying in its own column.
  const follow = () => {
    const p = pointer.current;
    const tick = () => {
      const box = previewRef.current;
      if (!box) return;
      const ease = isStill() ? 1 : 0.14;
      p.x += (p.toX - p.x) * ease;
      p.y += (p.toY - p.y) * ease;
      const W = window.innerWidth;
      const left = W * 0.615 + (p.x / W - 0.5) * 24;
      const lowest = window.innerHeight - box.offsetHeight - 16;
      const top = Math.min(lowest, Math.max(16, p.y - box.offsetHeight / 2));
      box.style.transform = `translate(${left}px, ${top}px)`;
      p.frame =
        p.on || Math.abs(p.toY - p.y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    if (!p.frame) p.frame = requestAnimationFrame(tick);
  };

  const show = (i: number, x: number, y: number) => {
    const p = pointer.current;
    const box = previewRef.current;
    if (!box) return;
    if (!p.on) Object.assign(p, { x, y });
    Object.assign(p, { toX: x, toY: y, on: true });
    box.setAttribute("data-on", "");
    const strip = box.firstElementChild as HTMLElement;
    strip.style.transform = `translateY(${(-100 * i) / t.projects.length}%)`;
    follow();
  };
  const hide = () => {
    pointer.current.on = false;
    previewRef.current?.removeAttribute("data-on");
  };

  return (
    <>
      <main>
        <WideTitle {...copy} count={t.projects.length} />
        <section data-tone="a" className="list" aria-label={copy.listLabel}>
          <ul onPointerLeave={hide}>
            {t.projects.map((project, i) => {
              const brief = t.ui.briefs[project.slug];
              const { live, repos } = projectLinks(project);
              const outside = live ?? repos[0]?.url;
              const over = (event: PointerEvent) => {
                if (event.pointerType === "mouse") {
                  show(i, event.clientX, event.clientY);
                }
              };
              const row = {
                className: "list-row",
                onPointerEnter: over,
                onPointerMove: over,
              };
              const content: ReactNode = (
                <>
                  <span className="big-name">{project.title}</span>
                  <span className="rows-role">{brief.kind}</span>
                  <span className="rows-year">{brief.year}</span>
                  {(project.caseStudy || outside) && (
                    <svg
                      aria-hidden="true"
                      width="22"
                      height="22"
                      viewBox="0 0 22 22"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M4 18 18 4M6 4h12v12" />
                    </svg>
                  )}
                  <Image
                    src={projectImage[project.slug]}
                    alt=""
                    width={208}
                    height={156}
                    sizes="104px"
                  />
                </>
              );
              return (
                <Reveal as="li" key={project.slug} order={i}>
                  <span id={project.slug} />
                  {project.caseStudy ? (
                    <TransitionLink
                      {...row}
                      href={href(`/projects/${project.slug}`)}
                      label={project.title}
                    >
                      {content}
                    </TransitionLink>
                  ) : outside ? (
                    <a
                      {...row}
                      href={outside}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {content}
                    </a>
                  ) : (
                    <div {...row}>{content}</div>
                  )}
                </Reveal>
              );
            })}
          </ul>
        </section>
      </main>
      <Footer />
      <div ref={previewRef} className="preview" aria-hidden="true">
        <div>
          {t.projects.map((project) => (
            <Image
              key={project.slug}
              src={projectImage[project.slug]}
              alt=""
              width={800}
              height={600}
              sizes="400px"
              loading="eager"
            />
          ))}
        </div>
      </div>
    </>
  );
}
