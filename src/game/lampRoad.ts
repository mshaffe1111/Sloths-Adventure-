/**
 * lampRoad — SOMEBODY IS LIGHTING HIS WAY, AND HE IS STANDING IN IT (ENG-W9FIRE; World 9). A dark road with tall lamps. Where the light ends he stops; out of the dark comes a coal (fireLine.ts), at the
 * height of the floor he stands on. Let by, it flies on to the lamp behind him, catches its wick and burns up into the bowl; the lamp shines forward over him, onto the next piece of road. A coal that
 * finds him in its way is out, and another comes. A wick that ends high up is reached only by a coal that flies high: so he chooses where to stand. A QUIET stand: nothing comes. A light
 * rests in the dark. He hops, and it hops, once. He hops again, and it hops twice, and TWO coals come, as far apart as his hops were. Nobody waits for ever: after a while one comes by itself. Twice hit at a stand: they come further apart, and touch him only with their heart (never slower: a slow one is harder to hop). Three times: the next one leaps over him, and his lamp is lit.
 * Pure rules (no canvas, no engine, no stage): run by pieces/lampRoadPiece.ts, laid by direct/lay.ts Beat.lampRoad.
 */
import { FIRE, fireY, type FireKind, type FireThrow } from './fireLine.ts';

export interface Lamp { x: number; /** its bowl, over the floor (px) */ up: number; /** its wick hangs down to here over the floor (px): 0, to the ground */ wick: number }
export interface LampStand {
  /** he is at it from here to `edge`, where the light ends until its lamps burn; its floor */
  x0: number; edge: number; floor: number;
  lamps: Lamp[];
  /** the light comes on a step at a time: where it ends at first, after the first thing done here (a lamp lit, a coal gone by under a wick that ends too high), after the second ... The last is `edge` */
  edges?: number[];
  /** the heights that come, in turn, round and round; one that hits him comes again */
  throws: FireKind[];
  /** from one to the next (s) */
  every: number;
  /** the first of its kind: a touch bumps him, and takes no heart */
  teach?: true;
  /** nothing comes till he hops */
  quiet?: true;
  /** no lamp of its own: the light goes on once this moment has come (PieceHost.moment) */
  on?: string;
}
export interface LampRoadRow { stands: LampStand[]; /** the light goes on to here at last */ end: number; /** past here, all of them lit, he looks back once */ back?: number; /** the doormat */ mat?: { x: number; floor: number } }

export const ROAD = {
  /** a coal's pace (px/s), and how far past the light's end it comes out (px) */
  speed: 280, far: 330,
  /** the first comes this soon after he is there (s) */
  first: 0.15,
  /** the wick burns up into the bowl (s); the light runs on over the road (s) */
  burns: 0.4, opens: 0.7,
  /** he is held this far before the dark (px), and slowed over so many */
  hold: 14,
  /** hits at one stand till they are kinder; and so much longer between */
  kind: 2, wait: 1.5,
  /** so many hits at one stand, and the next one leaps over him: nobody is held for ever */
  lets: 3,
  /** two hops within this (s) are two; one alone is answered with a coal after this (s); two coals are never nearer to each other (s) */
  two: 1.9, one: 1.7, apart: 0.62,
  /** a quiet stand: the light answers his hop so soon, one hop of its own takes so long, and the coals set off so long after his second (s); one comes by itself after this, and the next so long after the last has gone by (s): with its glow and its flight no thumb lies still 4 s (the lead, 12-25; measured on the page) */
  echo: 0.28, hop: 0.42, sets: 0.75, itself: 1.6, more: 0.7,
} as const;

/** does a coal on this line catch this lamp's wick */
export const catches = (l: Lamp, floor: number, s: Pick<FireThrow, 'kind' | 'y' | 'side'>): boolean => { const h = floor - fireY(s); return h + FIRE.r >= l.wick && h - FIRE.r <= l.up; };

export interface StandRun { /** when each lamp was lit (s in the piece's own time), or -1 */ lit: number[]; done: boolean; /** when he first stood at it */ since: number; next: number; turn: number; hits: number; /** when he hopped, for a quiet one */ hops: number[]; queue: number[]; /** the light hops from here on, so many times */ shown: number; times: number; /** a coal has gone by under a wick of this stand */ under: boolean }
export const newStand = (s: LampStand): StandRun => ({ lit: s.lamps.map(() => -1), done: false, since: -1, next: 0, turn: 0, hits: 0, hops: [], queue: [], shown: -9, times: 0, under: false });

