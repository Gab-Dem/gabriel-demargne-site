import data from "@/data/watchlist-shows.json";

// Real series data from TVmaze (scripts/fetch-watchlist-shows.mjs). Every view in the
// Watchlist prototype derives its dates, progress and release state from this module.

export const TODAY = data.fetchedAt;

export type Episode = { season: number; number: number; title: string; airdate: string | null; airtime: string | null };
export type ReleaseCertainty = "Confirmed" | "Expected" | "Date unknown" | "Complete";

export type Show = {
  id: string;
  title: string;
  year: number | null;
  genre: string;
  genres: string[];
  synopsis: string;
  runtime: string;
  provider: string | null;
  poster: string;
  status: string;
  /** Every regular episode, in viewing order. */
  allEpisodes: Episode[];
  /** Episodes that have aired by TODAY, in viewing order. */
  released: Episode[];
  /** Released episode count per season, in season order. */
  seasonSizes: { season: number; episodes: number }[];
  seasons: number;
  /** Total released episodes: the ceiling for viewing progress. */
  episodes: number;
  nextEpisode: Episode | null;
  /** ISO date of the next dated episode. */
  nextDate: string | null;
  /** Short display date, e.g. "8 Dec" or "Jul 2027". */
  nextRelease: string | null;
  releaseDetail: string;
  releaseCertainty: ReleaseCertainty;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function parseDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function daysFromToday(iso: string) {
  return Math.round((parseDate(iso).getTime() - parseDate(TODAY).getTime()) / 86_400_000);
}

export function shortDate(iso: string) {
  const date = parseDate(iso);
  const sameYear = date.getUTCFullYear() === parseDate(TODAY).getUTCFullYear();
  if (!sameYear && daysFromToday(iso) > 120) return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
}

export function relativeDays(iso: string) {
  const days = daysFromToday(iso);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 0) return `${-days} days ago`;
  if (days < 14) return `In ${days} days`;
  if (days < 60) return `In ${Math.round(days / 7)} weeks`;
  return `In ${Math.round(days / 30)} months`;
}

export const episodeCode = (episode: Episode) => `S${episode.season} E${episode.number}`;

function buildShow(raw: (typeof data.shows)[number]): Show {
  const allEpisodes = [...raw.episodes].sort((a, b) => a.season - b.season || a.number - b.number);
  const released = allEpisodes.filter((episode) => episode.airdate && episode.airdate <= TODAY);
  const upcoming = allEpisodes.filter((episode) => !episode.airdate || episode.airdate > TODAY);
  const nextEpisode = upcoming.find((episode) => episode.airdate) ?? null;
  const announcedWithoutDate = upcoming.some((episode) => !episode.airdate);

  const seasonSizes: Show["seasonSizes"] = [];
  for (const episode of released) {
    const last = seasonSizes.at(-1);
    if (last?.season === episode.season) last.episodes += 1;
    else seasonSizes.push({ season: episode.season, episodes: 1 });
  }

  let releaseCertainty: ReleaseCertainty;
  let releaseDetail: string;
  if (nextEpisode?.airdate) {
    releaseCertainty = "Confirmed";
    const premiere = nextEpisode.number === 1 ? " · season premiere" : "";
    releaseDetail = `${episodeCode(nextEpisode)}${premiere}${nextEpisode.airtime ? ` · ${nextEpisode.airtime}` : ""}`;
  } else if (announcedWithoutDate) {
    releaseCertainty = "Expected";
    releaseDetail = "New episodes announced · date to be confirmed";
  } else if (raw.status === "Ended") {
    releaseCertainty = "Complete";
    releaseDetail = "Series complete";
  } else {
    releaseCertainty = "Date unknown";
    releaseDetail = "No upcoming episode announced";
  }

  return {
    id: raw.id,
    title: raw.title,
    year: raw.year,
    genre: (raw.genres.find((genre) => genre !== "Drama") ?? raw.genres[0] ?? "Drama").replace("Science-Fiction", "Science fiction"),
    genres: raw.genres,
    synopsis: raw.synopsis,
    runtime: raw.runtime ? `${raw.runtime} min` : "",
    provider: raw.network,
    poster: raw.poster,
    status: raw.status,
    allEpisodes,
    released,
    seasonSizes,
    seasons: seasonSizes.length,
    episodes: released.length,
    nextEpisode,
    nextDate: nextEpisode?.airdate ?? null,
    nextRelease: nextEpisode?.airdate ? shortDate(nextEpisode.airdate) : null,
    releaseDetail,
    releaseCertainty,
  };
}

export const catalogue: Show[] = data.shows.map(buildShow);

export const showById = (id: string) => catalogue.find((show) => show.id === id);

/** Primary genres present in the catalogue, most common first. */
export const catalogueGenres: string[] = Object.entries(
  catalogue.reduce<Record<string, number>>((counts, show) => ({ ...counts, [show.genre]: (counts[show.genre] ?? 0) + 1 }), {}),
).sort((a, b) => b[1] - a[1]).map(([genre]) => genre);
