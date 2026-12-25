/**
 * lampRoad — SOMEBODY IS LIGHTING HIS WAY, AND HE IS STANDING IN IT (ENG-W9FIRE; World 9). A dark road with tall lamps. Where the light ends he stops; out of the dark comes a coal (fireLine.ts), at the
 * height of the floor he stands on. Let by, it flies on to the lamp behind him, catches its wick and burns up into the bowl; the lamp shines forward over him, onto the next piece of road. A coal that
 * finds him in its way is out, and another comes. A wick that ends high up is reached only by a coal that flies high: so he chooses where to stand, and of two lamps side by side which one burns.
 * THEY DO WHAT HE DID (`copies`): nothing comes. A light rests in the dark. He hops, and it hops; he ducks, and it ducks, at once; and what he did hangs there as a small light, low or high. Then they
 * come, in his order and as far apart as he did it. Who does nothing gets what he did last on the way. Nobody waits for ever, and nobody is held for ever: twice hit at a stand, they come further apart and touch him
 * only with their heart (never slower: a slow one is harder to hop). Three times: the next one leaps over him, and his lamp is lit.
 * Pure rules (no canvas, no engine, no stage): run by pieces/lampRoadPiece.ts, laid by direct/lay.ts Beat.lampRoad.
 */
import { FIRE, fireY, type FireKind, type FireThrow } from './fireLine.ts';

export interface Lamp { x: number; /** its bowl, over the floor (px) */ up: number; /** its wick hangs down to here over the floor (px): 0, to the ground */ wick: number; /** this one opens nothing: a petal lies in its bowl, and is his when it burns */ petal?: true }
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
  /** what comes here is what he did: as many as there are lamps */
  copies?: true;
  /** no lamp of its own: the light goes on once this moment has come (PieceHost.moment) */
  on?: string;
}
export interface LampRoadRow { stands: LampStand[]; /** the light goes on to here at last */ end: number; /** past here, all of them lit, he looks back once */ back?: number; /** the doormat */ mat?: { x: number; floor: number } }

export const ROAD = {
  /** a coal's pace (px/s), and how far past the light's end it comes out (px) */
  speed: 280, far: 330,
  /** upright the picture is narrow: it comes out this near (px), and glows so much longer that it is as long in sight as sideways */
  near: 110,
  /** the first comes this soon after he is there (s) */
  first: 0.15,
  /** one has gone by under a wick, or lit the lamp that opens nothing: so long to get up on what stands there (s); and once he is up, a breath (s) */
  climb: 1.4, breath: 0.8,
  /** the last wick has caught: once it burns the light goes on, but the picture stays so much longer (s); more than two in a row: he sees them all together, so long, before the light goes on (s) */
  stays: 0.4, row: 1.2,
  /** the wick burns up into the bowl (s); the light runs on over the road (s) */
  burns: 0.4, opens: 0.7,
  /** he is held this far before the dark (px), and slowed over so many */
  hold: 14,
  /** hits at one stand till they are kinder; and so much longer between */
  kind: 2, wait: 1.5,
  /** so many hits at one stand, and the next one leaps over him: nobody is held for ever */
  lets: 3,
  /** `copies`: two of them are never nearer to each other, nor further apart (s) */
  apart: 0.66, most: 1.3,
  /** ... the light answers him so soon, and what it does takes so long; they set off so long after the last thing there is room for, or so long after he has stopped; they come by themselves after this, and the next so long after the last has gone by (s): with the glow and the flight no thumb lies still 4 s (the lead, 12-25; measured on the page) */
  echo: 0.12, hop: 0.42, sets: 0.7, stops: 1.25, itself: 1.6, more: 0.7,
} as const;

/** does a coal on this line catch this lamp's wick */
export const catches = (l: Lamp, floor: number, s: Pick<FireThrow, 'kind' | 'y' | 'side'>): boolean => { const h = floor - fireY(s); return h + FIRE.r >= l.wick && h - FIRE.r <= l.up; };

/** a thing he did: he hopped (a low one asks for that), or he ducked (a high one); when */
export interface Did { kind: FireKind; t: number }
export interface StandRun {
  /** when each lamp was lit (s in the piece's own time), or -1 */ lit: number[]; done: boolean; /** when he first stood at it */ since: number; next: number; turn: number; hits: number;
  /** a coal has gone by under a wick of this stand */ under: boolean;
  /** `copies`: what he did here, since they last came; and what is to come, and when */ acts: Did[]; queue: Did[];
}
export const newStand = (s: LampStand): StandRun => ({ lit: s.lamps.map(() => -1), done: false, since: -1, next: 0, turn: 0, hits: 0, under: false, acts: [], queue: [] });
/** the lamps that open the way, all lit: when the last of them was (s), or -1 */
export const litAt = (s: LampStand, r: StandRun): number => (s.lamps.every((l, k) => l.petal || r.lit[k] >= 0) && s.lamps.length ? Math.max(...s.lamps.map((l, k) => (l.petal ? -1 : r.lit[k]))) : -1);
/** how long till the light goes on then (s) */
export const staysLit = (s: LampStand): number => ROAD.burns + (s.lamps.length > 2 ? ROAD.row : 0);

