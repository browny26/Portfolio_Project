"use client";

import { useId, useState, type ReactNode } from "react";

export type Row = {
  title: string;
  role?: string;
  year?: string;
  content: ReactNode;
};

/** A list whose rows open one at a time. */
export default function Rows({
  rows,
  initial = 0,
  hover = false,
  onPick,
}: {
  rows: Row[];
  /** The row that starts open, -1 for none. */
  initial?: number;
  /** Open rows as the mouse passes over them, for short ones. */
  hover?: boolean;
  /** Clicking a row does this, instead of opening and closing it. */
  onPick?: (index: number) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(initial);
  const plain = rows.every((row) => !row.role);

  return (
    <ul className={`rows${plain ? " plain" : ""}${onPick ? " pick" : ""}`}>
      {rows.map((row, i) => (
        <li
          key={row.title}
          className={open === i ? "is-open" : undefined}
          onPointerEnter={(event) => {
            if (hover && event.pointerType === "mouse") setOpen(i);
          }}
          // On the whole row, text included: the button's clicks get here too.
          onClick={
            onPick &&
            (() => {
              setOpen(i);
              onPick(i);
            })
          }
        >
          <h3>
            <button
              type="button"
              aria-haspopup={onPick && "dialog"}
              aria-expanded={onPick ? undefined : open === i}
              aria-controls={onPick ? undefined : `${id}-${i}`}
              onFocus={() => onPick && setOpen(i)}
              onClick={(event) => {
                if (onPick) return;
                // With a mouse the row is open already: a click must not shut it.
                const byMouse =
                  hover &&
                  event.detail > 0 &&
                  window.matchMedia("(hover: hover)").matches;
                setOpen(open === i && !byMouse ? -1 : i);
              }}
            >
              <span className="big-name">{row.title}</span>
              {row.role && <span className="rows-role">{row.role}</span>}
              {row.year && <span className="rows-year">{row.year}</span>}
              {onPick ? (
                <svg
                  className="go"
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
              ) : (
                <i className="plus" aria-hidden="true" />
              )}
            </button>
          </h3>
          <div className="rows-body" id={`${id}-${i}`}>
            <div>{row.content}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
