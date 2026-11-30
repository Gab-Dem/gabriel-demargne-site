"use client";

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./photography-architecture.module.css";

// Moving layout for the Architecture Style photography pages (index and galleries).
// Fixed: furniture (rendered by the page), the contents on the start line at the left edge,
// and a quiet counter on the bottom line in column 1. Moving: one column of photos with
// their labels in columns 3–6. Photos of one section form a group: one label, with the
// group's first photo, then the rest a tight gap apart; groups sit a far gap apart.
// The photo crossing the start line is the current one; the contents mark its section in
// red and the counter follows it.
// Phones: the contents are part of the first screen. Past it, a strip fixed to the bottom
// of the screen holds the photo count, "Contents" (opens them as a full-page sheet) and
// "Top".

export type ArchScrollEntry = {
  id: string;
  src: string;
  ratio: number;
  alt: string;
  section?: string;
  href?: string;
  // Photos that belong together, shown side by side in one row that never stacks.
  parts?: readonly { src: string; ratio: number; alt: string }[];
  // Label, given only to the first photo of a group.
  title?: string;
  lines?: readonly string[];
};

export type ArchContentsGroup = {
  heading?: string;
  // `href` opens the section's own page; without it the link jumps to `target` on this page.
  items: readonly { label: string; section: string; target: string; href?: string }[];
};

type Vars = CSSProperties & Record<`--${string}`, string | number>;

