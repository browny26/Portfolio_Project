"use client";

import { useI18n } from "@/i18n/provider";
import Button from "./Button";
import { Letters } from "./motion/Text";

export default function NotFoundContent() {
  const { t, href } = useI18n();
  const copy = t.ui.notFound;
  return (
    <main data-tone="b" className="lost">
      <h1 aria-label="404">
        <span aria-hidden="true">
          <Letters text="404" />
        </span>
      </h1>
      <p className="enter-fade">{copy.text}</p>
      <div className="enter-fade">
        <Button href={href("/")} tone="white" label={t.ui.menu.home}>
          {copy.home}
        </Button>
        <Button href={href("/projects")} tone="black" label={t.nav.projects}>
          {copy.projects}
        </Button>
      </div>
    </main>
  );
}
