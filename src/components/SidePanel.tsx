"use client";

import { useI18n } from "@/i18n/provider";
import { useId, type ReactNode, type Ref } from "react";
import { Roll } from "./motion/Text";
import { useLenis } from "./SmoothScroll";

/** Opens a panel and holds the page still behind it. */
export function useOpenPanel() {
  const lenis = useLenis();
  return (panel: HTMLDialogElement | null | undefined) => {
    if (!panel || panel.open) return;
    lenis?.current?.stop();
    panel.showModal();
    panel.scrollTop = 0;
  };
}

/** A text to read at length, in a panel that slides in from the side. */
export default function SidePanel({
  ref,
  title,
  children,
}: {
  ref?: Ref<HTMLDialogElement>;
  title: string;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const id = useId();
  const lenis = useLenis();

  return (
    <dialog
      ref={ref}
      className="reader"
      aria-labelledby={id}
      data-lenis-prevent=""
      onClose={() => lenis?.current?.start()}
      onClick={(event) => {
        const { currentTarget: panel, target } = event;
        // The dialog itself is only hit outside its content. A link leaves for
        // another page, and the page transition would play behind the panel.
        if (target === panel || (target as Element).closest("a")) panel.close();
      }}
    >
      <div>
        <div className="reader-head">
          <h2 id={id}>{title}</h2>
          <button
            type="button"
            className="btn black"
            onClick={(event) => event.currentTarget.closest("dialog")?.close()}
          >
            <Roll>{t.ui.case.close}</Roll>
          </button>
        </div>
        <div className="rows-more">{children}</div>
      </div>
    </dialog>
  );
}
