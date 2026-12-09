/* eslint-disable @next/next/no-img-element -- local poster art */
import type { CSSProperties, ReactNode } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Hand, Maximize2, Minus, MousePointer2, Plus, Search } from "lucide-react";
import { TODAY, catalogue, parseDate, type Episode, type Show } from "@/lib/watchlist-catalogue";
import styles from "./watchlist-planner-sketches.module.css";

/**
 * Static sketches of the season planner for the deep-dive board. They draw on the real
 * catalogue, but every control is a drawing: nothing here is wired up. Following the
 * phase 1 review, marks only separate episodes that are out from those still to come.
 */

const DAY = 86_400_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const SHOW_IDS = ["yellowjackets", "the-gilded-age", "abbott-elementary", "strike", "only-murders-in-the-building"];

export const addDays = (iso: string, days: number) => new Date(parseDate(iso).getTime() + days * DAY).toISOString().slice(0, 10);
const diffDays = (from: string, to: string) => (parseDate(to).getTime() - parseDate(from).getTime()) / DAY;
export const dayMonth = (iso: string) => { const date = parseDate(iso); return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`; };
const monthYear = (iso: string) => { const date = parseDate(iso); return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`; };
const clamp = (value: number) => Math.min(100, Math.max(0, value));

type Row = { show: Show; season: number; first: string; last: string; marks: { date: string; count: number; out: boolean }[] };

function buildRow(show: Show): Row | null {
  const season = show.nextEpisode?.season ?? show.released.at(-1)?.season;
  const dated = show.allEpisodes.filter((episode): episode is Episode & { airdate: string } => episode.season === season && !!episode.airdate);
  if (season === undefined || !dated.length) return null;
  const counts = new Map<string, number>();
  for (const episode of dated) counts.set(episode.airdate, (counts.get(episode.airdate) ?? 0) + 1);
  return {
    show,
    season,
    first: dated[0].airdate,
    last: dated.at(-1)!.airdate,
    marks: [...counts].map(([date, count]) => ({ date, count, out: date <= TODAY })),
  };
}

export const ROWS = SHOW_IDS.map((id) => catalogue.find((show) => show.id === id)).flatMap((show) => (show ? [buildRow(show)].filter((row): row is Row => !!row) : []));

type Axis = "months" | "weeks" | "days";

function axisTicks(from: string, to: string, axis: Axis) {
  const ticks: { key: string; label: string; left: number; strong?: boolean }[] = [];
  const position = (iso: string) => (diffDays(from, iso) / diffDays(from, to)) * 100;
  if (axis === "months") {
    let cursor = `${from.slice(0, 7)}-01`;
    while (cursor < to) {
      const date = parseDate(cursor);
      const left = position(cursor);
      if (left >= 0) ticks.push({ key: cursor, label: `${MONTHS[date.getUTCMonth()]}${date.getUTCMonth() === 0 ? ` ${date.getUTCFullYear()}` : ""}`, left, strong: true });
      cursor = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
    }
  } else {
    const step = axis === "weeks" ? 7 : 1;
    let cursor = axis === "weeks" ? addDays(from, (8 - parseDate(from).getUTCDay()) % 7) : from;
    while (cursor < to) {
      const date = parseDate(cursor);
      const newMonth = date.getUTCDate() <= step;
      const label = axis === "weeks" ? (newMonth ? `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}` : `${date.getUTCDate()}`) : `${WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()}`;
      ticks.push({ key: cursor, label, left: position(cursor), strong: axis === "weeks" ? newMonth : date.getUTCDay() === 1 });
      cursor = addDays(cursor, step);
    }
  }
  return ticks;
}

