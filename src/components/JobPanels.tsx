"use client";

import { useI18n } from "@/i18n/provider";
import { useRef, type Ref } from "react";
import Button from "./Button";
import SidePanel, { useOpenPanel } from "./SidePanel";

/** Opens a job's panel by its position in `t.ui.jobs`. */
export function useJobPanels() {
  const ref = useRef<HTMLDivElement>(null);
  const openPanel = useOpenPanel();
  const openJob = (index: number) =>
    openPanel(ref.current?.querySelectorAll("dialog")[index]);
  return { ref, openJob };
}

/** The full story of each job, one side panel each. */
export default function JobPanels({ ref }: { ref: Ref<HTMLDivElement> }) {
  const { t, href } = useI18n();
  const copy = t.ui.jobPanel;

  return (
    <div ref={ref}>
      {t.ui.jobs.map((job) => {
        const full = t.experience.items.find((item) =>
          item.company.startsWith(job.company),
        );
        if (!full) throw new Error(`No experience for "${job.company}".`);
        const facts = [
          [copy.role, full.role],
          [copy.period, full.period],
          [copy.company, full.company],
          [copy.place, full.location],
        ];
        return (
          <SidePanel key={job.company} title={job.company}>
            <dl className="reader-facts">
              {facts.map(
                ([label, value]) =>
                  value && (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ),
              )}
            </dl>
            <div className="rows-more-step">
              <h3 className="rows-text long">{copy.work}</h3>
              <ul className="rows-text long">
                {full.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
            <div className="rows-more-step">
              <h3 className="rows-text long">{copy.tools}</h3>
              <p className="rows-text long">{full.tech.join(", ")}</p>
            </div>
            {job.project && (
              <Button
                href={href(`/projects/${job.project}`)}
                tone="blue"
                label={job.company}
              >
                {copy.project}
              </Button>
            )}
          </SidePanel>
        );
      })}
    </div>
  );
}
