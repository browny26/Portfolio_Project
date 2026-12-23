"use client";

import { useI18n } from "@/i18n/provider";
import { useRef, type ReactNode } from "react";
import { Arrow, Roll } from "./motion/Text";
import SidePanel, { useOpenPanel } from "./SidePanel";

/** A button that opens the long version of a text in a side panel. */
export default function Reader({
  title,
  tone,
  children,
}: {
  title: string;
  tone: "black" | "white";
  children: ReactNode;
}) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const openPanel = useOpenPanel();

  return (
    <>
      <button
        type="button"
        className={`btn ${tone}`}
        aria-haspopup="dialog"
        aria-label={`${t.ui.case.read}: ${title}`}
        onClick={() => openPanel(ref.current)}
      >
        <Roll>{t.ui.case.read}</Roll>
        <Arrow />
      </button>
      <SidePanel ref={ref} title={title}>
        {children}
      </SidePanel>
    </>
  );
}