/** A frame-sized season planner: toolbar, axis, five show rows and optional overlays. */
export function TimelineSketch({ from, to, axis, title, titleExtra, gutters, controls, above, overlay, floating, below, style, device = "desktop", marks }: {
  /** The marks settled on the phone: rail, released beads and upcoming rings as one grey shape, white only for an episode out today. */
  marks?: "unified";
  /** Phone draws the planner 375px wide, with posters only in the series column. */
  device?: "desktop" | "phone";
  from: string;
  to: string;
  axis: Axis;
  title?: ReactNode;
  /** A narrow column on each side of the timeline, outside the rows, for the moving pills. */
  gutters?: boolean;
  /** Drawn under the range heading, inside the same block. */
  titleExtra?: ReactNode;
  controls?: ReactNode;
  above?: ReactNode;
  overlay?: ReactNode;
  /** Popovers, positioned against the whole sketch so the board does not clip them. */
  floating?: ReactNode;
  below?: ReactNode;
  style?: CSSProperties;
}) {
  const span = diffDays(from, to);
  // At a day scale each date is a column, so marks sit in the middle of their day.
  const centre = axis === "days" ? 0.5 : 0;
  const position = (iso: string) => ((diffDays(from, iso) + centre) / span) * 100;
  const todayLeft = position(TODAY);
  const ticks = axisTicks(from, to, axis);
  const markWidth = axis === "days" ? 16 : axis === "weeks" ? 12 : 10;
  return (
    <div className={styles.sketch} data-device={device} data-gutters={gutters ? "" : undefined} style={style}>
      {marks === "unified" ? (
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <filter id="wl-goo-desktop">
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.7" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -6" />
          </filter>
        </svg>
      ) : null}
      <header className={styles.toolbar}>
        <div className={styles.title}>{title ?? <strong>{dayMonth(from)} – {dayMonth(addDays(to, -1))} {to.slice(0, 4)}</strong>}{titleExtra}</div>
        <div className={styles.controls}>{controls}</div>
      </header>
      {above}
      <div className={styles.board}>
        <div className={styles.corner}>Series</div>
        <div className={styles.axis}>
          {ticks.map((tick) => <span key={tick.key} data-strong={tick.strong ? "" : undefined} style={{ left: `${tick.left}%` }}>{tick.label}</span>)}
        </div>
        {ROWS.map((row) => {
          const left = clamp(position(row.first));
          const right = clamp(position(row.last));
          return (
            <div className={styles.row} key={row.show.id}>
              <div className={styles.series}>
                <img src={row.show.poster} alt="" />
                <strong>{row.show.title} <em>S{row.season}</em></strong>
              </div>
              <div className={styles.track}>
                {marks === "unified" ? (
                  <>
                    <div className={styles.goo}>
                      {right > left ? <span className={styles.rail} style={{ left: `${left}%`, width: `${right - left}%` }} /> : null}
                      {row.marks.filter((mark) => position(mark.date) >= 0 && position(mark.date) <= 100).map((mark) => (
                        <span key={mark.date} className={styles.mark} style={{ left: `${position(mark.date)}%`, width: mark.count > 1 ? markWidth + 10 : markWidth + 2, height: markWidth + 2 }} />
                      ))}
                    </div>
                    {row.marks.filter((mark) => position(mark.date) >= 0 && position(mark.date) <= 100 && mark.date > TODAY).map((mark) => (
                      <span key={mark.date} className={styles.hole} style={{ left: `${position(mark.date)}%`, width: mark.count > 1 ? markWidth + 3 : markWidth - 5, height: markWidth - 5 }} />
                    ))}
                    {row.marks.filter((mark) => mark.date === TODAY && position(mark.date) >= 0 && position(mark.date) <= 100).map((mark) => (
                      <span key={mark.date} className={styles.todayMark} style={{ left: `${position(mark.date)}%`, width: markWidth + 3, height: markWidth + 3 }} />
                    ))}
                  </>
                ) : (
                  <>
                    {right > left ? <span className={styles.rail} data-clipped-start={position(row.first) < 0 ? "" : undefined} data-clipped-end={position(row.last) > 100 ? "" : undefined} style={{ left: `${left}%`, width: `${right - left}%` }} /> : null}
                    {row.marks.filter((mark) => position(mark.date) >= 0 && position(mark.date) <= 100).map((mark) => (
                      <span key={mark.date} className={styles.mark} data-out={mark.out ? "" : undefined} style={{ left: `${position(mark.date)}%`, width: mark.count > 1 ? markWidth + 8 : markWidth, height: markWidth }} />
                    ))}
                  </>
                )}
              </div>
            </div>
          );
        })}
        <div className={styles.overlay}>
          {todayLeft >= 0 && todayLeft <= 100 ? <b className={styles.today} style={{ left: `${todayLeft}%` }}><span>Today</span></b> : null}
          {overlay}
        </div>
      </div>
      {below}
      {floating}
    </div>
  );
}

/* ── Controls drawn for the variations ── */

export function Segmented({ items, active }: { items: string[]; active: number }) {
  return <div className={styles.segmented}>{items.map((item, index) => <span key={item} data-active={index === active ? "" : undefined}>{item}</span>)}</div>;
}

export function IconButton({ children, label }: { children?: ReactNode; label?: string }) {
  return <span className={styles.iconButton}>{children}{label ? <em>{label}</em> : null}</span>;
}

