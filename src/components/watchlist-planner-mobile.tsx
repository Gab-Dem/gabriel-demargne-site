/* eslint-disable @next/next/no-img-element -- local poster art */
import type { ReactNode } from "react";
import { CalendarDays, ChartGantt, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Home, Search, Tv, X } from "lucide-react";
import { TODAY, parseDate } from "@/lib/watchlist-catalogue";
import { ROWS, addDays, dayMonth } from "./watchlist-planner-sketches";
import styles from "./watchlist-planner-mobile.module.css";

/**
 * Phone sketches of the season planner for the deep-dive board, drawn with the mobile-ui-style
 * skill: 375pt wide, 17pt body text, 44pt targets, a 24pt side margin and one scroll direction
 * per section. Like the desktop sketches they use the real catalogue, and nothing is wired up.
 */

const DAY = 86_400_000;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const diffDays = (from: string, to: string) => (parseDate(to).getTime() - parseDate(from).getTime()) / DAY;
const clamp = (value: number) => Math.min(100, Math.max(0, value));
const weekStarts = (from: string, to: string) => {
  const starts: string[] = [];
  for (let cursor = from; cursor < to; cursor = addDays(cursor, 7)) starts.push(cursor);
  return starts;
};

/** The phone itself: status bar, the Calendar section's title and modes, and the floating bar. */
export function PhoneScreen({ children, label, dimmed, sheet, action }: { children: ReactNode; label?: string; /** A sheet is open: the screen behind dims and steps back. */ dimmed?: boolean; sheet?: ReactNode; /** Page-specific action in the top bar. */ action?: ReactNode }) {
  return (
    <figure className={styles.figure}>
      <div className={styles.phone}>
        <div className={styles.screen} data-dimmed={dimmed ? "" : undefined}>
          <div className={styles.status}><span>9:41</span><i /></div>
          <header className={styles.top}>
            <div className={styles.titleRow}><h4>Calendar</h4>{action}</div>
            <div className={styles.modes}><span>Upcoming</span><span>Week</span><span data-active="">Planner</span></div>
          </header>
          <div className={styles.content}>{children}</div>
          <nav className={styles.tabBar}>
            <span><Home /></span>
            <span><Search /></span>
            <span><Tv /></span>
            <span data-active=""><CalendarDays /></span>
          </nav>
        </div>
        {sheet}
      </div>
      {label ? <figcaption>{label}</figcaption> : null}
    </figure>
  );
}

export function Phones({ children, frames }: { children: ReactNode; /** Three smaller phones side by side, read as frames of one movement. */ frames?: boolean }) {
  return <div className={styles.phones} data-frames={frames ? "" : undefined}>{children}</div>;
}

export function SpanPill({ children }: { children: ReactNode }) {
  return <span className={styles.spanPill}>{children}<ChevronDown /></span>;
}

export function TodayPill({ direction = "up" }: { direction?: "up" | "left" }) {
  return <span className={styles.todayPill}>{direction === "up" ? <ChevronUp /> : <ChevronLeft />}Today</span>;
}

/** Set spans as a bottom sheet: handle, close / title row, 44pt choices. */
export function SpanSheet({ items, active, footer = true }: { items: string[]; active: string; /** The "Fit all seasons" button. */ footer?: boolean }) {
  return (
    <div className={styles.sheet}>
      <i className={styles.handle} />
      <header><span>Close</span><strong>Show</strong><span /></header>
      <ul>{items.map((item) => <li key={item} data-active={item === active ? "" : undefined}>{item}{item === active ? <Check /> : null}</li>)}</ul>
      {footer ? <footer>Fit all seasons</footer> : null}
    </div>
  );
}

