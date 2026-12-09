"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { AnswersPlanner, ChartButton, CoverTable, PhoneScreen, RowsPlanner, TablePlanner } from "./watchlist-planner-mobile";
import { EARLIER, Wipe } from "./watchlist-planner-present";
import { EdgeArrows, MonthStrip, OverviewStrip, Pointer, ROWS, Segmented, TimelineSketch, TodayChip, ZoomSlider } from "./watchlist-planner-sketches";
import sketchStyles from "./watchlist-planner-sketches.module.css";
import mobileStyles from "./watchlist-planner-mobile.module.css";
import styles from "./watchlist-planner-portfolio.module.css";

/**
 * The season planner deep dive as it appears in the design portfolio. The planners are the
 * same sketch components as the study board, so the reader can operate them.
 */

/** Draws its children at a fixed design width and scales them to the space available. */
function Fit({ width, fill, children }: { width: number; /** Scale up as well as down, and let callouts overhang. */ fill?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setZoom(fill ? element.clientWidth / width : Math.min(1, element.clientWidth / width));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [width, fill]);
  return <div ref={ref} className={styles.fit} data-fill={fill ? "" : undefined}><div style={{ width, zoom, "--fit-zoom": zoom } as CSSProperties}>{children}</div></div>;
}

/**
 * Fills an edge to edge panel. Its children are scaled so that content `width` wide fits
 * between the page's side paddings; the drawing itself runs on to both edges.
 */
function Bleed({ width, children }: { width: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLElement>(null);
  const [size, setSize] = useState({ zoom: 1, outer: width });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || !ruler.current) return;
    const measure = () => setSize({ zoom: ruler.current!.clientWidth / width, outer: element.clientWidth });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [width]);
  return (
    <div ref={ref} className={styles.fit}>
      <i ref={ruler} className={styles.ruler} />
      <div style={{ width: size.outer / size.zoom, zoom: size.zoom, "--fit-zoom": size.zoom } as CSSProperties}>{children}</div>
    </div>
  );
}

// A callout outlines one part of the planner in blue and numbers it, as on the study board.
/** Shows a 960-wide sketch zoomed in on one part: `focus` is centred, `span` sketch pixels fill the frame's width. */
function Crop({ focus, span, children }: { focus: string; span: number; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ zoom: 1, x: 0, y: 0 });
  useLayoutEffect(() => {
    const box = frame.current;
    const content = inner.current;
    if (!box || !content) return;
    const measure = () => {
      // On phones a step that is not showing takes no room; it is measured when it appears.
      if (!box.clientWidth) return;
      const zoom = box.clientWidth / span;
      const outer = content.getBoundingClientRect();
      const now = outer.width / 960 || 1;
      const rects = [...content.querySelectorAll(focus)].map((match) => match.getBoundingClientRect());
      if (!rects.length) return setView({ zoom, x: 0, y: 0 });
      const centreX = ((Math.min(...rects.map((r) => r.left)) + Math.max(...rects.map((r) => r.right))) / 2 - outer.left) / now;
      const centreY = ((Math.min(...rects.map((r) => r.top)) + Math.max(...rects.map((r) => r.bottom))) / 2 - outer.top) / now;
      const tall = outer.height / now;
      const high = box.clientHeight / zoom;
      // Keep the crop on the sketch, but let it run a little past an edge, so a part that sits
      // in a corner is framed with a margin and is not flush against the card.
      const pad = span * 0.07;
      const x = Math.min(Math.max(centreX - span / 2, -pad), 960 - span + pad);
      const y = Math.min(Math.max(centreY - high / 2, -pad), Math.max(tall - high, 0) + pad);
      setView({ zoom, x, y });
    };
    measure();
    document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [focus, span]);
  return (
    <div ref={frame} className={styles.crop}>
      <div ref={inner} style={{ width: 960, transformOrigin: "0 0", transform: `scale(${view.zoom}) translate(${-view.x}px, ${-view.y}px)` }}>{children}</div>
    </div>
  );
}

// A callout names a part by selector, or by a box in percent of the frame (for a capture).
// Its fate says what became of the part, so nothing is shown without it.
type Fate = "Kept" | "Dropped" | "Replaced";
type Note = {
  target?: string; box?: [number, number, number, number]; nth?: number; through?: number; fate?: Fate; text: string;
  /** On phones only: where the numbered circle is centred on the outline, as a share of its
      width and height. Left out, and on wider screens, it sits on the top left corner. */
  at?: [number, number];
  /** Moves the circle off that point, counted in its own radius: [-1.3, 0] sets it clear to the left. */
  nudge?: [number, number];
};
const sel = (name: string) => `.${sketchStyles[name]}`;