export function ZoomSlider({ value, stops }: { value: number; stops: string[] }) {
  return (
    <div className={styles.slider}>
      <IconButton><Minus /></IconButton>
      <div className={styles.sliderTrack}>
        <i style={{ width: `${value}%` }} />
        <b style={{ left: `${value}%` }} />
        <div className={styles.sliderStops}>{stops.map((stop) => <span key={stop}>{stop}</span>)}</div>
      </div>
      <IconButton><Plus /></IconButton>
    </div>
  );
}

/** A year at a glance with the current view drawn as a window that can be dragged or resized. */
export function OverviewStrip({ from, to, windowFrom, windowTo, passive }: { from: string; to: string; windowFrom: string; windowTo: string; /** An indicator only: no handles, nothing to drag. */ passive?: boolean }) {
  const span = diffDays(from, to);
  const position = (iso: string) => clamp((diffDays(from, iso) / span) * 100);
  return (
    <div className={styles.overview} data-passive={passive ? "" : undefined}>
      <div className={styles.overviewMonths}>{axisTicks(from, to, "months").map((tick) => <span key={tick.key} style={{ left: `${tick.left}%` }}>{tick.label.slice(0, 3)}</span>)}</div>
      <div className={styles.overviewLines}>
        {ROWS.map((row) => <i key={row.show.id} style={{ left: `${position(row.first)}%`, width: `${Math.max(0.6, position(row.last) - position(row.first))}%` }} />)}
        <b className={styles.overviewToday} style={{ left: `${position(TODAY)}%` }} />
        <span className={styles.window} style={{ left: `${position(windowFrom)}%`, width: `${position(windowTo) - position(windowFrom)}%` }}>{passive ? null : <><u /><u /></>}</span>
      </div>
    </div>
  );
}

/**
 * The year strip at its smallest: no month names. Month ticks, season lines and the today
 * tick are each optional, so the variations can strip it down step by step.
 */
export function MiniYear({ from, to, windowFrom, windowTo, seasons = true, ticks = true, width, scrollbar, under, ghostFrom, ghostTo, dragLabel }: {
  /** Where the box was before a drag began, drawn as a dashed outline. */
  ghostFrom?: string;
  ghostTo?: string;
  /** Dates shown on the box while it is being dragged. */
  dragLabel?: string;
  from: string;
  to: string;
  windowFrom: string;
  windowTo: string;
  seasons?: boolean;
  ticks?: boolean;
  width?: number | string;
  /** Drawn as a thin bar under the board, like a scrollbar. */
  scrollbar?: boolean;
  /** Under the board, across the timeline's full width, keeping the season lines. */
  under?: boolean;
}) {
  const span = diffDays(from, to);
  const position = (iso: string) => clamp((diffDays(from, iso) / span) * 100);
  const strip = (
    <div className={styles.miniYear} data-scrollbar={scrollbar ? "" : undefined} data-under={under ? "" : undefined} data-seasons={seasons ? "" : undefined} style={{ width }}>
      {ticks ? axisTicks(from, to, "months").map((tick) => <s key={tick.key} style={{ left: `${tick.left}%` }} />) : null}
      <div className={styles.miniLines}>
        {seasons
          ? ROWS.map((row) => <i key={row.show.id} style={{ left: `${position(row.first)}%`, width: `${Math.max(1, position(row.last) - position(row.first))}%` }} />)
          : <i style={{ left: 0, width: "100%" }} />}
      </div>
      {ghostFrom && ghostTo ? <span className={styles.miniGhost} style={{ left: `${position(ghostFrom)}%`, width: `${position(ghostTo) - position(ghostFrom)}%` }} /> : null}
      <span className={styles.miniWindow} data-dragging={dragLabel ? "" : undefined} style={{ left: `${position(windowFrom)}%`, width: `${position(windowTo) - position(windowFrom)}%` }}>
        {dragLabel ? <em>{dragLabel}</em> : null}
      </span>
      <b className={styles.miniToday} style={{ left: `${position(TODAY)}%` }} />
    </div>
  );
  if (!under) return strip;
  // Framed like the board above: same edge and corner, same column for the label, so the strip
  // keeps exactly the timeline's width.
  return (
    <div className={styles.miniFrame}>
      <div className={styles.miniCorner}>
        Year view
        <small>{monthYear(from)} – {monthYear(addDays(to, -1))}</small>
      </div>
      <div className={styles.miniSpan}>{strip}</div>
    </div>
  );
}

