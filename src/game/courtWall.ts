/**
 * courtWall — THE COURT'S WALL (World 7, 7-3; design SCOUT-W7, reference/handoffs/briefs-1223/direct-73-76.txt; ENG-W6MUD). Behind him stands a wall cut in blocks
 * like the picture he has just played: five across, one for each chair he filled, and five high. The chair he filled FIRST slides out of the lowest row, in its
 * own column; the second out of the row over it; and so on: his own order is his stair. A chair is a stone seat with one way through it: up. He stands before it.
 *
 *   stay    they come out one after another, a breath after the wall is told, and stay
 *   leave   each goes in one breath after he treads on it
 *   call    only the first two are out. He treads on one: a breath later his own goes in, and in that same breath the NEXT BUT ONE has come out; its eyes open
 *           in its block the moment it is called. On Easy three are out and each calls the next but two: with a longer breath two would be the harder one
 *
 * A wall may be two orders high, a sill between them (lists: [0, 1]): the second flight goes on counting, so the last chairs of the first call the first of the second.
 * A flight is whole again when he stands on the ledge under it, the doorstep or the sill, and when he comes back from a lost life.
 * Pure: no canvas, no engine. Run and drawn by pieces/courtPiece.ts. The order is handed in (squares, pictures/picture.ts): nothing here knows the picture.
 */
import type { Platform } from './types.ts';
import type { Square } from './pictures/picture.ts';

export const COURT = {
  /** a block: how wide, how high; five by five to a flight */
  col: 50, row: 60, five: 5,
  /** a seat, and a sill (the doorstep's twin): how wide, how thick (px). A thin floor: he comes up through it */
  seat: 64, thick: 14, sill: 100, sillThick: 22,
  /** one chair slides this long (s), and one after another sets off this far apart (s) */
  slide: 0.25, apart: 0.25,
  /** how many are out at the start of a wall that calls: each calls the one this many on */
  ahead: { normal: 2, easy: 3 },
  /** he stands on the ledge under a flight this long before it is whole again (s) */
  again: 0.4,
  /** told while he is further off than this (px), it does not wait for him: it is out when he comes */
  sees: 700,
} as const;
/** a flight's height: five rows and the one the sill stands on */
export const FLIGHT = COURT.row * (COURT.five + 1);
export type CourtWay = 'stay' | 'leave' | 'call';

export interface CourtRow {
  /** a name for its moments ('court:<id>:out' as the last of them is out for the first time) */
  id: string;
  /** the middle of its middle column, and the top of the doorstep it is climbed from (the level's own floor there) */
  x: number;
  floor: number;
  way: CourtWay;
  /** which orders it is built of, the lowest first: the first picture he finishes on the level hands over order 0, the next order 1 */
  lists: readonly number[];
  /** a stand-in order for a toy with no picture: it is told this when he comes near */
  stand?: ReadonlyArray<readonly Square[]>;
}
/** as the stage holds it: its seats' floors, the lowest first, and its sills' */
export interface CourtLaid extends CourtRow { seats: number[]; sills: number[] }

/** his order as columns, 0 to 4 from the left (a chair stands at x 0, 2, 4, 6 or 8 of the picture); null when it is no order of all five */
export function columnsOf(squares: readonly Square[]): number[] | null {
  const out = squares.map((q) => q.x / 2);
  return out.length === COURT.five && out.every((c, i) => Number.isInteger(c) && c >= 0 && c < COURT.five && out.indexOf(c) === i) ? out : null;
}
/** nearest first from the start of the first crossing: what the check and the bots walk until he has an order */
export const NEAREST_FIRST: readonly number[] = [2, 1, 3, 0, 4];
export const colX = (r: Pick<CourtRow, 'x'>, c: number): number => r.x + (c - (COURT.five - 1) / 2) * COURT.col;
/** the top of seat k (0 the lowest, counting on through the second flight), and of the sill over flight f */
export const seatY = (r: Pick<CourtRow, 'floor'>, k: number): number => r.floor - Math.floor(k / COURT.five) * FLIGHT - ((k % COURT.five) + 1) * COURT.row;
export const sillY = (r: Pick<CourtRow, 'floor'>, f: number): number => r.floor - (f + 1) * FLIGHT;

