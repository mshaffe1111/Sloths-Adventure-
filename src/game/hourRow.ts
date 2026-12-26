/**
 * THE HOUR TURNS AS HE GOES (ENG-LIGHT, 12-23; the lead for 6-2: "a child should be able to say: and then it got late"). A direct level's `hours` (direct/lay.ts) is a list of
 * stops: at a stop's x it IS that hour (skyHours.ts), and it comes over the `over` px before it. It goes by his x alone: walking back brings the earlier hour back, and a
 * room or a respawn never starts it anew.
 *
 * ONE PLACE, LATER: the level keeps its own trees and near bank. Behind them the later hour's far strip and sky come in (paintedBackdrops.ts lateStem), then the trees and the
 * bank stand in its light, the same trees column on column, so no tree is ever seen twice (scenery.ts, the way World 5's climbs pass). No new picture.
 * What is baked by its place stands in the hour of its own x (hourOver): the ground in columns, each great trunk and claw root whole; what is stamped at many places (islets, the
 * kit's grass) in one of a few hours between (hourNear). The water keeps the first: gray is gray in every hour.
 * Pure: no pictures here.
 */
import { SKY_HOURS, mixHours, type SkyHour } from './skyHours.ts';

export interface HourStop { set: string; x: number; /** px of walking it comes in over (HOURS.over) */ over?: number }
export const HOURS = {
  over: 2400, /** under this he sees a switch */ min: 1600, /** steady light before the next passage */ settle: 400,
  /** px of walking before a passage begins that its strips are asked for */
  ahead: 900,
  /** going back under a stop by this share of its passage asks for the earlier strips again */
  back: 0.15,
  /** the shown hour follows his place with this time constant (s) */
  ease: 0.7,
} as const;

export const overOf = (row: readonly HourStop[], i: number): number => (i <= 0 ? 0 : row[i].over ?? Math.min(HOURS.over, row[i].x - row[i - 1].x - HOURS.settle));
/** the hour at a place: the stop, plus how far into the passage to the next */
export function hourPlace(row: readonly HourStop[], x: number): number {
  for (let i = row.length - 1; i > 0; i--) {
    const u = (x - row[i].x) / overOf(row, i) + 1;
    if (u > 0) return i - 1 + Math.min(1, u);
  }
  return 0;
}
/** the hour what is baked at x stands in: smooth at both ends of a passage */
export function hourOver(row: readonly HourStop[], x: number, coarse = false): SkyHour { return hourOf(row, hourPlace(row, x), coarse); }
/** the hour `s` stops along the row */
export function hourOf(row: readonly HourStop[], s: number, coarse = false): SkyHour {
  const i = Math.min(Math.floor(s), row.length - 1), u = s - i;
  return u <= 0 ? SKY_HOURS[row[i].set] : mixHours(row[i].set, row[i + 1].set, u * u * (3 - 2 * u), coarse);
}

/** how far each strip of the backdrop has passed at `k`, smooth at both ends: nearly together, the sky a little first */
export const HOUR_PARTS = { far: [0, 0.76], mid: [0.12, 0.88], near: [0.24, 1] } as const;
export function hourPart(part: keyof typeof HOUR_PARTS, k: number): number {
  const [a, b] = HOUR_PARTS[part], u = Math.min(1, Math.max(0, (k - a) / (b - a))), t = u * u * (3 - 2 * u);
  return t < 0.012 ? 0 : t > 0.988 ? 1 : t;
}

/** the hour shown (`s`), and the stop whose strips are held, with the next one's too (`two`) */
export interface HourState { s: number; pair: number; two: boolean }
export const newHour = (row: readonly HourStop[], x: number): HourState => stepHour(row, { s: hourPlace(row, x), pair: 0, two: false }, x, 0);
export function stepHour(row: readonly HourStop[], st: HourState, x: number, dt: number): HourState {
  const want = hourPlace(row, x), last = row.length - 1;
  let s = Math.abs(want - st.s) > 0.6 ? want : st.s + (want - st.s) * (1 - Math.exp(-dt / HOURS.ease)), p = Math.min(st.pair, last);
  if (Math.abs(want - s) < 0.001) s = want;
  while (p < last && x >= row[p + 1].x && s >= p + 1) p++;
  while (p > 0 && x < row[p].x - HOURS.back * overOf(row, p)) p--;
  return { s, pair: p, two: p < last && x >= row[p + 1].x - overOf(row, p + 1) - HOURS.ahead };
}