export function TodayChip({ side = "left" }: { side?: "left" | "right" }) {
  return <span className={styles.todayChip} data-side={side}>{side === "left" ? <ChevronLeft /> : null}Today, {dayMonth(TODAY)}{side === "right" ? <ChevronRight /> : null}</span>;
}

export function EdgeArrows({ hint, tall, slim, near, gutter }: {
  /** Pills that fill the sketch's side columns (needs `gutters` on the sketch). */
  gutter?: boolean;
  hint?: string;
  /** Pills spanning every row, so they read as belonging to the whole timeline. */
  tall?: boolean;
  /** Tall pills drawn narrow and dim, until the pointer is near one. */
  slim?: boolean;
  /** The side the pointer is near, drawn at full strength. */
  near?: "left" | "right";
}) {
  const state = (side: "left" | "right") => ({
    "data-side": side,
    "data-tall": tall || slim || gutter ? "" : undefined,
    "data-gutter": gutter ? "" : undefined,
    "data-slim": slim ? "" : undefined,
    "data-near": near === side ? "" : undefined,
  });
  return (
    <>
      <span className={styles.edgeArrow} {...state("left")}><ChevronLeft /></span>
      <span className={styles.edgeArrow} {...state("right")}><ChevronRight />{hint ? <em>{hint}</em> : null}</span>
    </>
  );
}

export function Pointer({ left, top, kind = "pointer", label }: { left: string; top: number; kind?: "pointer" | "grab"; label?: string }) {
  return (
    <span className={styles.pointer} style={{ left, top }}>
      {kind === "grab" ? <Hand /> : <MousePointer2 />}
      {label ? <em>{label}</em> : null}
    </span>
  );
}

export function ZoomOrigin({ left }: { left: string }) {
  return <i className={styles.zoomOrigin} style={{ left }} />;
}

export function MonthStrip({ months, from, to }: { months: string[]; from: number; to: number }) {
  return <div className={styles.monthStrip}>{months.map((month, index) => <span key={month} data-in-view={index >= from && index <= to ? "" : undefined} data-start={index === from ? "" : undefined} data-end={index === to ? "" : undefined}>{month}</span>)}</div>;
}

export function RangeButton({ children }: { children: ReactNode }) {
  return <span className={styles.rangeButton}>{children}<ChevronDown /></span>;
}

/** Two months of days with a selected range, drawn as a popover. */
export function RangeCalendar({ months, rangeFrom, rangeTo, style }: { months: [number, number][]; rangeFrom: string; rangeTo: string; style?: CSSProperties }) {
  return (
    <div className={styles.popover} style={style}>
      <div className={styles.calendars}>
        {months.map(([year, month]) => {
          const first = new Date(Date.UTC(year, month, 1));
          const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
          const offset = (first.getUTCDay() + 6) % 7;
          return (
            <div key={`${year}-${month}`} className={styles.calendar}>
              <strong>{MONTHS[month]} {year}</strong>
              <div className={styles.calendarGrid}>
                {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => <small key={index}>{day}</small>)}
                {Array.from({ length: offset }, (_, index) => <span key={`blank-${index}`} />)}
                {Array.from({ length: days }, (_, index) => {
                  const iso = new Date(Date.UTC(year, month, index + 1)).toISOString().slice(0, 10);
                  const inRange = iso >= rangeFrom && iso <= rangeTo;
                  return <span key={iso} data-in-range={inRange ? "" : undefined} data-edge={iso === rangeFrom || iso === rangeTo ? "" : undefined} data-today={iso === TODAY ? "" : undefined}>{index + 1}</span>;
                })}
              </div>
            </div>
          );
        })}
      </div>
      <footer><span>{dayMonth(rangeFrom)} – {dayMonth(rangeTo)}</span><b>Show range</b></footer>
    </div>
  );
}

export function GoToField({ value, suggestions, style }: { value: string; suggestions: string[]; style?: CSSProperties }) {
  return (
    <div className={styles.goTo} style={style}>
      <div className={styles.goToField}><Search /><span>{value}</span><i /></div>
      <ul>{suggestions.map((suggestion, index) => <li key={suggestion} data-active={index === 0 ? "" : undefined}>{suggestion}</li>)}</ul>
    </div>
  );
}

export function FitButton() {
  return <IconButton label="Fit all"><Maximize2 /></IconButton>;
}

/* ── One evening by the hour ── */

type HourRow = { title: string; season: number; poster: string; detail: string; at: number; count: number; note?: string };