/** the stand he is held at now: the first that is not done, or -1 */
export const standNow = (runs: readonly StandRun[]): number => runs.findIndex((r) => !r.done);
/** where the light ends now */
export const lightEnd = (row: LampRoadRow, runs: readonly StandRun[]): number => { const i = standNow(runs); if (i < 0) return row.end; const s = row.stands[i], r = runs[i], e = s.edges; return e ? e[Math.min(e.length - 1, r.lit.filter((a) => a >= 0).length + (r.under ? 1 : 0))] : s.edge; };

/**
 * one step at the stand he is at: what is thrown now (kinds, mostly one or none). `t`: the piece's time; `flying`: how many are in the air; `hopped`: he has just left the ground
 */
export function stepStand(s: LampStand, r: StandRun, t: number, flying: number, hopped: boolean, easy: boolean): FireKind | null {
  const longer = (easy ? 1.3 : 1) * (r.hits >= ROAD.kind ? ROAD.wait : 1);
  if (r.since < 0) { r.since = t; r.next = t + ROAD.first; }
  if (s.quiet) {
    if (r.queue.length) { if (t < r.queue[0]) return null; r.queue.shift(); r.next = t; return 'low'; }
    if (flying) { r.hops.length = 0; r.next = t; return null; }
    if (hopped) { r.hops.push(t); r.shown = t + ROAD.echo; r.times = Math.min(2, r.hops.length); }
    if (r.hops.length >= 2) { const [a, b] = r.hops; r.hops.length = 0; if (b - a <= ROAD.two) { r.queue.push(t + ROAD.sets, t + ROAD.sets + Math.max(ROAD.apart, b - a)); return null; } r.hops.push(b); r.times = 1; }
    if (r.hops.length === 1 && t - r.hops[0] > ROAD.one) { r.hops.length = 0; r.queue.push(t); return null; }
    if (!r.hops.length && t - Math.max(r.since, r.next) >= (r.lit.some((a) => a >= 0) || r.hits ? ROAD.more : ROAD.itself)) { r.queue.push(t); return null; }
    return null;
  }
  if (flying) { r.next = t + s.every * longer; return null; }
  if (t < r.next || !s.throws.length) return null;
  r.next = t + s.every * longer;
  return s.throws[r.turn % s.throws.length];
}

/** what is wrong with a road, in words */
export function roadFaults(w: LampRoadRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const out: string[] = [];
  w.stands.forEach((s, i) => {
    const say = (m: string) => out.push(`the lamp road, stand ${i + 1} at x ${Math.round(s.x0)}: ${m}`), on = floors.filter((q) => q.y === s.floor && q.x1 > s.x0 && q.x0 < s.edge + 1);
    if (!on.some((q) => q.x0 <= s.x0 - 20 && q.x1 >= s.edge + 20)) say('level floor under all of it, and past where the light ends');
    if (s.edge - s.x0 < 180) say(`${s.edge - s.x0} px to stand on: 180 or more`);
    if (i && s.x0 < w.stands[i - 1].edge) say('it begins before the last one ends');
    if (s.edges && (s.edges[s.edges.length - 1] !== s.edge || s.edges.some((e, k) => e - s.x0 < 120 || (k > 0 && e <= s.edges![k - 1])))) say('its light comes on step by step, further each time, and ends at its edge');
    if (s.on ? s.lamps.length : !s.lamps.length) say('lamps of its own, or a moment it waits on');
    if (!s.on && !s.quiet && !s.throws.length) say('nothing is thrown there');
    // (every wick can be caught by something thrown there: from the floor, or from something that stands on it)
    const tops = [s.floor, ...floors.filter((q) => q.y < s.floor && s.floor - q.y <= 100 && q.x0 >= s.x0 && q.x1 <= s.edge).map((q) => q.y)], kinds: FireKind[] = s.quiet ? ['low'] : s.throws;
    for (const l of s.lamps) {
      if (l.x > s.x0 + 60) say(`its lamp at ${Math.round(l.x)} stands in front of him, not behind`);
      if (!tops.some((y) => kinds.some((kind) => catches(l, s.floor, { kind, y, side: 1 })))) say(`nothing thrown there reaches the wick at ${l.wick} over the floor`);
    }
  });
  if (w.stands.length && w.end < w.stands[w.stands.length - 1].edge) out.push('the lamp road: its light ends before its last stand');
  return out;
}