/** the floors it is laid as: its seats, in, on the order the check walks; and its sills */
export function layCourt(r: CourtRow, put: (p: Omit<Platform, 'id'>) => { id: number }): CourtLaid {
  const thin = (x: number, w: number, y: number, h: number, broken?: true) => put({ x: x - w / 2, y, width: w, height: h, type: 'solid', art: 'kit', ...(broken ? { broken } : {}) } as Omit<Platform, 'id'>).id;
  return {
    ...r,
    seats: r.lists.flatMap((_, f) => NEAREST_FIRST.map((c, k) => thin(colX(r, c), COURT.seat, seatY(r, f * COURT.five + k), COURT.thick, true))),
    sills: r.lists.map((_, f) => thin(r.x, COURT.sill, sillY(r, f), COURT.sillThick)),
  };
}

/** what is wrong with a wall, in words (direct/lay.ts throws them) */
export function courtFaults(r: CourtRow, solids: ReadonlyArray<{ x: number; y: number; width: number; height: number }>, others: readonly CourtRow[]): string[] {
  const at = `the court's wall '${r.id}'`, bad: string[] = [], half = COURT.sill / 2, wide = colX(r, COURT.five - 1) + COURT.seat / 2 + 20 - r.x, top = sillY(r, r.lists.length - 1);
  if (others.some((q) => q !== r && q.id === r.id)) bad.push(`${at}: its name is used twice`);
  if (!r.lists.length || r.lists.length > 2 || r.lists.some((n) => !Number.isInteger(n) || n < 0)) bad.push(`${at}: one order or two, counted from 0`);
  if (r.stand && (r.stand.length !== r.lists.length || r.stand.some((q) => !columnsOf(q)))) bad.push(`${at}: its stand-in is not an order of all five chairs for each flight`);
  if (!solids.some((p) => Math.abs(p.y - r.floor) < 1 && p.x <= r.x - half + 1 && p.x + p.width >= r.x + half - 1)) bad.push(`${at}: no doorstep under it, ${COURT.sill} px wide at y ${r.floor}`);
  const hit = solids.find((p) => p.x < r.x + wide && p.x + p.width > r.x - wide && p.y < r.floor - 2 && p.y + p.height > top - 100 && !(Math.abs(p.y - top) < 1 && p.height < 50 && Math.abs(p.x + p.width / 2 - r.x) >= half + p.width / 2 - 1));
  if (hit) bad.push(`${at}: the floor at x ${Math.round(hit.x)}, y ${Math.round(hit.y)} stands in its way: ${Math.round(wide)} px clear on both sides of x ${r.x}, up to 100 over its top (a ledge under 50 thick may run on from its last sill)`);
  return bad;
}

// ───────────── running
export interface Chair {
  /** how far out it is: 0 in its block, 1 all the way */
  out: number;
  /** where it is going: 1 out, 0 in */
  to: 0 | 1;
  /** it sets off to come out in this long (s), its eyes open since it was called; null: not called */
  come: number | null;
  /** it sets off to go in, in this long (s): he has trodden on it; null: he has not */
  go: number | null;
  /** how long it has been called, or trodden on (s): for its eyes and its light */
  t: number;
}
export interface CourtRun { chairs: Chair[]; /** columns, a flight each; null till it is told */ order: number[][] | null; /** how long he has stood on the ledge under each flight (s) */ under: number[]; /** its chairs were all out, once */ shown: boolean }
export type CourtEvent = 'told' | 'heard' | 'called' | 'out' | 'in' | 'whole' | 'shown';
/** out far enough to stand on */
export const HOLDS = 0.5;
const still = (): Chair => ({ out: 0, to: 0, come: null, go: null, t: 0 });
export const newCourtRun = (r: Pick<CourtRow, 'lists'>): CourtRun => ({ chairs: Array.from({ length: r.lists.length * COURT.five }, still), order: null, under: r.lists.map(() => 0), shown: false });
export const holds = (c: Chair): boolean => c.out >= HOLDS;
/** is chair k out in a whole flight? */
export const wholeOut = (way: CourtWay, k: number, ahead: number): boolean => way !== 'call' || k < ahead;