/** An hour axis for one evening. `at` is hours after the axis start. */
export function HourSketch({ title, startHour, hours, rows, footnote }: { title: string; startHour: number; hours: number; rows: HourRow[]; footnote: string }) {
  const position = (at: number) => (at / hours) * 100;
  return (
    <div className={styles.sketch}>
      <header className={styles.toolbar}>
        <div className={styles.title}><strong>{title}</strong></div>
        <div className={styles.controls}><Segmented items={["Day", "Week", "Month", "Season"]} active={0} /></div>
      </header>
      <div className={styles.board}>
        <div className={styles.corner}>Series</div>
        <div className={styles.axis}>
          {Array.from({ length: hours + 1 }, (_, index) => {
            const hour = (startHour + index) % 24;
            return index < hours ? <span key={index} data-strong={hour === 0 ? "" : undefined} style={{ left: `${position(index)}%` }}>{`${String(hour).padStart(2, "0")}:00`}</span> : null;
          })}
        </div>
        {rows.map((row) => (
          <div className={styles.row} key={row.title}>
            <div className={styles.series}>
              <img src={row.poster} alt="" />
              <strong>{row.title} <em>S{row.season}</em></strong>
            </div>
            <div className={styles.track}>
              <span className={styles.mark} style={{ left: `${position(row.at)}%`, width: row.count > 1 ? 24 : 16, height: 16 }} />
              <span className={styles.hourLabel} data-before={row.at > hours * 0.7 ? "" : undefined} style={{ left: `${position(row.at)}%` }}>{row.detail}</span>
            </div>
          </div>
        ))}
        <div className={styles.overlay}>
          {Array.from({ length: hours }, (_, index) => <i key={index} className={styles.hourLine} style={{ left: `${position(index)}%` }} />)}
        </div>
      </div>
      <p className={styles.footnote}>{footnote}</p>
    </div>
  );
}

export const posterOf = (id: string) => catalogue.find((show) => show.id === id)?.poster ?? "";

/* ── Zoom direction: slider first, set spans behind one button ── */

/** The button that holds the set spans. Its label reads out the current scale. */
export function SpanButton({ children, open }: { children: ReactNode; open?: boolean }) {
  return <span className={styles.spanButton} data-open={open ? "" : undefined}>{children}<ChevronDown /></span>;
}

/** The set spans, as a menu on desktop or a sheet on a phone. */
export function SpanList({ items, active, sheet, style }: { items: string[]; active?: string; sheet?: boolean; style?: CSSProperties }) {
  return (
    <div className={styles.spanList} data-sheet={sheet ? "" : undefined} style={style}>
      {sheet ? <strong>Show</strong> : null}
      <ul>
        {items.map((item) => <li key={item} data-active={item === active ? "" : undefined}>{item}{item === active ? <Check /> : null}</li>)}
      </ul>
      <footer><Maximize2 />Fit all seasons</footer>
    </div>
  );
}

/* ── Devices ── */

/** A phone outline around one or more phone-sized sketches. */
export function Phone({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <figure className={styles.phoneFigure}>
      <div className={styles.phone}>{children}</div>
      {label ? <figcaption>{label}</figcaption> : null}
    </figure>
  );
}

export function Pair({ children }: { children: ReactNode }) {
  return <div className={styles.pair}>{children}</div>;
}

export function Finger({ left, top, label, direction = "left" }: { left: string; top: number; label?: string; direction?: "left" | "right" }) {
  return (
    <span className={styles.finger} style={{ left, top }} data-direction={direction}>
      <i />
      {label ? <em>{label}</em> : null}
    </span>
  );
}

type Fit = "good" | "partial" | "poor";
export type MatrixRow = { id: string; name: string; cells: { fit: Fit; text: string }[] };

/** How each way of moving holds up on each kind of input. */
export function DeviceMatrix({ columns, rows }: { columns: string[]; rows: MatrixRow[] }) {
  return (
    <div className={styles.matrix} style={{ gridTemplateColumns: `220px repeat(${columns.length}, minmax(0, 1fr))` }}>
      <span />
      {columns.map((column) => <strong key={column}>{column}</strong>)}
      {rows.map((row) => (
        <div key={row.id} className={styles.matrixRow}>
          <b><em>{row.id}</em>{row.name}</b>
          {row.cells.map((cell, index) => (
            <span key={index} data-fit={cell.fit}><i />{cell.text}</span>
          ))}
        </div>
      ))}
      <footer>
        <span data-fit="good"><i />Works well</span>
        <span data-fit="partial"><i />Works with care</span>
        <span data-fit="poor"><i />Does not work</span>
      </footer>
    </div>
  );
}
