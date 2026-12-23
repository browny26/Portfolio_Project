"use client";

import { useI18n } from "@/i18n/provider";
import Image from "next/image";
import type { CSSProperties } from "react";
import Button from "./Button";
import Footer from "./Footer";
import Gallery from "./home/Gallery";
import Morph from "./home/Morph";
import Opening from "./home/Opening";
import Services from "./home/Services";
import JobPanels, { useJobPanels } from "./JobPanels";
import { projectImage } from "./media";
import { Arrow, Lines, Reveal } from "./motion/Text";
import { TransitionLink } from "./PageTransition";
import Rows from "./Rows";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

export default function HomeContent() {
  const { t, href } = useI18n();
  const h = t.ui.home;
  const { ref: panelsRef, openJob } = useJobPanels();

  return (
    <>
      <main>
        <Opening>
          <section data-tone="a" className="hero">
            <h1 aria-label={`${h.title.join(" ")} ${h.words[0]}`}>
              <span aria-hidden="true">
                {h.title.map((line, i) => (
                  <span key={line} className="enter-line" style={order(i)}>
                    <span>{line}</span>
                  </span>
                ))}
                <Morph words={h.words} />
              </span>
            </h1>
            <p className="hero-who enter-fade" style={order(2)}>
              {h.who[0]}
              <br />
              {h.who[1]}
            </p>
            <TransitionLink
              href={href("/projects/newmann")}
              label="Newmann"
              className="latest enter-fade"
              style={order(3)}
            >
              <span className="latest-image">
                <Image
                  src={projectImage.newmann}
                  alt=""
                  width={800}
                  height={450}
                  sizes="(max-width: 760px) 45vw, 22vw"
                  loading="eager"
                />
              </span>
              <b>
                Newmann <Arrow />
              </b>
              <span>{h.latest}</span>
            </TransitionLink>
          </section>

          <Gallery />
        </Opening>

        <section data-tone="a" className="studio">
          <p className="mono">{h.place}</p>
          <Lines lines={h.studio} />
          <Reveal as="p" className="sub">
            {h.studioNote}
          </Reveal>
          <Button href={href("/about")} tone="white" label={t.nav.about}>
            {h.studioCta}
          </Button>
          <dl>
            {h.facts.map((fact, i) => (
              <Reveal key={fact.label} order={i}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </Reveal>
            ))}
          </dl>
        </section>

        <section id="services" data-tone="a" className="chapter">
          <Lines lines={h.servicesTitle} />
          <Reveal as="p" className="sub">
            {h.servicesNote}
          </Reveal>
        </section>
        <Services />

        <section id="experience" data-tone="b" className="chapter">
          <Lines lines={h.pathTitle} />
          <Reveal as="p" className="sub">
            {h.pathNote}
          </Reveal>
        </section>
        <section data-tone="b" className="rows-section">
          <p className="label">[ {h.pathLabel} ]</p>
          <Rows
            hover
            onPick={openJob}
            rows={t.ui.jobs.map((job) => ({
              title: job.company,
              role: job.role,
              year: job.period,
              content: (
                <>
                  <p className="rows-text">{job.text}</p>
                  <p className="mono">{job.stack}</p>
                </>
              ),
            }))}
          />
          <JobPanels ref={panelsRef} />
        </section>
      </main>
      <Footer />
    </>
  );
}
