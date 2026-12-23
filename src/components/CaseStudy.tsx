"use client";

import { projectLinks } from "@/i18n/projectLinks";
import { useI18n } from "@/i18n/provider";
import type {
  CaseBrief,
  CaseStudyImage,
  CaseStudy as CaseStudyData,
  Project,
} from "@/i18n/types";
import Image from "next/image";
import { useRef, type ReactNode } from "react";
import Button from "./Button";
import Footer from "./Footer";
import { caseBrief, caseMedia, projectImage } from "./media";
import { isStill, useScrollFrame } from "./motion/hooks";
import { Arrow, Fill, Lines, Reveal } from "./motion/Text";
import { TransitionLink } from "./PageTransition";
import Reader from "./Reader";
import Rows from "./Rows";
import Stack, { twice, Words } from "./Stack";
import WideTitle from "./WideTitle";

const STEP_COLORS = ["#2f6bff", "#8ec1ff", "#eef4ff"];
const STORY_COLORS = [
  { background: "#eef4ff" },
  { background: "#8ec1ff" },
  { background: "#07163c", dark: true },
];

/** The opening picture grows from the page's margins to its edges. */
function Cover({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollFrame(() => {
    const box = ref.current;
    const top = box?.parentElement?.getBoundingClientRect().top;
    if (!box || top === undefined || isStill()) return;
    const left = Math.max(0, Math.min(1, top / (window.innerHeight * 0.62)));
    const margin = Math.min(24, Math.max(16, window.innerWidth * 0.0125));
    box.style.margin = `0 ${(margin * left).toFixed(1)}px`;
    box.style.borderRadius = `${(14 * left).toFixed(1)}px`;
  });
  return (
    <section data-tone="a" className="cover">
      <div ref={ref}>
        <Image
          src={src}
          alt={alt}
          width={1920}
          height={1280}
          sizes="100vw"
          preload
        />
      </div>
    </section>
  );
}

/** Text that stays put while the pictures it talks about go by. */
function Steps({
  steps,
  images,
}: {
  steps: { title: string; text: string; alt: string }[];
  images: string[];
}) {
  const ref = useRef<HTMLElement>(null);
  useScrollFrame(() => {
    if (!ref.current) return;
    let current = 0;
    ref.current.querySelectorAll("figure").forEach((figure, i) => {
      if (figure.getBoundingClientRect().top < window.innerHeight * 0.6) {
        current = i;
      }
    });
    ref.current.querySelectorAll("li").forEach((item, i) => {
      item.toggleAttribute("data-on", i === current);
    });
  });
  return (
    <section ref={ref} data-tone="a" className="steps">
      <ol>
        {steps.map((step) => (
          <li key={step.title}>
            <h2 className="h2">{step.title}</h2>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
      <div>
        {steps.map((step, i) => (
          <figure key={step.title} style={{ background: STEP_COLORS[i] }}>
            <Image
              src={images[i]}
              alt={step.alt}
              width={1500}
              height={1000}
              sizes="(max-width: 760px) 90vw, 52vw"
            />
          </figure>
        ))}
      </div>
    </section>
  );
}

function Shot({ image }: { image: CaseStudyImage }) {
  // The .svg mockups are bitmaps of several MB in disguise: skip them here,
  // the same pictures are already in the steps above.
  if (image.src.endsWith(".svg")) return null;
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={1200}
      height={750}
      sizes="(max-width: 760px) 90vw, 50vw"
    />
  );
}

const Paragraphs = ({ texts }: { texts: string[] }) =>
  texts.map((text) => (
    <p key={text} className="rows-text long">
      {text}
    </p>
  ));

const List = ({ items }: { items: string[] }) => (
  <ul className="rows-text long">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

/** A part of the long version, with its own small title. */
function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rows-more-step">
      <h3 className="rows-text long">{title}</h3>
      {children}
    </div>
  );
}

/** Pictures that scroll by in a card. */
const Column = ({ images }: { images: string[] }) => (
  <div className="media-column">
    <div>
      {twice(images).map((src, i) => (
        <Image key={i} src={src} alt="" width={750} height={500} sizes="40vw" />
      ))}
    </div>
  </div>
);

/** The long version: a few words per card, and all of them behind a button. */
function Story({
  study,
  story,
  images,
  tech,
}: {
  study: CaseStudyData;
  story: CaseBrief["story"];
  tech: string[];
  images: string[];
}) {
  const { t } = useI18n();
  const labels = t.caseStudy;
  const copy = t.ui.case;

  const chapters = [
    {
      title: labels.overview,
      ...story.overview,
      media: <Column images={images} />,
      full: (
        <>
          <Paragraphs texts={study.overview} />
          {study.myRole && (
            <Part title={labels.myRole}>
              <Paragraphs texts={[study.myRole]} />
            </Part>
          )}
          {study.gallery.map((image) => (
            <Shot key={image.src} image={image} />
          ))}
        </>
      ),
    },
    {
      title: labels.challenge,
      ...story.challenge,
      media: <Words words={story.words} />,
      full: (
        <>
          <Paragraphs texts={[study.challenge.intro]} />
          <List items={study.challenge.constraints} />
        </>
      ),
    },
    {
      title: labels.process,
      ...story.process,
      media: <Column images={[...images].reverse()} />,
      full: (
        <>
          {study.process.map((step) => (
            <Part key={step.title} title={step.title}>
              <Paragraphs texts={[step.body]} />
              <Shot image={step.image} />
            </Part>
          ))}
          {study.focus?.map((area) => (
            <Part key={area.label} title={area.title}>
              <Paragraphs texts={[area.body]} />
              <List items={area.points} />
            </Part>
          ))}
        </>
      ),
    },
    {
      title: copy.tools,
      text: story.tools.text,
      items: story.tools.groups.slice(0, 4).map((group) => group.names),
      media: <Words words={tech} />,
      full: (
        <ul className="rows-text long">
          {story.tools.groups.map((group) => (
            <li key={group.label}>
              {group.label}
              <b>{group.names}</b>
              {group.use}
            </li>
          ))}
        </ul>
      ),
    },
    {
      title: labels.results,
      ...story.results,
      media: <Words words={study.results.map((result) => result.value)} />,
      full: (
        <>
          <ul className="rows-text long">
            {study.results.map((result) => (
              <li key={result.label}>
                <b>{result.value}</b>
                {result.label}
              </li>
            ))}
          </ul>
        </>
      ),
    },
    {
      title: copy.lessons,
      ...story.lessons,
      media: <Column images={[...images.slice(1), images[0]]} />,
      full: <Paragraphs texts={study.learnings} />,
    },
  ];

  return (
    <Stack
      tone="b"
      className="story"
      label={copy.detailLabel}
      cards={chapters.map(({ full, ...chapter }, i) => ({
        ...chapter,
        ...STORY_COLORS[i % 3],
        listLabel: copy.inShort,
        action: (
          <Reader
            title={chapter.title}
            tone={STORY_COLORS[i % 3].dark ? "white" : "black"}
          >
            {full}
          </Reader>
        ),
      }))}
    />
  );
}

export default function CaseStudy({
  project,
  next,
}: {
  project: Project & { caseStudy: CaseStudyData };
  next: Project | null;
}) {
  const { t, href } = useI18n();
  const copy = t.ui.case;
  const study = project.caseStudy;
  const brief = caseBrief(t.ui, project.slug);
  const media = caseMedia[project.slug];
  const { live, repos } = projectLinks(project);
  if (!brief || !media) {
    throw new Error(`Case study "${project.slug}" has no brief or media.`);
  }

  const facts = [
    [copy.role, study.role],
    [copy.period, brief.year],
    [copy.client, study.client],
    [copy.stack, project.tech.slice(0, 4).join(", ")],
  ];

  return (
    <>
      <main>
        <WideTitle title={project.title} fit={brief.fit} intro={brief.lead}>
          <TransitionLink
            href={href("/projects")}
            label={t.nav.projects}
            className="back mono"
          >
            <span aria-hidden="true">←</span>
            <span>{copy.back}</span>
          </TransitionLink>
        </WideTitle>
        <Cover src={media.cover} alt={study.hero.alt} />

        <section data-tone="a" className="facts">
          <dl>
            {facts.map(([label, value], i) => (
              <Reveal key={label} order={i}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </Reveal>
            ))}
          </dl>
          <div className="facts-links">
            {live && (
              <Button href={live} tone="blue">
                {copy.visit}
              </Button>
            )}
            {repos.map((repo) => (
              <Button key={repo.url} href={repo.url} tone="quiet">
                {repo.label ? `GitHub · ${repo.label}` : "GitHub"}
              </Button>
            ))}
          </div>
        </section>

        <section data-tone="b" className="challenge">
          <p className="label">[ {t.caseStudy.challenge} ]</p>
          <Fill text={brief.challenge} />
        </section>

        <Steps steps={brief.steps} images={media.steps} />

        <section data-tone="a" className="number">
          <Lines as="p" className="number-value" lines={[brief.number.value]} />
          <Reveal as="p">{brief.number.text}</Reveal>
        </section>

        <section data-tone="b" className="chapter">
          <Lines lines={copy.choices} />
        </section>
        <section data-tone="b" className="rows-section">
          <p className="label">[ {t.caseStudy.decisions} ]</p>
          <Rows
            rows={study.decisions.map((decision, i) => ({
              title: brief.decisions[i],
              content: (
                <>
                  <p className="rows-text long">{decision.why}</p>
                  <p className="mono">
                    {t.caseStudy.tradeoff}: {decision.tradeoff}
                  </p>
                </>
              ),
            }))}
          />
        </section>

        <section data-tone="a" className="chapter">
          <Lines lines={copy.detail} />
        </section>
        <Story
          study={study}
          story={brief.story}
          images={media.steps}
          tech={project.tech}
        />

        {next && (
          <section data-tone="a" className="next">
            <TransitionLink
              href={href(`/projects/${next.slug}`)}
              label={next.title}
            >
              <Image
                src={projectImage[next.slug]}
                alt=""
                width={1500}
                height={1000}
                sizes="100vw"
              />
              <span className="mono">{copy.next}</span>
              <b>
                {next.title}
                <Arrow />
              </b>
            </TransitionLink>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