// Part 1: what came before the working planner. Real artefacts in the order they were made;
// the red notes on the sketches are the reasoning written at the time.
const EARLY: { title: string; text: string; /** A capture set inside a card of the sketches' paper, with room around it. */ card?: boolean; images: { src: string; alt: string; width: number; height: number; /** The image's own paper colour, continued across its card. */ paper?: string }[] }[] = [
  {
    title: "Seasons as rows across weeks",
    text: "Each series is a row and each week a column, so overlapping seasons sit one above the other.",
    images: [{ src: "/watchlist/calendar-series-release-sketch-v1.png", alt: "Pencil sketch of series drawn as rows across weekly columns", width: 1740, height: 904, paper: "#ebeaeb" }],
  },
  {
    title: "Another grid, set aside",
    text: "Months as rows left no room for many shows, made a series wrap between rows and depended on colour.",
    images: [{ src: "/watchlist/calendar-grid-investigation-v9.png", alt: "Annotated sketch of months as rows and weeks as columns", width: 1536, height: 1024, paper: "#e4e3e4" }],
  },
  {
    title: "Two zoom levels",
    text: "Drawn at six weeks and at twenty-five. Labels show only up close; further out, a dot per episode keeps the rhythm.",
    images: [
      { src: "/watchlist/calendar-series-release-close-annotations-v1.png", alt: "Annotated sketch of the planner at six weeks, with episode labels", width: 1736, height: 906, paper: "#e9e9ea" },
      { src: "/watchlist/calendar-series-release-zoomed-out-annotations-v1.png", alt: "Annotated sketch of the planner at twenty-five weeks, with a dot per episode", width: 1600, height: 983, paper: "#ededed" },
    ],
  },
  {
    title: "The first build",
    text: "Built as bars on a timeline, with sliders for zoom and position. The redesign started here.",
    card: true,
    images: [{ src: "/watchlist/planner-first-version.jpg", alt: "The first built planner: light bars on a dark timeline with zoom and position sliders", width: 2256, height: 944 }],
  },
];

// Part 2: the initial redesign of the first build, with the review's verdict on each part.
const REVIEW: Note[] = [
  { box: [57.5, 1.7, 28.8, 7.7], fate: "Replaced", text: "Fixed spans. Each click jumps the scale." },
  { box: [86.9, 1.7, 13.1, 7.7], fate: "Dropped", text: "Arrows and a Today button. Today is always marked on the timeline." },
  { box: [0, 20.8, 72.5, 10.2], fate: "Dropped", text: "Episodes per week." },
  { box: [1.6, 32, 24.5, 10.6], fate: "Kept", text: "The series column. Only its count of episodes to watch goes." },
  { box: [36, 34.6, 27.5, 5], fate: "Kept", text: "One rail per season." },
  { box: [0, 95.6, 29, 4.4], fate: "Dropped", text: "Watched and not watched. The planner only needs saved shows." },
];

/** Draws its children with blue numbered outlines on the parts the notes name. */
function Called({ width, notes, children }: { width: number; notes: Note[]; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [boxes, setBoxes] = useState<{ x: number; y: number; w: number; h: number }[]>([]);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const frame = element.getBoundingClientRect();
      const scale = frame.width / width || 1;
      setBoxes(notes.map((note) => {
        if (note.box) {
          const [x, y, w, h] = note.box;
          const height = frame.height / scale;
          return { x: (x / 100) * width, y: (y / 100) * height, w: (w / 100) * width, h: (h / 100) * height };
        }
        if (!note.target) return { x: 0, y: 0, w: 0, h: 0 };
        const first = note.nth ?? 0;
        const rects = [...element.querySelectorAll(note.target)].slice(first, (note.through ?? first) + 1).map((match) => match.getBoundingClientRect());
        if (!rects.length) return { x: 0, y: 0, w: 0, h: 0 };
        const left = Math.min(...rects.map((r) => r.left));
        const top = Math.min(...rects.map((r) => r.top));
        const right = Math.max(...rects.map((r) => r.right));
        const bottom = Math.max(...rects.map((r) => r.bottom));
        return { x: (left - frame.left) / scale - 6, y: (top - frame.top) / scale - 6, w: (right - left) / scale + 12, h: (bottom - top) / scale + 12 };
      }));
    };
    measure();
    document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [notes, width]);
  return (
    <div ref={ref} className={styles.called} style={{ width }}>
      {children}
      <div className={styles.marks} aria-hidden="true">
        {boxes.map((box, index) => {
          if (!box.w) return null;
          const { at, nudge } = notes[index];
          const number = <b>{index + 1}</b>;
          return (
            <span key={index} style={{ left: box.x, top: box.y, width: box.w, height: box.h }}>
              {at ? <i style={{ "--ax": `${at[0] * 100}%`, "--ay": `${at[1] * 100}%`, "--dx": nudge?.[0] ?? 0, "--dy": nudge?.[1] ?? 0 } as CSSProperties}>{number}</i> : number}
            </span>
          );
        })}
      </div>
    </div>
  );
}



// A visual that carries its own title has a caption of description only.
function Caption({ label, children }: { label?: ReactNode; children: ReactNode }) {
  return (
    <figcaption className="design-portfolio-visual__caption">
      {label ? <h3>{label}</h3> : null}
      <p>{children}</p>
    </figcaption>
  );
}