/* ── 5A: the desktop model kept. Shows stack, time runs sideways and moves in steps. ── */
export function RowsPlanner({ from, to, span }: { from: string; to: string; span: string }) {
  const days = diffDays(from, to);
  const position = (iso: string) => (diffDays(from, iso) / days) * 100;
  const today = position(TODAY);
  return (
    <div className={styles.rowsPlanner}>
      <div className={styles.rangeRow}>
        <strong>{dayMonth(from)} – {dayMonth(addDays(to, -1))}</strong>
        <SpanPill>{span}</SpanPill>
      </div>
      <div className={styles.weekAxis}>
        {weekStarts(from, to).map((week) => <span key={week} style={{ left: `${position(week)}%` }}>{dayMonth(week).split(" ")[0]}{parseDate(week).getUTCDate() <= 7 || week === from ? ` ${dayMonth(week).split(" ")[1]}` : ""}</span>)}
      </div>
      <ul className={styles.rows}>
        {ROWS.map((row) => {
          const left = clamp(position(row.first));
          const right = clamp(position(row.last));
          return (
            <li key={row.show.id}>
              <img src={row.show.poster} alt="" />
              <strong>{row.show.title} <em>S{row.season}</em></strong>
              <div className={styles.rail}>
                {right > left ? <span className={styles.line} style={{ left: `${left}%`, width: `${right - left}%` }} /> : null}
                {row.marks.filter((mark) => position(mark.date) >= 0 && position(mark.date) <= 100).map((mark) => <span key={mark.date} className={styles.dot} data-out={mark.out ? "" : undefined} data-double={mark.count > 1 ? "" : undefined} style={{ left: `${position(mark.date)}%` }} />)}
                {today >= 0 && today <= 100 ? <b className={styles.todayTick} style={{ left: `${today}%` }} /> : null}
              </div>
            </li>
          );
        })}
      </ul>
      <div className={styles.stepBar}>
        <span><ChevronLeft />Earlier</span>
        <span data-quiet={today >= 0 && today <= 100 ? "" : undefined}>Today</span>
        <span>Later<ChevronRight /></span>
      </div>
    </div>
  );
}

/* ── 5B: time runs down the screen. One lane per show, and scrolling is moving. ── */
export function LanesPlanner({ from, to, span, chip }: { from: string; to: string; span: string; /** Today has scrolled out of view. */ chip?: boolean }) {
  const days = diffDays(from, to);
  const position = (iso: string) => (diffDays(from, iso) / days) * 100;
  const today = position(TODAY);
  return (
    <div className={styles.lanesPlanner}>
      <div className={styles.rangeRow}>
        <strong>{dayMonth(from)} – {dayMonth(addDays(to, -1))}</strong>
        <SpanPill>{span}</SpanPill>
      </div>
      <div className={styles.laneHeads}>
        {ROWS.map((row) => <span key={row.show.id}><img src={row.show.poster} alt="" /></span>)}
      </div>
      <div className={styles.lanes}>
        {weekStarts(from, to).map((week) => <span key={week} className={styles.weekLine} style={{ top: `${position(week)}%` }}><em>{dayMonth(week)}</em></span>)}
        <div className={styles.laneGrid}>
          {ROWS.map((row) => {
            const top = clamp(position(row.first));
            const bottom = clamp(position(row.last));
            return (
              <div key={row.show.id} className={styles.lane}>
                {bottom > top ? <span className={styles.line} style={{ top: `${top}%`, height: `${bottom - top}%` }} /> : null}
                {row.marks.filter((mark) => position(mark.date) >= 0 && position(mark.date) <= 100).map((mark) => <span key={mark.date} className={styles.dot} data-out={mark.out ? "" : undefined} data-double={mark.count > 1 ? "" : undefined} style={{ top: `${position(mark.date)}%` }} />)}
              </div>
            );
          })}
        </div>
        {today >= 0 && today <= 100 ? <b className={styles.todayLine} style={{ top: `${today}%` }}><span>Today</span></b> : null}
        {chip ? <TodayPill /> : null}
      </div>
    </div>
  );
}