/**
 * THE HOUR TURNS AT A MOMENT (SCOUT-W6, 12-24; the lead for 7-4: "rain to noon at the moment he comes out, not at a place; it must hold after a put-back and never flash"). For a level that
 * goes over its own x again and again, down through its halls and up to the light. Once he has been well below `over` and climbs past it, the hour passes to `set` in `s` seconds, by the game's
 * own clock, and stays: a put-back or a walk back down leaves it as it is, only the level begun anew begins in the first. The two backdrops are two whole paintings, one laid over the other.
 * What is baked stands in the hour he sees it in: above `from` in the first, below `to` in the new one, and smooth between them.
 */
export interface HourOut { set: string; /** px, the line his feet climb past */ over: number; /** what is baked passes over between these two, px down */ from: number; to: number; /** seconds */ s?: number }
export interface OutState { been: boolean; k: number }
export const HOUR_OUT_S = 2.6;
/** he has to have stood so far below the line first (px) */
export const HOUR_OUT_DEEP = 200;
export const newOut = (): OutState => ({ been: false, k: 0 });
/** a frame of it: `foot` where he stands */
export function stepOut(out: HourOut, st: OutState, foot: number, dt: number): OutState {
  const been = st.been || foot > out.over + HOUR_OUT_DEEP;
  return { been, k: st.k > 0 || (been && foot < out.over) ? Math.min(1, st.k + dt / (out.s ?? HOUR_OUT_S)) : 0 };
}
/** how far the picture has passed, smooth at both ends */
export const outShown = (k: number): number => k * k * (3 - 2 * k);
/** the hour what is baked at a height stands in */
export function outAt(own: string, out: HourOut, y: number | undefined): SkyHour { return y === undefined || y <= out.from ? SKY_HOURS[own] : mixHours(own, out.set, outShown(Math.min(1, (y - out.from) / (out.to - out.from)))); }
export function outFaults(out: HourOut, own: string | null, height: number): string[] {
  const no: string[] = [];
  if (own === null || !SKY_HOURS[own]) no.push('the level plays in no hour of its own');
  if (!SKY_HOURS[out.set]) no.push(`no hour '${out.set}'`);
  if (own === out.set) no.push(`'${out.set}' is the hour it begins in`);
  if (out.over <= 0 || out.over + HOUR_OUT_DEEP >= height) no.push(`its line (${out.over}) is outside the level (0..${height}), or nothing lies ${HOUR_OUT_DEEP} px under it`);
  if (!(out.from < out.to && out.from >= 0 && out.to <= height)) no.push(`what is baked passes over from ${out.from} to ${out.to}`);
  if ((out.s ?? HOUR_OUT_S) < 1.7) no.push('under 1.7 s he sees a switch');
  return no;
}

/** what is wrong with a row (none: it may be laid). `own`: the set the level plays in (null: a toy) */
export function hourFaults(row: readonly HourStop[], own: string | null, width: number): string[] {
  const out: string[] = [];
  if (!row.length) return ['no stops'];
  if (row[0].x !== 0) out.push(`the first stop is at ${row[0].x}, not at the start (0)`);
  if (own !== null && row[0].set !== own) out.push(`it begins in '${row[0].set}', and the level plays in '${own}'`);
  row.forEach((q, i) => {
    if (!SKY_HOURS[q.set]) out.push(`no hour '${q.set}'`);
    if (!i) return;
    if (SKY_HOURS[q.set] && !SKY_HOURS[q.set].dye) out.push(`'${q.set}' has no colour for another hour's trees (skyHours.ts dye)`);
    if (q.set === row[i - 1].set) out.push(`'${q.set}' twice in a row`);
    if (q.x > width) out.push(`the stop at ${q.x} is outside the level (0..${width})`);
    const over = overOf(row, i);
    if (over < HOURS.min) out.push(`'${row[i - 1].set}' turns to '${q.set}' in ${over} px, under ${HOURS.min}: he would see a switch`);
    if (q.x - over < row[i - 1].x + HOURS.settle) out.push(`the passage to '${q.set}' begins at ${q.x - over}: under ${HOURS.settle} px of steady light after the stop at ${row[i - 1].x}`);
  });
  return out;
}