export function ArchScroller({
  entries,
  intro,
  groups = [],
  singles = false,
  outro,
}: {
  entries: readonly ArchScrollEntry[];
  intro: ReactNode;
  // Shown under the count at the end of the contents (layout C: Contact on phones).
  outro?: ReactNode;
  groups?: readonly ArchContentsGroup[];
  // Every photo is its own section (the index): with no runs of photos, a landscape
  // label can sit underneath without falling between two photos of a group.
  singles?: boolean;
}) {
  const [activeId, setActiveId] = useState(entries[0]?.id);
  // Phones: the bottom strip appears once the reader has scrolled past the first screen.
  const [pastFirstScreen, setPastFirstScreen] = useState(false);

  const columnRef = useRef<HTMLDivElement>(null);
  const contentsRef = useRef<HTMLElement>(null);
  // Window height, so the start-line band is rebuilt when the window is resized.
  const [viewportHeight, setViewportHeight] = useState(0);

  useEffect(() => {
    const onResize = () => setViewportHeight(window.innerHeight);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const column = columnRef.current;
    if (!column) return;

    // A one-pixel band on the start line, read from where the fixed contents begin (CSS
    // sets it); where the contents are not fixed (phones), a third of the way down.
    // Where the contents stick rather than stay fixed (layout C), the line is where they
    // stick.
    const contents = contentsRef.current;
    const position = contents ? getComputedStyle(contents).position : "";
    const line =
      contents && position === "fixed"
        ? Math.round(contents.getBoundingClientRect().top)
        : contents && position === "sticky"
          ? Math.round(parseFloat(getComputedStyle(contents).top))
          : Math.round(window.innerHeight / 3);
    const observer = new IntersectionObserver(
      (records) => {
        // At the end of the page the last photo stays current (see onScroll below).
        const remaining = document.documentElement.scrollHeight - (window.innerHeight + window.scrollY);
        if (remaining <= 4) return;
        for (const record of records) {
          if (record.isIntersecting) setActiveId((record.target as HTMLElement).id);
        }
      },
      { rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 1)}px 0px` },
    );

    column.querySelectorAll("article").forEach((article) => observer.observe(article));

    // Scrolling stops at the last photo, which may never reach the start line: at the end
    // of the page the last photo is the current one.
    const lastId = entries.at(-1)?.id;
    const onScroll = () => {
      setPastFirstScreen(window.scrollY >= window.innerHeight);
      const remaining = document.documentElement.scrollHeight - (window.innerHeight + window.scrollY);
      if (remaining <= 4 && lastId) setActiveId(lastId);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [entries, viewportHeight]);

  const currentIndex = Math.max(0, entries.findIndex((entry) => entry.id === activeId));
  const current = entries[currentIndex];

  // The counter counts photos (a set counts each of its photos), to match the title, and
  // shows the last photo of the current row, so the end of the page reads "61 / 61".
  const photoTotal = entries.reduce((count, entry) => count + (entry.parts?.length ?? 1), 0);
  const photoPosition = entries
    .slice(0, currentIndex + 1)
    .reduce((count, entry) => count + (entry.parts?.length ?? 1), 0);
  const counterText = `${String(photoPosition).padStart(2, "0")} / ${String(photoTotal).padStart(2, "0")}`;

  const sheetRef = useRef<HTMLDialogElement>(null);


  // In the sheet, choosing an item also closes the sheet.
  const renderGroups = (inSheet = false) =>
    groups.map((group, index) => (
      <div key={group.heading ?? index}>
        {group.heading ? <h2 className={styles.heading}>{group.heading}</h2> : null}
        <ol className={styles.list}>
          {group.items.map((item) => (
            <li key={item.target}>
              {item.href ? (
                <Link
                  href={item.href}
                  onClick={inSheet ? () => sheetRef.current?.close() : undefined}
                  aria-current={item.section === current?.section ? "location" : undefined}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  href={`#${item.target}`}
                  onClick={inSheet ? () => sheetRef.current?.close() : undefined}
                  aria-current={item.section === current?.section ? "location" : undefined}
                >
                  {item.label}
                </a>
              )}
            </li>
          ))}
        </ol>
      </div>
    ));

  return (
    <>
      <div className={`${styles.column} ${singles ? styles.columnSingles : ""}`} ref={columnRef}>
        {entries.map((entry, index) => {
          const image = (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={entry.src} alt={entry.alt} loading={index < 2 ? "eager" : "lazy"} decoding="async" />
          );
          // All notes for a photo sit together on one edge.
          const title = entry.title ? (
            entry.href ? (
              <Link href={entry.href}>
                <b>{entry.title}</b>
              </Link>
            ) : (
              <b>{entry.title}</b>
            )
          ) : null;
          const [firstLine, ...otherLines] = entry.lines ?? [];
          const head = title ?? firstLine;
          const rest = title ? (entry.lines ?? []) : otherLines;
          const hasLabel = Boolean(head);
          const joined = index > 0 && entry.section !== undefined && entries[index - 1].section === entry.section;

          return (
            <article
              key={entry.id}
              id={entry.id}
              className={[
                styles.entry,
                entry.ratio >= 1 ? styles.entryLandscape : styles.entryPortrait,
                joined ? styles.entryJoined : "",
              ].join(" ")}
              style={{ "--r": entry.ratio } as Vars}
            >
              {entry.parts ? (
                // A set: one row, the tight gap between photos, shared top and bottom edges.
                <div className={styles.set} style={{ "--n": entry.parts.length } as Vars}>
                  {entry.parts.map((part) => (
                    <figure key={part.src} className={styles.figure} style={{ "--r": part.ratio } as Vars}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={part.src} alt={part.alt} loading={index < 2 ? "eager" : "lazy"} decoding="async" />
                    </figure>
                  ))}
                </div>
              ) : (
                <figure className={styles.figure}>
                  {entry.href ? (
                    <Link href={entry.href} aria-label={`Open ${entry.title ?? entry.alt}`}>{image}</Link>
                  ) : (
                    image
                  )}
                </figure>
              )}
              {hasLabel ? (
                <div className={styles.label}>
                  <span>{head}</span>
                  {rest.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>

      <nav className={styles.contents} aria-label="Contents" ref={contentsRef}>
        <div>{intro}</div>
        {renderGroups()}
        {/* Phone layout B only: the count sits under the contents. */}
        <p className={styles.counterInline} aria-hidden="true">
          {counterText}
        </p>
        {outro}
      </nav>

      <span className={styles.counter} aria-hidden="true">
        {counterText}
      </span>

      {/* Phones only (hidden on wide screens by CSS): the bottom strip. */}
      <div className={styles.strip} data-visible={pastFirstScreen ? "true" : "false"} inert={!pastFirstScreen}>
        <span>{counterText}</span>
        <button type="button" onClick={() => sheetRef.current?.showModal()}>
          Contents
        </button>
        <a className={styles.back} href="#top">
            <svg width="12" height="13" viewBox="0 0 12 13" fill="none" aria-hidden="true">
              <path
                d="M6 12V1m0 0L1.5 5.5M6 1l4.5 4.5"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          Top
        </a>
      </div>

      <dialog
        className={styles.sheet}
        ref={sheetRef}
        aria-label="Contents"
        onClick={(event) => {
          // A tap on the sheet's own background (not its content) closes it.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className={styles.sheetBar}>
          <span>{counterText}</span>
          <button type="button" className={styles.sheetClose} onClick={() => sheetRef.current?.close()}>
            Close
          </button>
        </div>
        <div className={styles.sheetBody}>
          <div>{intro}</div>
          {renderGroups(true)}
        </div>
      </dialog>
    </>
  );
}