/** the wall is told his order. `seen`: he is there to see it: a breath, and one after another. If not, it is out when he comes */
export function tellCourt(r: Pick<CourtRow, 'way'>, run: CourtRun, order: number[][], breath: number, ahead: number, seen: boolean): void {
  run.order = order;
  run.chairs = run.chairs.map((_, k) => (!wholeOut(r.way, k, ahead) ? still() : seen ? { ...still(), come: breath + k * COURT.apart } : { ...still(), out: 1, to: 1 }));
  run.shown = !seen;
}
/** as it stands when he has come back from a lost life */
export function wholeCourt(r: Pick<CourtRow, 'way'>, run: CourtRun, ahead: number): void {
  if (run.order) run.chairs = run.chairs.map((_, k) => (wholeOut(r.way, k, ahead) ? { ...still(), out: 1, to: 1 } : still()));
  run.under = run.under.map(() => 0);
}

/**
 * one step. `on`: the chair he stands on, -1 none; `ledge`: the flight whose ledge he stands on, the doorstep 0, the sill over it 1; -1 none.
 * What happened, for the sounds and the log, with its chair
 */
export function stepCourt(r: Pick<CourtRow, 'way'>, run: CourtRun, dt: number, on: number, ledge: number, breath: number, ahead: number, say: (what: CourtEvent, k: number) => void): void {
  if (!run.order) return;
  const C = run.chairs;
  // he treads: it hears him, once
  const c = C[on];
  if (c && r.way !== 'stay' && c.go === null && c.to === 1) {
    c.go = breath; c.t = 0; say('heard', on);
    // (it is all the way out in that same breath. And one before it that nobody has called, for he came past the chair that would have: no hole in his stair)
    if (r.way === 'call') for (let k = on + 1; k <= on + ahead && k < C.length; k++) { const next = C[k]; if (next.to === 0 && next.come === null) { next.come = Math.max(0, breath - COURT.slide); next.t = 0; say('called', k); } }
  }
  C.forEach((q, k) => {
    q.t += dt;
    if (q.come !== null && (q.come -= dt) <= 1e-9) { q.come = null; q.to = 1; q.go = null; say('out', k); }
    if (q.go !== null && (q.go -= dt) <= 1e-9) { q.go = null; q.to = 0; q.t = 0; say('in', k); }
    q.out = Math.max(0, Math.min(1, q.out + (q.to ? dt : -dt) / COURT.slide));
  });
  if (!run.shown && C.every((q, k) => !wholeOut(r.way, k, ahead) || q.out === 1)) { run.shown = true; say('shown', -1); }
  // he is back on the ledge under a flight: it is whole again
  run.under.forEach((was, f) => {
    const now = (run.under[f] = f === ledge ? was + dt : 0);
    if (!(now >= COURT.again && was < COURT.again) || !run.shown) return;
    let n = 0;
    // (and what stands over it is as he first meets it)
    for (let k = f * COURT.five; k < C.length; k++) {
      const q = C[k], out = wholeOut(r.way, k, ahead) || (f > 0 && k < f * COURT.five + ahead);
      if (out ? q.go === null && (q.to === 1 || q.come !== null) : q.to === 0 && q.come === null) continue;
      if (++n === 1) say('whole', f);
      q.go = null; q.t = 0;
      if (!out) { q.come = null; q.to = 0; } else if (q.to === 0) q.come = (n - 1) * COURT.apart;
    }
  });
}

/** the wall as the level check and the bots' route read it: every chair there, on the order it is laid on (comesAndGoes.ts) */
export const courtSeats = (rows: readonly CourtLaid[]): number[] => rows.flatMap((r) => r.seats);
export const courtMoments = (rows: readonly CourtRow[]): string[] => rows.flatMap((r) => [courtOut(r.id)]);
/** its chairs are all out for the first time (a line may wait on it) */
export const courtOut = (id: string): string => `court:${id}:out`;
