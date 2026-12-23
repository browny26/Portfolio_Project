"use client";

import { cvLinks } from "@/i18n/config";
import { useI18n } from "@/i18n/provider";
import Button from "./Button";
import Footer from "./Footer";
import JobPanels, { useJobPanels } from "./JobPanels";
import { Arrow, Fill, Lines, Reveal } from "./motion/Text";
import WideTitle from "./WideTitle";

export default function AboutContent() {
  const { t, lang } = useI18n();
  const copy = t.ui.about;
  const { ref: panelsRef, openJob } = useJobPanels();

  return (
    <>
      <main>
        <WideTitle title={copy.title} fit={copy.fit} intro={copy.intro} />

        <section data-tone="a" className="bio">
          <Reveal wipe>
            <div className="panel" aria-hidden="true">
              <i />
            </div>
          </Reveal>
          <div>
            <Fill text={copy.bio} />
            <dl>
              {copy.facts.map((fact, i) => (
                <Reveal key={fact.label} order={i}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </Reveal>
              ))}
            </dl>
            <Reveal className="bio-cv">
              {cvLinks(lang).map((cv, i) => (
                <Button
                  key={cv.locale}
                  href={cv.href}
                  hrefLang={cv.locale}
                  tone={i ? "quiet" : "white"}
                >
                  {copy.cv[cv.locale]}
                </Button>
              ))}
            </Reveal>
          </div>
        </section>

        <section data-tone="b" className="chapter">
          <Lines lines={copy.toolsTitle} />
        </section>
        <section data-tone="b" className="tools">
          <dl>
            {copy.tools.map((group) => (
              <Reveal key={group.label}>
                <dt>{group.label}</dt>
                <dd>
                  {group.items.map((item, i) => (
                    <span key={item} style={{ whiteSpace: "pre" }}>
                      {item}
                      {i < group.items.length - 1 && ", "}
                    </span>
                  ))}
                </dd>
              </Reveal>
            ))}
          </dl>
        </section>

        <section data-tone="a" className="tiles">
          <Lines lines={[copy.worked]} />
          <ul className="jobs">
            {t.ui.jobs.map((job, i) => (
              <Reveal as="li" key={job.company} order={i % 3}>
                <div>
                  <Arrow />
                  <p className="mono">{job.period}</p>
                  <h3>
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      onClick={() => openJob(i)}
                    >
                      {job.company}
                    </button>
                  </h3>
                  <p className="role">{job.role}</p>
                  <p className="copy">{job.text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
          <Lines lines={[copy.studied]} />
          <ul className="school">
            {copy.education.map((school, i) => (
              <Reveal as="li" key={school.title} order={i}>
                <div>
                  <p className="mono">{school.period}</p>
                  <h3>{school.title}</h3>
                  <p className="role">{school.kind}</p>
                  <p className="copy">{school.place}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </section>
        <JobPanels ref={panelsRef} />
      </main>
      <Footer />
    </>
  );
}
