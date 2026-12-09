"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { PointerEvent, ReactNode } from "react";
import { EdgeArrows, IconButton, MiniYear, Segmented, SpanButton, TimelineSketch, ZoomSlider } from "./watchlist-planner-sketches";
import styles from "./watchlist-planner-present.module.css";

/**
 * Ways to present the desktop planner's decisions on the portfolio. Each one works: the
 * planner is drawn from the same sketch components as the board, switched by state.
 */

type Key = "zoom" | "year" | "move" | "marks";
export type State = Record<Key, boolean>;

export const DECISIONS: { key: Key; title: string; before: string; after: string; why: string }[] = [
  { key: "zoom", title: "Zoom", before: "Fixed spans", after: "Slider", why: "Fixed spans made the scale jump. A slider keeps your place, and the spans stay one click away." },
  { key: "year", title: "Year view", before: "None", after: "Under the timeline", why: "A strip as wide as the timeline shows where the view sits in the year." },
  { key: "move", title: "Moving", before: "Toolbar arrows", after: "Side columns", why: "A column on each side reads as part of the table. There is no need to be on a date." },
  { key: "marks", title: "Marks", before: "White is released", after: "White is today", why: "White is kept for an episode out today. Everything else is one grey shape." },
];

const NONE: State = { zoom: false, year: false, move: false, marks: false };
export const ALL: State = { zoom: true, year: true, move: true, marks: true };
const FROM = "2026-11-16";
const TO = "2026-12-28";

export function Stage({ on }: { on: State }) {
  return (
    <TimelineSketch
      from={FROM}
      to={TO}
      axis="weeks"
      gutters={on.move}
      marks={on.marks ? "unified" : undefined}
      controls={
        <>
          {on.zoom ? <><ZoomSlider value={42} stops={["Day", "Week", "Month", "Season", "Year"]} /><SpanButton>6 weeks</SpanButton></> : <Segmented items={["6 weeks", "3 months", "6 months", "1 year"]} active={0} />}
          {on.move ? null : <><IconButton><ChevronLeft size={16} /></IconButton><IconButton label="Today" /><IconButton><ChevronRight size={16} /></IconButton></>}
        </>
      }
      overlay={on.move ? <EdgeArrows gutter /> : undefined}
      below={on.year ? <MiniYear from="2026-09-01" to="2027-09-01" windowFrom={FROM} windowTo={TO} ticks={false} under /> : undefined}
    />
  );
}

// The board pans on pointer down, so anything clickable keeps the event to itself.
const keep = (event: PointerEvent) => event.stopPropagation();

function Shell({ children }: { children: ReactNode }) {
  return <div className={styles.shell} onPointerDown={keep}>{children}</div>;
}