/* ── 5C: month by month. No zoom and no sideways time; each month lists what runs in it. ── */
export function MonthsPlanner({ months, chip }: { months: string[]; chip?: boolean }) {
  return (
    <div className={styles.monthsPlanner}>
      {chip ? <TodayPill /> : null}
      {months.map((month) => {
        const [year, index] = month.split("-").map(Number);
        const daysIn = new Date(Date.UTC(year, index, 0)).getUTCDate();
        const position = (iso: string) => ((Number(iso.slice(8)) - 0.5) / daysIn) * 100;
        const running = ROWS.map((row) => ({ row, episodes: row.show.allEpisodes.filter((episode) => episode.season === row.season && episode.airdate?.startsWith(month)) })).filter((item) => item.episodes.length);
        return (
          <section key={month} className={styles.month}>
            <header>
              <h5>{MONTHS[index - 1]} <em>{year}</em></h5>
              <span>{running.length ? `${running.length} ${running.length === 1 ? "season" : "seasons"}` : ""}</span>
            </header>
            {running.length ? (
              <ul>
                {running.map(({ row, episodes }) => {
                  const first = episodes[0];
                  const last = episodes.at(-1)!;
                  const starts = row.first.startsWith(month);
                  const ends = row.last.startsWith(month);
                  return (
                    <li key={row.show.id}>
                      <img src={row.show.poster} alt="" />
                      <strong>{row.show.title} <em>S{row.season}</em></strong>
                      <small>
                        {episodes.length === 1 ? `Episode ${first.number}` : `Episodes ${first.number} to ${last.number}`}
                        {starts ? `, starts ${dayMonth(row.first)}` : ends ? `, ends ${dayMonth(row.last)}` : ""}
                      </small>
                      <div className={styles.rail}>
                        <span className={styles.line} style={{ left: 0, width: "100%" }} data-faint="" />
                        {[...new Set(episodes.map((episode) => episode.airdate!))].map((date) => <span key={date} className={styles.dot} data-out={date <= TODAY ? "" : undefined} data-double={episodes.filter((episode) => episode.airdate === date).length > 1 ? "" : undefined} style={{ left: `${position(date)}%` }} />)}
                        {TODAY.startsWith(month) ? <b className={styles.todayTick} style={{ left: `${position(TODAY)}%` }} /> : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : <p>Nothing dated yet.</p>}
          </section>
        );
      })}
    </div>
  );
}

/* ── Second pass: the planner as answers to the user's questions ── */

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dayName = (iso: string) => `${WEEKDAYS[parseDate(iso).getUTCDay()]} ${dayMonth(iso)}`;
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
const weeksUntil = (iso: string) => Math.max(1, Math.round(diffDays(TODAY, iso) / 7));
const mondayOf = (iso: string) => addDays(iso, -((parseDate(iso).getUTCDay() + 6) % 7));

const SEASONS = ROWS.map((row) => {
  const episodes = row.show.allEpisodes.filter((episode) => episode.season === row.season && episode.airdate);
  const out = episodes.filter((episode) => episode.airdate! <= TODAY).length;
  return { ...row, episodes, out, next: episodes.find((episode) => episode.airdate! > TODAY) ?? null };
});
const RUNNING = SEASONS.filter((season) => season.first <= TODAY && season.last >= TODAY).sort((a, b) => a.last.localeCompare(b.last));
const STARTING = SEASONS.filter((season) => season.first > TODAY).sort((a, b) => a.first.localeCompare(b.first));
const BUSY = Array.from({ length: 8 }, (_, index) => {
  const start = addDays(mondayOf(TODAY), index * 7);
  const end = addDays(start, 7);
  const airing = SEASONS.map((season) => season.episodes.filter((episode) => episode.airdate! >= start && episode.airdate! < end).length);
  return { start, episodes: airing.reduce((sum, count) => sum + count, 0), shows: airing.filter(Boolean).length };
});
const BUSIEST = BUSY.reduce((best, week) => (week.episodes > best.episodes ? week : best), BUSY[0]);
const LAST_DATED = SEASONS.map((season) => season.last).sort().at(-1)!;

/** Top-bar button that opens the full chart: the visible twin of turning the phone sideways. */
export function ChartButton() {
  return <span className={styles.chartButton}><ChartGantt /></span>;
}

export function AnswersPlanner({ part }: { part: "now" | "ahead" }) {
  if (part === "ahead") {
    const peak = Math.max(...BUSY.map((week) => week.episodes), 1);
    return (
      <div className={styles.answers}>
        <section>
          <h5>Busy weeks</h5>
          <p className={styles.lead}>The week of {dayMonth(BUSIEST.start)} is the busiest: {plural(BUSIEST.episodes, "episode")} from {plural(BUSIEST.shows, "show")}.</p>
          <div className={styles.busy}>
            {BUSY.map((week) => (
              <span key={week.start} data-busiest={week === BUSIEST ? "" : undefined}>
                <b>{week.episodes || ""}</b>
                <i style={{ height: `${(week.episodes / peak) * 100}%` }} />
                <em>{dayMonth(week.start).split(" ")[0]}{parseDate(week.start).getUTCDate() <= 7 || week === BUSY[0] ? ` ${dayMonth(week.start).split(" ")[1]}` : ""}</em>
              </span>
            ))}
          </div>
        </section>
        <section>
          <h5>After that</h5>
          <p className={styles.lead}>Nothing is dated after {dayName(LAST_DATED)}.</p>
        </section>
        <span className={styles.wideButton}><ChartGantt />See all seasons on a timeline</span>
      </div>
    );
  }
  return (
    <div className={styles.answers}>
      <p className={styles.summary}>{plural(RUNNING.length, "season")} running, {STARTING.length} starting soon.</p>
      <section>
        <h5>Running now</h5>
        <ul>
          {RUNNING.map((season) => (
            <li key={season.show.id}>
              <img src={season.show.poster} alt="" />
              <strong>{season.show.title} <em>S{season.season}</em></strong>
              <small>Ends {dayName(season.last)}, {plural(weeksUntil(season.last), "week")} left</small>
              <div className={styles.progress}><i style={{ width: `${(season.out / season.episodes.length) * 100}%` }} /></div>
              <small className={styles.count}>{season.out} of {season.episodes.length} out</small>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h5>Starting soon</h5>
        <ul>
          {STARTING.map((season) => (
            <li key={season.show.id}>
              <img src={season.show.poster} alt="" />
              <strong>{season.show.title} <em>S{season.season}</em></strong>
              <small>Starts {dayName(season.first)}</small>
              <small>{plural(season.episodes.length, "episode")}, until {dayMonth(season.last)}</small>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** One season in a sheet. A single rail fits a phone, where five did not. */
export function SeasonSheet({ id }: { id: string }) {
  const season = SEASONS.find((item) => item.show.id === id)!;
  const days = diffDays(season.first, season.last) || 1;
  const position = (iso: string) => (diffDays(season.first, iso) / days) * 100;
  const dates = [...new Set(season.episodes.map((episode) => episode.airdate!))];
  const coming = season.episodes.filter((episode) => episode.airdate! > TODAY).slice(0, season.out ? 4 : 5);
  return (
    <div className={styles.sheet} data-tall="">
      <i className={styles.handle} />
      <header><span>Close</span><strong>Season {season.season}</strong><span /></header>
      <div className={styles.sheetShow}>
        <img src={season.show.poster} alt="" />
        <strong>{season.show.title}</strong>
        <small>{season.out ? `${season.out} of ${season.episodes.length} out. Ends ${dayName(season.last)}.` : `Starts ${dayName(season.first)}. ${plural(season.episodes.length, "episode")}.`}</small>
      </div>
      <div className={styles.seasonRail}>
        <div className={styles.rail}>
          <span className={styles.line} style={{ left: 0, width: "100%" }} />
          {dates.map((date) => <span key={date} className={styles.dot} data-out={date <= TODAY ? "" : undefined} style={{ left: `${position(date)}%` }} />)}
          {TODAY >= season.first && TODAY <= season.last ? <b className={styles.todayTick} style={{ left: `${position(TODAY)}%` }} /> : null}
        </div>
        <div className={styles.railEnds}><span>{dayMonth(season.first)}</span><span>{dayMonth(season.last)}</span></div>
      </div>
      <ul className={styles.episodes}>
        {coming.map((episode) => <li key={episode.number}><b>E{episode.number}</b>{dayName(episode.airdate!)}<em>in {plural(weeksUntil(episode.airdate!), "week")}</em></li>)}
      </ul>
      <footer>Open show</footer>
    </div>
  );
}

/** The full chart, opened on purpose: the phone on its side, every season on one timeline. */
export function LandscapeChart({ from, to }: { from: string; to: string }) {
  const days = diffDays(from, to);
  const position = (iso: string) => clamp((diffDays(from, iso) / days) * 100);
  const months: { key: string; left: number; label: string }[] = [];
  for (let cursor = `${from.slice(0, 7)}-01`; cursor < to;) {
    const date = parseDate(cursor);
    if (cursor >= from) months.push({ key: cursor, left: position(cursor), label: MONTHS[date.getUTCMonth()].slice(0, 3) });
    cursor = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
  }
  return (
    <figure className={styles.figure}>
      <div className={styles.phone} data-landscape="">
        <header className={styles.chartTop}>
          <span className={styles.chartClose}><X /></span>
          <strong>All seasons</strong>
          <small>{dayMonth(from)} – {dayMonth(addDays(to, -1))} {to.slice(0, 4)}</small>
        </header>
        <div className={styles.chart}>
          <div className={styles.chartAxis}>{months.map((month) => <span key={month.key} style={{ left: `${month.left}%` }}>{month.label}</span>)}</div>
          {SEASONS.map((season) => (
            <div key={season.show.id} className={styles.chartRow}>
              <strong>{season.show.title}</strong>
              <div className={styles.rail}>
                <span className={styles.line} style={{ left: `${position(season.first)}%`, width: `${position(season.last) - position(season.first)}%` }} />
                {[...new Set(season.episodes.map((episode) => episode.airdate!))].map((date) => <span key={date} className={styles.dot} data-small="" data-out={date <= TODAY ? "" : undefined} style={{ left: `${position(date)}%` }} />)}
              </div>
            </div>
          ))}
          <div className={styles.chartOverlay}><b className={styles.chartToday} style={{ left: `${position(TODAY)}%` }}><span>Today</span></b></div>
        </div>
      </div>
      <figcaption>Phone turned sideways, or opened from the timeline button</figcaption>
    </figure>
  );
}

/** States other than the full one. */
export function PlannerState({ kind }: { kind: "empty" | "quiet" }) {
  if (kind === "empty") {
    return (
      <div className={styles.state}>
        <strong>Your planner fills in as you save shows</strong>
        <p>Save a show and its season appears here: when it starts, how long it runs and when it ends.</p>
        <span className={styles.primary}>Find shows</span>
      </div>
    );
  }
  // A later date, after the last dated episode. Only real end dates are shown: no season is made up.
  const ended = [...SEASONS].sort((x, y) => y.last.localeCompare(x.last)).slice(0, 3);
  return (
    <div className={styles.answers}>
      <p className={styles.summary}>Nothing is airing right now.</p>
      <section>
        <h5>Next up</h5>
        <p className={styles.lead}>No new seasons are dated yet. They appear here as soon as a date is announced.</p>
      </section>
      <section>
        <h5>Ended recently</h5>
        <ul>
          {ended.map((season) => (
            <li key={season.show.id}>
              <img src={season.show.poster} alt="" />
              <strong>{season.show.title} <em>S{season.season}</em></strong>
              <small>Ended {dayName(season.last)}</small>
              <small>{plural(season.episodes.length, "episode")}, all out</small>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ── Third pass: the table itself, cut for a phone, carrying the answers on its rows ── */

const YEAR_FROM = "2026-09-01";
const YEAR_TO = "2027-09-01";
const episodeRange = (numbers: number[]) => (numbers.length === 1 ? `E${numbers[0]}` : `E${numbers[0]}–${numbers.at(-1)}`);
/** What the season is doing, in words, whatever part of the table is on screen. */
const seasonWords = (season: (typeof SEASONS)[number]) => {
  if (season.first > TODAY) return `Starts ${dayMonth(season.first)}`;
  if (season.last < TODAY) return `Ended ${dayMonth(season.last)}`;
  return `${plural(weeksUntil(season.last), "week")} left`;
};

/**
 * The desktop table on a phone. Time still runs sideways and shows still stack, but the series
 * column is gone: each title sits above its own rail, so the rails get the full width.
 */
export function TablePlanner({ from, to, span, week, strip, chip }: { from: string; to: string; span: string; /** Monday of a tapped week. */ week?: string; /** Year view under the table. */ strip?: boolean; /** Today is off screen. */ chip?: boolean }) {
  const days = diffDays(from, to);
  const position = (iso: string) => (diffDays(from, iso) / days) * 100;
  const weeks = weekStarts(from, to).map((start) => {
    const end = addDays(start, 7);
    return { start, episodes: SEASONS.reduce((sum, season) => sum + season.episodes.filter((episode) => episode.airdate! >= start && episode.airdate! < end).length, 0) };
  });
  const peak = Math.max(...weeks.map((item) => item.episodes), 1);
  const busiest = weeks.reduce((best, item) => (item.episodes > best.episodes ? item : best), weeks[0]);
  const column = 100 / weeks.length;
  const today = position(TODAY);
  const todayInView = today >= 0 && today <= 100;
  const months: { key: string; left: number; label: string }[] = [];
  for (let cursor = `${from.slice(0, 7)}-01`; cursor < to;) {
    const date = parseDate(cursor);
    if (cursor >= from) months.push({ key: cursor, left: position(cursor), label: `${MONTHS[date.getUTCMonth()].slice(0, 3)}${date.getUTCMonth() === 0 ? ` ${date.getUTCFullYear()}` : ""}` });
    cursor = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
  }
  const yearDays = diffDays(YEAR_FROM, YEAR_TO);
  const yearPosition = (iso: string) => clamp((diffDays(YEAR_FROM, iso) / yearDays) * 100);
  return (
    <div className={styles.tablePlanner}>
      <div className={styles.rangeRow}>
        <strong>{dayMonth(from)} – {dayMonth(addDays(to, -1))}</strong>
        <SpanPill>{span}</SpanPill>
      </div>
      <div className={styles.table}>
        <div className={styles.tableGrid}>
          {weeks.map((item, index) => <i key={item.start} data-selected={item.start === week ? "" : undefined} style={{ left: `${index * column}%`, width: `${column}%` }} />)}
          {todayInView ? <b className={styles.tableToday} style={{ left: `${today}%` }}><span>Today</span></b> : null}
        </div>
        <div className={styles.tableAxis}>
          {months.map((month) => <span key={month.key} style={{ left: `${month.left}%` }}>{month.label}</span>)}
        </div>
        <div className={styles.tableBusy}>
          {weeks.map((item) => (
            <span key={item.start} data-busiest={item === busiest && item.episodes ? "" : undefined} data-selected={item.start === week ? "" : undefined}>
              <b>{item.episodes || ""}</b>
              <i style={{ height: `${(item.episodes / peak) * 100}%` }} />
            </span>
          ))}
        </div>
        <ul className={styles.tableRows}>
          {SEASONS.map((season) => {
            const left = clamp(position(season.first));
            const right = clamp(position(season.last));
            const dates = [...new Set(season.episodes.map((episode) => episode.airdate!))].filter((date) => position(date) >= 0 && position(date) <= 100);
            return (
              <li key={season.show.id}>
                <img src={season.show.poster} alt="" />
                <strong>{season.show.title}</strong>
                <small className={styles.tableWords}>{seasonWords(season)}</small>
                <div className={styles.rail}>
                  {right > left ? <span className={styles.line} data-open-left={position(season.first) < 0 ? "" : undefined} data-open-right={position(season.last) > 100 ? "" : undefined} style={{ left: `${left}%`, width: `${right - left}%` }} /> : null}
                  {dates.map((date) => <span key={date} className={styles.dot} data-out={date <= TODAY ? "" : undefined} data-double={season.episodes.filter((episode) => episode.airdate === date).length > 1 ? "" : undefined} style={{ left: `${position(date)}%` }} />)}
                </div>
              </li>
            );
          })}
        </ul>
        {chip ? <span className={styles.todayPill} data-low=""><ChevronLeft />Today</span> : null}
      </div>
      {strip ? (
        <div className={styles.yearStrip}>
          <span>Year view<small>Sep 2026 – Aug 2027</small></span>
          <div>
            {SEASONS.map((season, index) => <i key={season.show.id} style={{ top: `${6 + index * 5}px`, left: `${yearPosition(season.first)}%`, width: `${yearPosition(season.last) - yearPosition(season.first)}%` }} />)}
            <u style={{ left: `${yearPosition(TODAY)}%` }} />
            <b style={{ left: `${yearPosition(from)}%`, width: `${yearPosition(to) - yearPosition(from)}%` }} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** A tapped week, read out: what airs on which day. The table stays in view above it. */
export function WeekSheet({ week }: { week: string }) {
  const end = addDays(week, 7);
  const airing = SEASONS.flatMap((season) => {
    const inWeek = season.episodes.filter((episode) => episode.airdate! >= week && episode.airdate! < end);
    return [...new Set(inWeek.map((episode) => episode.airdate!))].map((date) => ({ season, date, numbers: inWeek.filter((episode) => episode.airdate === date).map((episode) => episode.number) }));
  }).sort((a, b) => a.date.localeCompare(b.date));
  const total = airing.reduce((sum, item) => sum + item.numbers.length, 0);
  return (
    <div className={styles.sheet} data-week="">
      <i className={styles.handle} />
      <header><span>Close</span><strong>Week of {dayMonth(week)}</strong><span /></header>
      <p className={styles.weekLead}>{plural(total, "episode")} from {plural(new Set(airing.map((item) => item.season.show.id)).size, "show")}</p>
      <ul className={styles.weekList}>
        {airing.map((item) => <li key={`${item.season.show.id}-${item.date}`}><b>{WEEKDAYS[parseDate(item.date).getUTCDay()]} {parseDate(item.date).getUTCDate()}</b><span>{item.season.show.title}</span><em>{episodeRange(item.numbers)}</em></li>)}
      </ul>
    </div>
  );
}

/* ── Fourth pass: the table pared down to covers and release marks ── */

/**
 * Nothing but what shows when episodes come out: a cover per show and its marks on shared dates.
 * No titles, no counts, no words on the rows. `covers` and `marks` are the two things under test.
 */
export function CoverTable({ from, to, span, covers = "column", marks = "rail", stacked, expanded, pass, chip, bottom, top, lower, spread, pass2, higher, state, openStep, todayMarks, unified }: { from: string; to: string; span: string; /** Rail, released dots and upcoming rings are one shape in one colour, with rounded joins. */ unified?: boolean; /** White is kept for today's episodes. Released ones are grey dots, or rings on a brighter stretch of rail. */ todayMarks?: "grey" | "rail"; /** A screen other than the full one. "none" is a view with nothing dated in it. */ state?: "empty" | "loading" | "error" | "none"; /** The open row caught halfway through opening. */ openStep?: "mid"; /** The table starts 14pt under the dates, half the spread-out gap. */ higher?: boolean; /** Second UI pass: span and Today move to a bar by the thumb, and the today label is quieter. */ pass2?: boolean; /** The upper section is spread out: more room above the months, taller month tabs, and a gap before the first row. */ spread?: boolean; /** The table starts lower, with air between the controls and the months. */ lower?: boolean; /** How the month strips begin: fading in, rounded, capped, or starting under the labels. */ top?: "fade" | "round" | "cap" | "below"; /** How the chart ends: strips fading, strips to the screen edge, months below, or week dates below. */ bottom?: "fade" | "full" | "months" | "weeks"; /** The UI pass on the stacked design. */ pass?: boolean; /** Today is off screen, on this side. */ chip?: "left" | "right"; /** Covers lean back and overlap, so rows can be lower. */ stacked?: boolean; /** Show id of a tapped row: it opens flat, with its title. */ expanded?: string; /** Covers in a fixed column, or sitting where each season starts. */ covers?: "column" | "start"; /** How a season is drawn. */ marks?: "rail" | "bar" | "dots" }) {
  const days = diffDays(from, to);
  const position = (iso: string) => (diffDays(from, iso) / days) * 100;
  const weeks = weekStarts(from, to);
  const today = position(TODAY);
  const months: { key: string; left: number; label: string }[] = [];
  for (let cursor = `${from.slice(0, 7)}-01`; cursor < to;) {
    const date = parseDate(cursor);
    if (cursor >= from) months.push({ key: cursor, left: position(cursor), label: `${MONTHS[date.getUTCMonth()].slice(0, 3)}${date.getUTCMonth() === 0 && days <= 120 ? ` ${date.getUTCFullYear()}` : ""}` });
    cursor = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
  }
  // Every other month gets a grey strip, so dates can be read down the table without ruled lines.
  const bands: { key: string; left: number; width: number }[] = [];
  for (let cursor = `${from.slice(0, 7)}-01`; cursor < to;) {
    const date = parseDate(cursor);
    const next = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
    if (date.getUTCMonth() % 2 === 1) bands.push({ key: cursor, left: clamp(position(cursor)), width: clamp(position(next)) - clamp(position(cursor)) });
    cursor = next;
  }
  return (
    <div className={styles.tablePlanner}>
      <div className={styles.rangeRow}>
        <strong>{dayMonth(from)}{days > 120 ? ` ${from.slice(0, 4)}` : ""} – {dayMonth(addDays(to, -1))}{days > 120 ? ` ${addDays(to, -1).slice(0, 4)}` : ""}</strong>
        {pass2 ? null : <SpanPill>{span}</SpanPill>}
      </div>
      {unified ? (
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <filter id="wl-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.7" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -6" />
          </filter>
        </svg>
      ) : null}
      <div className={styles.coverTable} data-marks={marks} data-stacked={stacked ? "" : undefined} data-pass={pass ? "" : undefined} data-bottom={bottom} data-top={top} data-lower={lower ? "" : undefined} data-spread={spread ? "" : undefined} data-pass2={pass2 ? "" : undefined} data-higher={higher ? "" : undefined} data-dense={days > 120 ? "" : undefined} data-state={state} data-today-marks={todayMarks}>
        <div className={styles.coverPlot}>
          {stacked ? bands.map((band) => <u key={band.key} style={{ left: `${band.left}%`, width: `${band.width}%` }} />) : null}
          {weeks.map((week) => <i key={week} style={{ left: `${position(week)}%` }} />)}
          {today >= 0 && today <= 100 && state !== "empty" && state !== "error" ? <b className={styles.tableToday} style={{ left: `${today}%` }}><span>{bottom === "fade" ? dayName(TODAY) : "Today"}</span></b> : null}
        </div>
        <div className={styles.coverAxis}>
          {months.filter((month) => month.left < 92).map((month) => <span key={month.key} style={{ left: `${month.left}%` }}>{month.label}</span>)}
        </div>
        {stacked ? <span className={styles.overlapMark} /> : null}
        {state === "loading" ? (
          <ul className={styles.coverRows}>
            {SEASONS.map((season, index) => <li key={season.show.id} data-skeleton=""><i style={{ zIndex: 4 + index }} /><b style={{ width: `${[78, 34, 62, 18, 70][index % 5]}%`, marginLeft: `${[0, 0, 0, 16, 22][index % 5]}%` }} /></li>)}
          </ul>
        ) : state === "empty" || state === "error" ? (
          <div className={styles.tableMessage}>
            <strong>{state === "empty" ? "No saved shows yet" : "Couldn’t load your seasons"}</strong>
            <p>{state === "empty" ? "Save a show and its season appears here, on the weeks its episodes come out." : "Check your connection and try again."}</p>
            <span className={styles.primary}>{state === "empty" ? "Find shows" : "Try again"}</span>
          </div>
        ) : (
          <ul className={styles.coverRows}>
            {SEASONS.map((season, index) => {
              const open = season.show.id === expanded;
              const start = position(season.first);
              const left = clamp(start);
              const right = clamp(position(season.last));
              const dates = [...new Set(season.episodes.map((episode) => episode.airdate!))].filter((date) => position(date) >= 0 && position(date) <= 100);
              const out = clamp(Math.min(today, position(season.last)));
              return (
                <li key={season.show.id} data-expanded={open ? openStep ?? "" : undefined} data-idle={!dates.length && right <= left ? "" : undefined}>
                  {covers === "column" ? <img src={season.show.poster} alt="" style={stacked ? { zIndex: open ? 20 : 4 + index } : undefined} /> : null}
                  {open && pass ? <div className={styles.openHead}><strong>{season.show.title} <em>S{season.season}</em></strong><span>Open<ChevronRight /></span></div> : null}
                  {open && !pass ? <strong>{season.show.title} <em>S{season.season}</em></strong> : null}
                  {unified ? (
                    <div className={styles.rail}>
                      <div className={styles.goo}>
                        {right > left ? <span className={styles.line} data-open-left={start < 0 ? "" : undefined} style={{ left: `${left}%`, width: `${right - left}%` }} /> : null}
                        {dates.map((date) => <span key={date} className={styles.dot} data-double={season.episodes.filter((episode) => episode.airdate === date).length > 1 ? "" : undefined} style={{ left: `${position(date)}%` }} />)}
                      </div>
                      {dates.filter((date) => date > TODAY).map((date) => <span key={date} className={styles.hole} data-double={season.episodes.filter((episode) => episode.airdate === date).length > 1 ? "" : undefined} style={{ left: `${position(date)}%` }} />)}
                      {dates.filter((date) => date === TODAY).map((date) => <span key={date} className={styles.todayDot} style={{ left: `${position(date)}%` }} />)}
                    </div>
                  ) : (
                    <div className={styles.rail}>
                      {covers === "start" ? <img src={season.show.poster} alt="" style={{ left: `${left}%` }} /> : null}
                      {marks !== "dots" && right > left ? <span className={styles.line} data-open-left={start < 0 ? "" : undefined} style={{ left: `${left}%`, width: `${right - left}%` }} /> : null}
                      {(marks === "bar" || todayMarks === "rail") && out > left ? <span className={styles.line} data-out="" data-open-left={start < 0 ? "" : undefined} style={{ left: `${left}%`, width: `${out - left}%` }} /> : null}
                      {dates.map((date) => <span key={date} className={styles.dot} data-out={date <= TODAY ? "" : undefined} data-today={date === TODAY ? "" : undefined} data-double={season.episodes.filter((episode) => episode.airdate === date).length > 1 ? "" : undefined} style={{ left: `${position(date)}%` }} />)}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {state === "none" ? <p className={styles.tableHint}>Nothing is dated after {dayName(LAST_DATED)}.</p> : null}
        {bottom === "weeks" ? <div className={styles.coverWeeks}>{weeks.map((week) => <span key={week} style={{ left: `${position(week)}%` }}>{parseDate(week).getUTCDate()}</span>)}</div> : null}
      </div>
      {chip && !pass2 ? <span className={styles.todayPill} data-float="" data-side={chip}>{chip === "left" ? <ChevronLeft /> : null}Today{chip === "right" ? <ChevronRight /> : null}</span> : null}
      {pass2 && state !== "empty" ? (
        <div className={styles.spanBar}>
          {chip ? <span className={styles.spanToday}>{chip === "left" ? <ChevronLeft /> : null}Today{chip === "right" ? <ChevronRight /> : null}</span> : null}
          <div className={styles.spanSeg}>{["6 weeks", "3 months", "6 months"].map((item) => <span key={item} data-active={item === span ? "" : undefined}>{item}</span>)}</div>
        </div>
      ) : null}
    </div>
  );
}