/** the stand he is held at now: the first that is not done, or -1 */
export const standNow = (runs: readonly StandRun[]): number => runs.findIndex((r) => !r.done);
/** where the light ends now */
export const lightEnd = (row: LampRoadRow, runs: readonly StandRun[]): number => { const i = standNow(runs); if (i < 0) return row.end; const s = row.stands[i], r = runs[i], e = s.edges; return e ? e[Math.min(e.length - 1, r.lit.filter((a) => a >= 0).length + (r.under ? 1 : 0))] : s.edge; };

/**
 * WHAT COMES WHERE THEY DO WHAT HE DID: his things here, in his order, as far apart as he did them; or, when he did none, the last `n` he did on the way (`did`, all he ever did, the last one last). `t`: the first comes now
 */
export function copyOf(acts: readonly Did[], did: readonly Did[], n: number, t: number): Did[] {
  const own = acts.length ? acts.slice(-n) : did.slice(-n), out: Did[] = [];
  if (!acts.length) while (own.length < n) own.unshift({ kind: 'low', t: -Infinity });
  own.forEach((q, i) => out.push({ kind: q.kind, t: i ? out[i - 1].t + Math.max(ROAD.apart, Math.min(ROAD.most, q.t - own[i - 1].t || ROAD.most)) : t }));
  return out;
}

/**
 * one step at the stand he is at: what is thrown now, or nothing. `t`: the piece's time; `flying`: how many are in the air; `act`: he has just hopped, or ducked; `did`: all he did on the way
 */
export function stepStand(s: LampStand, r: StandRun, t: number, flying: number, act: FireKind | null, did: readonly Did[], easy: boolean): FireKind | null {
  const longer = (easy ? 1.3 : 1) * (r.hits >= ROAD.kind ? ROAD.wait : 1);
  if (r.since < 0) { r.since = t; r.next = t + ROAD.first; }
  if (s.copies) {
    if (r.queue.length) return t < r.queue[0].t ? null : r.queue.shift()!.kind;
    if (flying) { r.acts.length = 0; r.next = t; return null; }
    const left = r.lit.filter((a) => a < 0).length;
    if (act && r.acts.length < left) r.acts.push({ kind: act, t });
    const n = r.acts.length, still = t - (n ? r.acts[n - 1].t : Math.max(r.since, r.next));
    if (n ? still < (n >= left ? ROAD.sets : ROAD.stops) : still < (r.hits >= ROAD.lets ? ROAD.more / 2 : r.lit.some((a) => a >= 0) || r.hits ? ROAD.more : ROAD.itself)) return null;
    // (who does nothing: one comes, and where a whole row is left, the row)
    r.queue = copyOf(r.acts, did, n ? left : left > 2 ? left : 1, t); r.acts.length = 0;
    return null;
  }
  if (flying) { r.next = Math.max(r.next, t + s.every * longer); return null; }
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
    if (s.lamps.length && s.lamps.every((l) => l.petal)) say('one of its lamps opens the way');
    if (!s.on && !s.copies && !s.throws.length) say('nothing is thrown there');
    // (every wick can be caught by something thrown there: from the floor, or from something that stands on it)
    const tops = [s.floor, ...floors.filter((q) => q.y < s.floor && s.floor - q.y <= 100 && q.x0 >= s.x0 && q.x1 <= s.edge).map((q) => q.y)], kinds: FireKind[] = s.copies ? ['low', 'high'] : s.throws;
    for (const l of s.lamps) {
      if (l.x > s.x0 + 60) say(`its lamp at ${Math.round(l.x)} stands in front of him, not behind`);
      if (s.copies && !(['low', 'high'] as const).every((kind) => catches(l, s.floor, { kind, y: s.floor, side: 1 }))) say('what he did may be a hop or a duck: its wicks hang to the ground');
      if (!tops.some((y) => kinds.some((kind) => catches(l, s.floor, { kind, y, side: 1 })))) say(`nothing thrown there reaches the wick at ${l.wick} over the floor`);
    }
  });
  if (w.stands.length && w.end < w.stands[w.stands.length - 1].edge) out.push('the lamp road: its light ends before its last stand');
  return out;
}