/** One planner, one switch per decision. Any order, any combination. */
export function PresentSwitches() {
  const [on, setOn] = useState<State>({ ...NONE, zoom: true });
  const [last, setLast] = useState<Key>("zoom");
  const decision = DECISIONS.find((item) => item.key === last)!;
  return (
    <Shell>
      <div className={styles.split}>
        <div className={styles.small}><Stage on={on} /></div>
        <ul className={styles.switches}>
          {DECISIONS.map((item) => (
            <li key={item.key} data-active={item.key === last ? "" : undefined}>
              <strong>{item.title}</strong>
              <div className={styles.toggle} role="group" aria-label={item.title}>
                <button type="button" aria-pressed={!on[item.key]} onClick={() => { setOn({ ...on, [item.key]: false }); setLast(item.key); }}>{item.before}</button>
                <button type="button" aria-pressed={on[item.key]} onClick={() => { setOn({ ...on, [item.key]: true }); setLast(item.key); }}>{item.after}</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className={styles.caption}><strong>{decision.title}</strong>{decision.why}</p>
    </Shell>
  );
}

/** A fixed order: each step adds one decision to the planner before it. */
export function PresentSteps() {
  const [step, setStep] = useState(1);
  const on = Object.fromEntries(DECISIONS.map((item, index) => [item.key, index < step])) as State;
  const decision = step ? DECISIONS[step - 1] : null;
  return (
    <Shell>
      <Stage on={on} />
      <div className={styles.stepBar}>
        <p className={styles.caption}>
          <strong>{decision ? decision.title : "Where it started"}</strong>
          {decision ? decision.why : "Fixed spans, arrows in the toolbar, and a white dot for every released episode."}
        </p>
        <div className={styles.stepNav}>
          <span>{step + 1} of {DECISIONS.length + 1}</span>
          <button type="button" aria-label="Back" disabled={step === 0} onClick={() => setStep(step - 1)}><ChevronLeft size={18} /></button>
          <button type="button" aria-label="Next" disabled={step === DECISIONS.length} onClick={() => setStep(step + 1)}><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className={styles.dots}>
        {[null, ...DECISIONS].map((item, index) => <button key={index} type="button" aria-label={item ? item.title : "Start"} aria-current={index === step} onClick={() => setStep(index)} />)}
      </div>
    </Shell>
  );
}

export function Wipe({ before, after, height = 440, labels = ["Before", "After"], value, onValue }: { before: ReactNode; after: ReactNode; height?: number | string; labels?: [string, string]; /** Where the handle is, 0 to 100, when the caller controls it. */ value?: number; onValue?: (value: number) => void }) {
  const [own, setOwn] = useState(50);
  const at = value ?? own;
  const setAt = onValue ?? setOwn;
  return (
    <>
      <div className={styles.wipe} style={{ height }}>
        <div className={styles.wipeLayer}>{after}</div>
        <div className={styles.wipeLayer} data-before="" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>{before}</div>
        <i className={styles.wipeLine} style={{ left: `${at}%` }}><b><ChevronLeft size={14} /><ChevronRight size={14} /></b></i>
        <input type="range" min={0} max={100} value={at} aria-label="Before and after" onChange={(event) => setAt(Number(event.target.value))} />
      </div>
      <div className={styles.wipeLabels}><span>{labels[0]}</span><span>{labels[1]}</span></div>
    </>
  );
}

/* eslint-disable @next/next/no-img-element -- raw captures inside a working model */
export const EARLIER = {
  planner: <img src="/watchlist/planner-study/anatomy.png" alt="" width={960} />,
  concept: <img src="/watchlist/planner-first-version.jpg" alt="" width={960} />,
  // The same concept shown whole, set on its own paper colour instead of cropped.
  framed: <div className={styles.framed} style={{ background: "#eeebe4", padding: "6% 5%" }}><img src="/watchlist/planner-first-version.jpg" alt="" /></div>,
  // The pencil sketch the planner grew from. Its paper runs to the edges.
  sketch: <div className={styles.framed} style={{ background: "#ebeaeb" }}><img src="/watchlist/calendar-series-release-sketch-v1.png" alt="" /></div>,
};
/* eslint-enable @next/next/no-img-element */

/** Before and after under one handle. Drag it to wipe between the two planners. */
export function PresentWipe({ from }: { from?: keyof typeof EARLIER }) {
  return (
    <Shell>
      <Wipe before={from ? EARLIER[from] : <Stage on={NONE} />} after={<Stage on={ALL} />} height={from === "planner" ? 470 : 440} />
    </Shell>
  );
}

/** Both together: the whole change first, then each decision with its own before and after. */
export function PresentCombined() {
  const [step, setStep] = useState(0);
  const upTo = (count: number) => Object.fromEntries(DECISIONS.map((item, index) => [item.key, index < count])) as State;
  const decision = step ? DECISIONS[step - 1] : null;
  return (
    <Shell>
      {decision
        ? <Wipe key={step} before={<Stage on={upTo(step - 1)} />} after={<Stage on={upTo(step)} />} labels={[decision.before, decision.after]} />
        : <Wipe key={0} before={EARLIER.planner} after={<Stage on={ALL} />} height={470} labels={["Where it started", "Where it ended"]} />}
      <div className={styles.stepBar}>
        <p className={styles.caption}>
          <strong>{decision ? decision.title : "The whole change"}</strong>
          {decision ? decision.why : "Drag to compare the planner before the deep dive with the finished one. Then step through the four decisions that got it there."}
        </p>
        <div className={styles.stepNav}>
          <span>{step + 1} of {DECISIONS.length + 1}</span>
          <button type="button" aria-label="Back" disabled={step === 0} onClick={() => setStep(step - 1)}><ChevronLeft size={18} /></button>
          <button type="button" aria-label="Next" disabled={step === DECISIONS.length} onClick={() => setStep(step + 1)}><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className={styles.dots}>
        {[null, ...DECISIONS].map((item, index) => <button key={index} type="button" aria-label={item ? item.title : "Start"} aria-current={index === step} onClick={() => setStep(index)} />)}
      </div>
    </Shell>
  );
}