function StepNav({ step, count, onStep, label }: { step: number; count: number; onStep: (step: number) => void; /** Omit to show the arrows alone; the count is then written elsewhere. */ label?: string }) {
  return (
    <div className={styles.nav}>
      <button type="button" aria-label="Back" disabled={step === 0} onClick={() => onStep(step - 1)}><ChevronLeft size={18} /></button>
      <button type="button" aria-label="Next" disabled={step === count - 1} onClick={() => onStep(step + 1)}><ChevronRight size={18} /></button>
      {label ? <span>{label} {step + 1} of {count}</span> : null}
    </div>
  );
}

/** Phones: cards in a row that is swiped sideways, with a dot for each card under it. */
function Carousel({ children }: { children: ReactNode[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const onScroll = () => {
    const row = ref.current;
    const first = row?.firstElementChild as HTMLElement | null;
    const second = first?.nextElementSibling as HTMLElement | null;
    if (!row || !first || !second) return;
    setAt(Math.min(children.length - 1, Math.max(0, Math.round(row.scrollLeft / (second.offsetLeft - first.offsetLeft)))));
  };
  return (
    <>
      <div ref={ref} className={`${styles.options} ${styles.cards}`} onScroll={onScroll}>{children}</div>
      <div className={styles.dots} aria-hidden="true">{children.map((_, index) => <span key={index} data-on={index === at ? "" : undefined} />)}</div>
    </>
  );
}

/** A numbered note, led by what became of the part when that is known. */
function NoteItem({ note, index }: { note: Note; index: number }) {
  return <li><b>{index + 1}</b><p>{note.fate ? <strong data-fate={note.fate}>{note.fate}</strong> : null}{note.text}</p></li>;
}

const msel = (name: string) => `.${mobileStyles[name]}`;

// The phone planner as a design process: each step keeps what worked in the one before and
// changes what did not. Notes call out the considerations on the screen itself.
const PHONE: { title: string; text: string; screen: ReactNode; action?: ReactNode; notes: Note[] }[] = [
  {
    title: "Start from the desktop chart",
    text: "Every desktop part fitted, but nothing started from what a phone has to answer.",
    screen: <RowsPlanner from="2026-11-23" to="2026-12-21" span="4 weeks" />,
    notes: [
      { target: `${msel("rows")} > li`, fate: "Kept", text: "A rail for each show." },
      { target: msel("stepBar"), fate: "Dropped", text: "Buttons to step through time. Swiping does this." },
    ],
  },
  {
    title: "Ask what the phone has to answer",
    text: "Nothing here was kept. Words answer one question at a time; seeing seasons side by side is the planner.",
    screen: <AnswersPlanner part="now" />,
    action: <ChartButton />,
    notes: [
      { target: msel("summary"), fate: "Dropped", text: "A line saying what is running and what starts next." },
      { target: msel("count"), fate: "Dropped", text: "A count of episodes released. The rail shows it." },
      { target: msel("chartButton"), fate: "Dropped", text: "The chart behind a button." },
    ],
  },
  {
    title: "Bring the table back",
    text: "The table returned in portrait, still carrying desktop parts.",
    screen: <TablePlanner from="2026-11-23" to="2027-02-22" span="3 months" />,
    notes: [
      { target: msel("tableBusy"), fate: "Dropped", text: "Episodes per week, again." },
      { target: msel("tableWords"), fate: "Dropped", text: "Words such as weeks left. The rail shows it." },
    ],
  },
  {
    title: "Reduce to covers and marks",
    text: "With no words on the rows, the covers could grow until they were easy to recognise.",
    screen: <CoverTable from="2026-11-23" to="2027-02-22" span="3 months" />,
    notes: [
      { target: `${msel("coverRows")} > li > img`, nth: 0, through: 4, fate: "Kept", text: "The cover names the show, so the title goes." },
      { target: msel("rail"), fate: "Kept", text: "One rail per season and nothing else." },
    ],
  },
  {
    title: "Stack the covers",
    text: "Where the exploration landed. Part 6 shows it finished.",
    // Board card 5N as reviewed, not the finished screen: that one is part 3.
    screen: <CoverTable from="2026-11-23" to="2027-02-22" span="3 months" stacked />,
    notes: [
      { target: msel("overlapMark"), fate: "Kept", text: "Covers lean back and overlap, so rows get shorter. A tap opens a row with its title." },
      { target: `${msel("coverRows")} > li`, nth: 3, fate: "Kept", text: "No ruled lines. Every other month is a grey strip." },
    ],
  },
];

const SPANS: Record<string, [string, string]> = {
  "6 weeks": ["2026-11-22", "2027-01-03"],
  "3 months": ["2026-11-16", "2027-02-15"],
  "6 months": ["2026-11-05", "2027-05-06"],
};

/** The finished phone planner, working: tap a row to open it, tap a span to change it. */
// The finished phone planner with its settled decisions called out. One row is open, so the
// tap behaviour can be shown on a still screen.
const FINAL_NOTES: Note[] = [
  { target: `${msel("coverAxis")} > span`, nth: 0, text: "Every other month is a grey strip, fading out above the controls." },
  { target: msel("overlapMark"), text: "Covers lean back and overlap, so rows stay short." },
  { target: `${msel("coverRows")} > li[data-expanded]`, text: "A tapped row opens flat with its title." },
  { target: msel("goo"), nth: 4, text: "Rail and dots are one grey shape. White is an episode out today." },
  { target: msel("spanBar"), text: "Three spans replace the zoom slider." },
];

function LivePhone() {
  const [span, setSpan] = useState("3 months");
  const [open, setOpen] = useState<string | undefined>();
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const item = target.closest("li");
    if (item?.parentElement) {
      const id = ROWS[[...item.parentElement.children].indexOf(item)]?.show.id;
      setOpen(id === open ? undefined : id);
      return;
    }
    const label = target.closest("span")?.textContent ?? "";
    if (SPANS[label]) setSpan(label);
    else setOpen(undefined);
  };
  const [from, to] = SPANS[span];
  return (
    <div className={styles.live} onClick={onClick}>
      <PhoneScreen><CoverTable from={from} to={to} span={span} stacked pass bottom="fade" top="round" spread pass2 higher unified expanded={open} /></PhoneScreen>
    </div>
  );
}

const SPAN_LABELS = ["1 month", "3 months", "6 months", "1 year"];

// Six of the variations drawn during the investigation: three for zoom, three for moving.
// Part 2: one question per step. Each shows the options that were drawn, with a verdict on
// each, and then the finished planner with only the decided parts called out.
type Option = { label: string; verdict: string; why: string; /** The part of the sketch this option is about. */ focus: string; /** Sketch pixels across the crop; fewer is closer. */ span?: number; sketch: ReactNode };
const DESKTOP: { title: string; text: string; options: Option[]; notes: Note[] }[] = [
  {
    title: "How should the view zoom?",
    text: "Three ways, drawn on the real schedules of five saved seasons.",
    options: [
      { label: "Fixed spans", verdict: "Kept as a shortcut", why: "One button beside the slider.", focus: sel("segmented"), span: 400, sketch: <TimelineSketch from="2026-10-26" to="2027-04-26" axis="months" controls={<Segmented items={SPAN_LABELS} active={2} />} /> },
      { label: "A slider", verdict: "Chosen", why: "A continuous zoom from a day to a year.", focus: sel("slider"), sketch: <TimelineSketch from="2026-11-16" to="2026-12-28" axis="weeks" controls={<ZoomSlider value={42} stops={["Day", "Week", "Month", "Season", "Year"]} />} /> },
      { label: "A window on the year", verdict: "Kept as an indicator", why: "Shows where the view sits in the year.", focus: sel("window"), sketch: <TimelineSketch from="2026-11-09" to="2027-01-11" axis="weeks" above={<OverviewStrip from="2026-09-01" to="2027-09-01" windowFrom="2026-11-09" windowTo="2027-01-11" />} /> },
    ],
    notes: [
      { target: sel("slider"), text: "The slider is the zoom control." },
      { target: sel("spanButton"), text: "Set spans, behind one button." },
      { target: sel("miniYear"), text: "The year view, with a box on the part in view." },
    ],
  },
  {
    title: "How should the view move through time?",
    text: "Each option was rated against mouse, trackpad, touch and keyboard.",
    options: [
      { label: "Drag the timeline", verdict: "Kept as a gesture", why: "Not evident enough on its own.", focus: `${sel("pointer")}, ${sel("todayChip")}`, span: 640, sketch: <TimelineSketch from="2027-01-25" to="2027-04-26" axis="weeks" controls={<Segmented items={SPAN_LABELS} active={1} />} overlay={<><TodayChip /><Pointer left="58%" top={170} kind="grab" label="Drag to move" /></>} /> },
      { label: "Arrows on the edges", verdict: "Chosen, then redrawn", why: "Round buttons did not read as part of the table, so they became columns.", focus: `${sel("edgeArrow")}[data-side="right"]`, span: 420, sketch: <TimelineSketch from="2026-11-09" to="2027-02-08" axis="weeks" controls={<Segmented items={SPAN_LABELS} active={1} />} overlay={<EdgeArrows hint="Next 3 months" />} /> },
      { label: "A strip of months", verdict: "Set aside", why: "The year view already does this.", focus: sel("monthStrip"), span: 400, sketch: <TimelineSketch from="2026-11-30" to="2027-03-01" axis="weeks" controls={<MonthStrip months={["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May"]} from={2} to={4} />} /> },
    ],
    notes: [
      { target: `${sel("edgeArrow")}[data-side="left"]`, text: "Moving earlier. A column as tall as the table." },
      { target: `${sel("edgeArrow")}[data-side="right"]`, text: "Moving later. No Today button: today is marked on the timeline." },
    ],
  },
];

// The marks on the finished desktop planner. They were settled during the phone work and
// carried back, and are shown here so that everything about the desktop comes before the phone.
const MARKS: Note[] = [
  { target: sel("todayMark"), text: "White is an episode out today. Settled later, on the phone." },
  { target: sel("goo"), nth: 1, text: "Rail and dots are one grey shape. Filled is out, hollow is to come." },
];
// The finished planner is shown as a capture of itself, 960 wide, so it is the same picture in
// every browser at every size. Each note's outline is given in percent of that capture.
const DECIDED_BOXES: [number, number, number, number][] = [
  [46.78, -0.94, 42.91, 11.75],
  [89.49, -0.94, 11.14, 11.75],
  [27.18, 88.98, 69.6, 9.39],
  [23.43, 11.96, 5, 73.31],
  [95.53, 11.96, 5, 73.31],
  [44.28, 25.59, 2.81, 6.35],
  [27.14, 33.58, 69.68, 14.82],
];
// On phones, where the planner is small and the circles are large beside it, each number sits
// where it reads as belonging to one outline only: on a free stretch of the edge, away from
// the neighbouring outlines and off the part it points at.
const DECIDED_AT: Pick<Note, "at" | "nudge">[] = [
  // Above the slider and above the span button, clear of the controls inside them.
  { at: [0.5, 0], nudge: [0, -0.8] },
  { at: [0.5, 0], nudge: [0, -0.8] },
  // On the left end of the year view.
  { at: [0, 0.5] },
  // On top of the earlier column, under the later column: neither sits on its arrow.
  { at: [0.5, 0] },
  { at: [0.5, 1] },
  // Up and to the left of today's dot, off the rail, so it is not read as one of its marks.
  { at: [0, 0], nudge: [-1.3, -0.7] },
  // On the row's top edge, in a gap between the dots of the rails above and below.
  { at: [0.7, 0] },
];
const DECIDED: Note[] = [...DESKTOP.flatMap((item) => item.notes), ...MARKS].map((note, index) => ({ text: note.text, box: DECIDED_BOXES[index], ...DECIDED_AT[index] }));
// eslint-disable-next-line @next/next/no-img-element -- a capture shown at its drawn size
const FINISHED = <img className={styles.shot} src="/watchlist/planner-finished.png" alt="The finished desktop planner: five saved seasons as rails across six weeks, with a zoom slider, a span button and a year view" width={960} height={426} />;

// The lead-in: what was reviewed, the whole app that was planned, and why marking shows as watched was dropped.
const PLANNED = [
  { title: "Seven services reviewed", text: "Release views work like broadcast guides, and several ask you to mark what you have watched.", src: "/watchlist/benchmark-landscape-black.jpg", full: "/watchlist/benchmark-landscape.jpg", alt: "Benchmark board of desktop and mobile screenshots from seven services, with numbered notes by theme", width: 4239, height: 1888 },
  { title: "What an app needs, sorted", text: "Requirements written on notes and grouped.", src: "/watchlist/structure-ideation.png", full: "/watchlist/structure-ideation.png", alt: "Notes sorted into four groups: show, season and episode, collection and account", width: 2012, height: 2408 },
  { title: "A whole app planned", text: "A full app, for saving shows and marking what was watched.", src: "/watchlist/watchlist-app-ia-black.png", full: "/watchlist/watchlist-app-ia.png", alt: "Information architecture with Discover, My shows and Account", width: 1024, height: 954 },
];
const TRACKING: Note[] = [
  { box: [30, 26.5, 68, 8.5], fate: "Dropped", text: "Episode and season progress." },
  { box: [20, 52, 44, 8.2], fate: "Kept", text: "Saving a show to a list." },
  { box: [20, 64.6, 40, 34], fate: "Dropped", text: "Watching, caught up and finished." },
];

/** The Watchlist introduction's visual: the review, the full plan, and the decision that led to the planner. */
export function WatchlistLeadIn() {
  return (
    <figure className="design-portfolio-visual design-portfolio-visual--watchlist">
      <div className={`${styles.panel} ${styles.wide} ${styles.alone}`}>
        <ol className={styles.planned}>
          {PLANNED.map((item, index) => (
            <li key={item.title}>
              <a href={item.full} target="_blank" rel="noopener" aria-label={`Open full size: ${item.title}`}>
                <img src={item.src} alt={item.alt} width={item.width} height={item.height} loading="lazy" />
              </a>
              <span>{index + 1} of 3</span>
              <h4>{item.title}</h4>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
        <div className={styles.pivot}>
          <div className={styles.lead}>
            <h3>Saving a show stayed, marking it watched went</h3>
            <p>
              Saving a show to a list is done once. Marking episodes as watched needs every
              service connected, or an entry after every episode. That is admin, not enjoyment.
            </p>
            <p>
              What no service shows is what people look forward to: what is coming out, and how
              the next few weeks look. That became the planner. The whole app was designed and
              built, and the planner is the focus here.
            </p>
            <ol className={`${styles.notes} ${styles.column}`}>
              {TRACKING.map((note, index) => <NoteItem key={note.text} note={note} index={index} />)}
            </ol>
          </div>
          <div className={styles.branch}>
            <Called width={358} notes={TRACKING}>
              <img src="/watchlist/watchlist-app-ia-tracking.png" alt="The My shows branch of the plan: episode and season progress, and the viewing states" width={358} height={628} loading="lazy" />
            </Called>
            <span>From the plan: My shows</span>
          </div>
        </div>
      </div>
    </figure>
  );
}

/** The sketch against the finished planner. Each side's label has a pill over the other side's
    picture, uncovered as the handle passes it, that slides back to show 90% of its side. */
function PlannerWipe() {
  const [at, setAt] = useState(50);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const slideTo = (target: number) => {
    cancelAnimationFrame(frame.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setAt(target);
    const from = at;
    const start = performance.now();
    const move = (now: number) => {
      const t = Math.min(Math.max((now - start) / 700, 0), 1);
      const eased = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      setAt(Math.round((from + (target - from) * eased) * 10) / 10);
      if (t < 1) frame.current = requestAnimationFrame(move);
    };
    frame.current = requestAnimationFrame(move);
  };
  const drag = (value: number) => {
    cancelAnimationFrame(frame.current);
    setAt(value);
  };
  return (
    <div className={`${styles.panel} ${styles.bleed}`}>
      <Bleed width={960}>
        <div className={styles.compare}>
          <Wipe value={at} onValue={drag} before={<div className={styles.beforePad}>{EARLIER.sketch}</div>} after={<div className={styles.afterPad}>{FINISHED}</div>} height="calc(474px + (var(--wipe-foot, 66px) + var(--ux-portfolio-main-padding)) / var(--fit-zoom, 1))" labels={["", ""]} />
        </div>
      </Bleed>
      <span data-side="before" aria-hidden="true">Before</span>
      <span data-side="after" aria-hidden="true">After</span>
      {/* Each pill lies exactly over its label and is cut off at the handle, so the handle uncovers it as it passes. */}
      <div className={styles.reveal} style={{ clipPath: `inset(0 0 0 ${at}%)` }}>
        <button type="button" data-side="before" tabIndex={at < 50 ? 0 : -1} onClick={() => slideTo(90)}>Before</button>
      </div>
      <div className={styles.reveal} style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>
        <button type="button" data-side="after" tabIndex={at > 50 ? 0 : -1} onClick={() => slideTo(10)}>After</button>
      </div>
    </div>
  );
}

export function WatchlistPlannerVisual() {
  const [early, setEarly] = useState(0);
  const [step, setStep] = useState(0);
  const [attemptStep, setAttemptStep] = useState(0);
  const phone = PHONE[attemptStep];
  const [view, setView] = useState<"try" | "notes">("try");
  return (
    <figure className="design-portfolio-visual design-portfolio-visual--watchlist">
      <PlannerWipe />
      {/* One dark band: three stages (sketch, desktop, phone), each an opening title and its parts. Everything shown is a starting
          point, an option with its verdict, a decision with its reason, or a result. */}
      <div className={`${styles.panel} ${styles.wide} ${styles.intro}`}>
        <h3>From a pencil sketch to a working planner</h3>
        <p>Above, the first sketch against the finished design.</p>
      </div>
      <div id="watchlist-planner-sketch" className={`${styles.panel} ${styles.wide}`}>
        <header className={`${styles.part} ${styles.snug}`}><h3>From a sketch to a first build</h3></header>
        {/* Every step's images share one cell, so the panel is as tall as the tallest and never moves. */}
        <div className={styles.stack}>
          {EARLY.map((item, at) => (
            <div key={item.title} className={styles.early} data-count={item.images.length} data-card={item.card ? "" : undefined} data-off={at === early ? undefined : ""} aria-hidden={at !== early}>
              {/* eslint-disable-next-line @next/next/no-img-element -- raw sketches and captures */}
              {item.images.map((image) => <span key={image.src} style={{ background: image.paper ?? "#ebeaeb" }}><img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" /></span>)}
            </div>
          ))}
        </div>
        {/* Under the image, on the page's two-column caption grid: the controls on the left, the
            step's heading and description on the right, with the count at the end of the heading's line. */}
        <div className={`${styles.below} ${styles.beside}`}>
          <StepNav step={early} count={EARLY.length} onStep={setEarly} />
          <div className={styles.told}>
            <div className={`${styles.stack} ${styles.lead}`}>
              {EARLY.map((item, at) => <div key={item.title} data-off={at === early ? undefined : ""} aria-hidden={at !== early}><h4>{item.title}</h4><p>{item.text}</p></div>)}
            </div>
            <p className={styles.count}>Step {early + 1} of {EARLY.length}</p>
          </div>
        </div>
      </div>
      <div id="watchlist-planner-desktop-stage" className={`${styles.panel} ${styles.wide} ${styles.intro}`}>
        <h3>From a first build to a desktop planner</h3>
        <p>The first build was reviewed, then given new ways to zoom and move.</p>
      </div>
      <div id="watchlist-planner-redesign" className={`${styles.panel} ${styles.wide}`}>
        {/* As part 4: title, the visual with its callouts, then the notes. */}
        <header className={`${styles.part} ${styles.snug}`}><h3>An initial redesign, and its review</h3></header>
        <Fit width={960} fill><Called width={960} notes={REVIEW}>{EARLIER.planner}</Called></Fit>
        <ol className={`${styles.notes} ${styles.under} ${styles.after}`}>
          {REVIEW.map((note, index) => <NoteItem key={note.text} note={note} index={index} />)}
        </ol>
      </div>
      <div id="watchlist-planner-desktop" className={`${styles.panel} ${styles.wide}`}>
        {/* The structure of part 1: title, the visual, a rule, then the arrows, the question and the count. */}
        <header className={`${styles.part} ${styles.snug}`}><h3>Design decisions on the desktop</h3></header>
        {/* Phones: both questions one after the other, each with its options as cards to swipe through. */}
        <div className={styles.swipe}>
          {DESKTOP.map((item, at) => (
            <div key={item.title}>
              <div className={styles.lead}>
                <span className={styles.eyebrow}>Question {at + 1} of {DESKTOP.length}</span>
                <h4>{item.title}</h4>
                <p>{item.text}</p>
              </div>
              <Carousel>
                {item.options.map((option) => (
                  <div key={option.label}>
                    <div className={`${styles.panel} ${styles.thumb}`}><Crop focus={option.focus} span={option.span ?? 460}>{option.sketch}</Crop></div>
                    <h5>{option.label}</h5>
                    <p><strong>{option.verdict}</strong>{option.why}</p>
                  </div>
                ))}
              </Carousel>
            </div>
          ))}
        </div>
        <div className={`${styles.stack} ${styles.stepped}`}>
          {DESKTOP.map((item, at) => (
            <div key={item.title} className={styles.options} data-off={at === step ? undefined : ""} aria-hidden={at !== step}>
              {item.options.map((option) => (
                <div key={option.label}>
                  <div className={`${styles.panel} ${styles.thumb}`}><Crop focus={option.focus} span={option.span ?? 460}>{option.sketch}</Crop></div>
                  <h5>{option.label}</h5>
                  <p><strong>{option.verdict}</strong>{option.why}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className={`${styles.below} ${styles.beside} ${styles.stepped}`}>
          <StepNav step={step} count={DESKTOP.length} onStep={setStep} />
          <div className={styles.told}>
            <div className={`${styles.stack} ${styles.lead}`}>
              {DESKTOP.map((item, at) => <div key={item.title} data-off={at === step ? undefined : ""} aria-hidden={at !== step}><h4>{item.title}</h4><p>{item.text}</p></div>)}
            </div>
            <p className={styles.count}>Question {step + 1} of {DESKTOP.length}</p>
          </div>
        </div>
      </div>
      <div id="watchlist-planner-desktop-finished" className={`${styles.panel} ${styles.wide}`}>
        <header className={`${styles.part} ${styles.snug}`}><h3>The finished desktop planner</h3></header>
        {/* The result does not change with the arrows: one planner, with every decided part called out. */}
        <Fit width={960} fill><div className={styles.stage}><Called width={960} notes={DECIDED}>{FINISHED}</Called></div></Fit>
        <ol className={`${styles.notes} ${styles.under}`}>
          {DECIDED.map((note, index) => <NoteItem key={note.text} note={note} index={index} />)}
        </ol>
      </div>
      <div id="watchlist-planner-phone-stage" className={`${styles.panel} ${styles.wide} ${styles.intro}`}>
        <h3>From a desktop planner to a phone</h3>
        <p>A phone shows far less at once, so the layout had to be worked out again.</p>
      </div>
      <div id="watchlist-planner-phone" className={`${styles.panel} ${styles.wide}`}>
        {/* A phone is narrow, so the step's text, the phone and its notes sit side by side.
            Each column's steps share one cell, so nothing moves between steps. */}
        <div className={styles.trio}>
          {/* The part title and the step's text are one block; the part title is level with the title on the phone's screen. */}
          <div className={styles.aside}>
            <header className={styles.part}><h3>Design iterations for the phone</h3></header>
            <div className={`${styles.stack} ${styles.lead}`}>
              {PHONE.map((item, at) => <div key={item.title} data-off={at === attemptStep ? undefined : ""} aria-hidden={at !== attemptStep}><h4>{item.title}</h4><p>{item.text}</p></div>)}
            </div>
          </div>
          <div className={styles.phone}>
            <Called key={attemptStep} width={375} notes={phone.notes}><PhoneScreen action={phone.action}>{phone.screen}</PhoneScreen></Called>
          </div>
          {/* The controls sit directly above the notes they step through. */}
          <div className={styles.about}>
            <StepNav step={attemptStep} count={PHONE.length} onStep={setAttemptStep} label="Step" />
            <div className={styles.stack}>
              {PHONE.map((item, at) => (
                <ol key={item.title} className={`${styles.notes} ${styles.column}`} data-off={at === attemptStep ? undefined : ""} aria-hidden={at !== attemptStep}>
                  {item.notes.map((note, index) => <NoteItem key={note.text} note={note} index={index} />)}
                </ol>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div id="watchlist-planner-phone-finished" className={`${styles.panel} ${styles.wide}`}>
        <div className={styles.trio}>
          <div className={`${styles.lead} ${styles.aside}`}>
            <header className={styles.part}><h3>The finished phone planner</h3></header>
            <p>
              Five seasons fit in the height of two desktop rows. The marks are the one part the
              phone and the desktop share exactly.
            </p>
          </div>
          <div className={styles.phone}>
            {view === "try" ? <LivePhone /> : (
              <Called key="notes" width={375} notes={FINAL_NOTES}>
                <PhoneScreen><CoverTable from="2026-11-16" to="2027-02-15" span="3 months" stacked pass bottom="fade" top="round" spread pass2 higher unified expanded="abbott-elementary" /></PhoneScreen>
              </Called>
            )}
          </div>
          {/* Two views of the same screen: one to use, one with its decisions called out. */}
          <div className={styles.about}>
            <div className={styles.views}>
              <button type="button" aria-pressed={view === "try"} onClick={() => setView("try")}>Try it</button>
              <button type="button" aria-pressed={view === "notes"} onClick={() => setView("notes")}>Annotated</button>
            </div>
            <div className={styles.stack}>
              <ul className={`${styles.notes} ${styles.column}`} data-off={view === "try" ? undefined : ""} aria-hidden={view !== "try"}>
                <li><p>Tap a cover to open its row.</p></li>
                <li><p>Change the span at the bottom.</p></li>
                <li><p>White is out today, grey is out, a ring is to come.</p></li>
              </ul>
              <ol className={`${styles.notes} ${styles.column}`} data-off={view === "notes" ? undefined : ""} aria-hidden={view !== "notes"}>
                {FINAL_NOTES.map((note, index) => <NoteItem key={note.text} note={note} index={index} />)}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}

// The built app. Only screens that show no watched marks, each named for what it shows.
// Captured at real device sizes, a 16-inch Mac (1728 x 1117) and an iPhone (402 x 874), at 2x.
const APP = [
  { title: "Browse", text: "Search or pick a genre, then save a show to follow its seasons.", images: [
    { src: "/watchlist/app/discover-mac.jpg", alt: "Browsing shows on desktop: a grid of posters, each with a Save button", width: 3456, height: 2234 },
    { src: "/watchlist/app/discover-iphone.jpg", alt: "Browsing shows on a phone", width: 804, height: 1748 },
  ] },
];

const CALENDAR = [
  { title: "Upcoming", text: "What is out next, with confirmed dates kept apart from uncertain ones.", src: "/watchlist/app/upcoming-mac.jpg", alt: "The release calendar's Upcoming view, listing releases by date" },
  { title: "Week", text: "Every release across seven days, to see how a week looks.", src: "/watchlist/app/week-mac.jpg", alt: "The release calendar's Week view, with each day's episodes" },
];

// The saving process, one show followed through. Each capture is a close-up of the part that matters.
const SAVING = [
  { src: "/watchlist/app/save-1-find.jpg", alt: "Abbott Elementary in the Browse grid, with a Save button under its poster", title: "Tap Save", text: "The button sits under every poster, so there is no page to open first." },
  { src: "/watchlist/app/save-2-saved.jpg", alt: "The panel confirming Abbott Elementary is saved, with three lists to choose from", title: "Pick a list, or close", text: "The show is already saved. Lists are optional." },
  { src: "/watchlist/app/save-3-planner.jpg", alt: "The finished planner with Abbott Elementary as one of its rows", title: "See it in the planner", text: "The season has its own row, and there is nothing more to keep up to date." },
];

/** The chapter's close: the app the planner belongs to, on the same dark panel as the rest of Watchlist. */
export function WatchlistApp() {
  return (
    <figure className="design-portfolio-visual design-portfolio-visual--watchlist">
      <div className={`${styles.panel} ${styles.wide} ${styles.whole}`}>
        <ul className={`${styles.planned} ${styles.app}`}>
          {APP.map((item) => (
            <li key={item.title}>
              <div className={styles.screens}>
                {item.images.map((image) => <img key={image.src} src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" />)}
              </div>
              <h4>{item.title}</h4>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
        <header className={`${styles.part} ${styles.snug}`}><h3>Save first, sort later</h3></header>
        <ol className={`${styles.planned} ${styles.steps}`}>
          {SAVING.map((item, index) => (
            <li key={item.title}>
              <img src={item.src} alt={item.alt} width={1120} height={700} loading="lazy" />
              <span>{index + 1} of 3</span>
              <h4>{item.title}</h4>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
        <header className={`${styles.part} ${styles.snug}`}><h3>Two more ways to look ahead</h3></header>
        <ul className={`${styles.planned} ${styles.app} ${styles.calendar}`}>
          {CALENDAR.map((item) => (
            <li key={item.title}>
              <div className={styles.screens}><img src={item.src} alt={item.alt} width={3456} height={2234} loading="lazy" /></div>
              <h4>{item.title}</h4>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
