/**
 * lampRoad — SOMEBODY IS LIGHTING HIS WAY, AND HE IS STANDING IN IT (ENG-W9FIRE; World 9). A dark road with tall lamps. Where the light ends he stops; out of the dark comes a coal (fireLine.ts), at the
 * height of the floor he stands on. Let by, it flies on to the lamp behind him, catches its wick and burns up into the bowl; the lamp shines forward over him, onto the next piece of road. A coal that
 * finds him in its way is out, and another comes. A wick that ends high up is reached only by a coal that flies high: so he chooses where to stand, and of two lamps side by side which one burns.
 * THEY DO WHAT HE DID (`copies`): nothing comes. A light rests in the dark. He hops, and it hops; he ducks, and it ducks, at once; and what he did hangs there as a small light, low or high. Then they
 * come, in his order and as far apart as he did it. Who does nothing gets what he did last on the way. Nobody waits for ever, and nobody is held for ever: one that has hit him at a stand, and the next touch him
 * only with their heart (never slower: a slow one is harder to hop). Twice, or two that lit nothing: the next one leaps over him, and his lamp is lit; who has been helped so at two stands is helped after one.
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
  /** THE LIGHT GOES FIRST: a round for each lamp; what it does in it, a hop ('low') or a duck ('high'), one after the other. He does it after it, and it lights the lamp for him. Nothing flies at him */
  shows?: FireKind[][];
  /** no lamp of its own: the light goes on once this moment has come (PieceHost.moment) */
  on?: string;
}
/** ON THE RUN: a coal that comes to meet him where nothing holds him. It sets off as he is at `at`; let by, it lights the lantern there, and the petal in its bowl flies after him */
export interface Meet { at: number; kind: FireKind; floor: number; lamp: Lamp }
export interface LampRoadRow { stands: LampStand[]; meets?: Meet[]; /** the light goes on to here at last */ end: number; /** past here, all of them lit, he looks back once */ back?: number; /** the doormat */ mat?: { x: number; floor: number } }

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
  hold: 22,
  /** hits at one stand till they are kinder */
  kind: 1,
  /** so many hits at one stand, or so many that went by and lit nothing, and the next one leaps over him: nobody is held for ever */
  lets: 2, idle: 2, // (one hit more where a touch costs nothing: he learns it there himself)
  /** helped so at so many stands, one after the other: from then on after one less */
  tired: 2,
  /** where they do what he did: so many in a row that lit nothing, and what comes is what a cold lamp there still needs */
  helps: 2,
  /** one that meets him on the run: out of the dark so far ahead (px), so fast (px/s) */
  ahead: 640, meets: 215,
  /** `copies`: two of them are never nearer to each other, nor further apart (s) */
  apart: 0.66, most: 1.3,
  /** ... the light answers him so soon, and what it does takes so long; they set off so long after the last thing there is room for, or so long after he has stopped; they come by themselves after this, and the next so long after the last has gone by (s): with the glow and the flight no thumb lies still 4 s (the lead, 12-25; measured on the page) */
  echo: 0.12, hop: 0.42, sets: 0.7, stops: 1.25, itself: 1.3, more: 0.7,
} as const;

/** does a coal on this line catch this lamp's wick */
export const catches = (l: Lamp, floor: number, s: Pick<FireThrow, 'kind' | 'y' | 'side'>): boolean => { const h = floor - fireY(s); return h + FIRE.r >= l.wick && h - FIRE.r <= l.up; };

/** a thing he did: he hopped (a low one asks for that), or he ducked (a high one); when */
export interface Did { kind: FireKind; t: number }
export interface StandRun {
  /** when each lamp was lit (s in the piece's own time), or -1 */ lit: number[]; done: boolean; /** when he first stood at it */ since: number; next: number; turn: number; hits: number;
  /** so many in a row have gone by him and lit nothing */ wasted: number;
  /** a coal has gone by under a wick of this stand */ under: boolean;
  /** `copies`: what he did here, since they last came; and what is to come, and when */ acts: Did[]; queue: Did[];
  /** `shows`: how far they are */ play: Play;
}
/** the light goes first: this round, his next thing in it, and since when (s) it shows, waits for him, or is glad; how often it has shown it */
export interface Play { round: number; i: number; phase: 'shows' | 'waits' | 'glad'; t: number; tries: number; thrown: boolean }
export const newStand = (s: LampStand): StandRun => ({ lit: s.lamps.map(() => -1), done: false, since: -1, next: 0, turn: 0, hits: 0, wasted: 0, under: false, acts: [], queue: [], play: { round: 0, i: 0, phase: 'shows', t: -1, tries: 0, thrown: false } });
/** the lamps that open the way, all lit: when the last of them was (s), or -1 */
export const litAt = (s: LampStand, r: StandRun): number => (s.lamps.every((l, k) => l.petal || r.lit[k] >= 0) && s.lamps.length ? Math.max(...s.lamps.map((l, k) => (l.petal ? -1 : r.lit[k]))) : -1);
/** what a lamp's wick needs, thrown from the stand's own floor: a low one, a high one, either (null), or neither from down there (undefined) */
export const needs = (l: Lamp, floor: number): FireKind | null | undefined => { const [a, b] = (['low', 'high'] as const).map((kind) => catches(l, floor, { kind, y: floor, side: 1 })); return a && b ? null : a ? 'low' : b ? 'high' : undefined; };
/** WHERE HE HAS TO STAND for the next lamp that is still cold (a player's reading, and the bots': he sees how high its cord ends): the lowest footing something thrown there flies over into it; null: none, or nothing is cold */
export function footingFor<T extends { y: number }>(s: LampStand, r: StandRun, tops: readonly T[]): T | null {
  const l = s.lamps.find((q, k) => !q.petal && r.lit[k] < 0), kinds: readonly FireKind[] = s.copies ? ['low', 'high'] : s.throws;
  return l ? [...tops].sort((a, b) => b.y - a.y).find((q) => kinds.some((kind) => catches(l, s.floor, { kind, y: q.y, side: 1 }))) ?? null : null;
}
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
  const longer = easy ? 1.3 : 1;
  if (r.since < 0) { r.since = t; r.next = t + ROAD.first; }
  if (s.copies) {
    if (r.queue.length) return t < r.queue[0].t ? null : r.queue.shift()!.kind;
    if (flying) { r.acts.length = 0; r.next = t; return null; }
    const cold = s.lamps.filter((l, k) => !l.petal && r.lit[k] < 0), left = cold.length, need = cold.map((l) => needs(l, s.floor)).find((q) => q) ?? null;
    if (act && r.acts.length < left) r.acts.push({ kind: act, t });
    const n = r.acts.length, still = t - (n ? r.acts[n - 1].t : Math.max(r.since, r.next));
    if (n ? still < (n >= left ? ROAD.sets : ROAD.stops) : still < (r.hits >= ROAD.lets ? ROAD.more / 2 : r.lit.some((a) => a >= 0) || r.hits ? ROAD.more : ROAD.itself)) return null;
    // (who does nothing: one comes, and where a whole row is left, the row)
    // (and where the lamps are choosy, what the first cold one needs: who does nothing, or does the same thing over and over, is not held for ever)
    r.queue = need && (!n || r.wasted >= ROAD.helps) ? [{ kind: need, t }] : copyOf(r.acts, did, n ? left : left > 2 ? left : 1, t); r.acts.length = 0;
    return null;
  }
  if (flying) { r.next = Math.max(r.next, t + s.every * longer); return null; }
  if (t < r.next || !s.throws.length) return null;
  r.next = t + s.every * longer;
  return s.throws[r.turn % s.throws.length];
}

export const SHOW = {
  /** it begins so long after he is there, or after the last lamp burns (s); one thing takes so long with its rest (s) */
  before: 0.45, each: 0.72,
  /** he has so long for his next thing, then it shows him again (s); got wrong: so long, then again (s); shown so often, and it lights the lamp for him all the same */
  waits: 2.3, oh: 0.5, most: 2,
  /** it is glad so long, then it throws (s), and at this pace (px/s): a gift, no danger, and nobody waits for it */
  glad: 0.55, pace: 400,
  /** each round he has got it dares so much further out to him (px), never nearer to him than this; the last lamp burning, it is back in the dark so far */
  dares: 58, near: 64, off: 260,
} as const;
/** which of its things it does now in this round, and how far (0..1); null: it rests */
export const showing = (p: Play, seq: readonly FireKind[], t: number): { k: number; u: number } | null => { const at = t - p.t - SHOW.before, k = Math.floor(at / SHOW.each); return p.phase === 'shows' && p.t >= 0 && at >= 0 && k < seq.length ? { k, u: Math.min(1, (at - k * SHOW.each) / ROAD.hop) } : null; };
/** one step where the light goes first. `act`: what he has just done; `burns`: the lamp of this round is lit. He need keep no beat: he may do it along with the light, or after it, when he likes */
export function stepPlay(s: LampStand, p: Play, t: number, act: FireKind | null, burns: boolean): 'shows' | 'right' | 'glad' | 'oh' | 'throws' | null {
  const seq = s.shows![Math.min(p.round, s.shows!.length - 1)], again = (rest: number) => { p.tries++; p.i = 0; p.phase = p.tries >= SHOW.most ? 'glad' : 'shows'; p.t = t + rest; };
  if (p.t < 0) p.t = t;
  if (p.phase === 'glad') {
    if (!p.thrown && t - p.t >= SHOW.glad) { p.thrown = true; return 'throws'; }
    if (burns) Object.assign(p, { round: p.round + 1, i: 0, phase: 'shows', t, tries: 0, thrown: false });
    return null;
  }
  const at = t - p.t - SHOW.before;
  if (act && at >= p.i * SHOW.each) {
    if (act !== seq[p.i]) { again(SHOW.oh); return 'oh'; }
    if (++p.i < seq.length) { if (p.phase === 'waits') p.t = t - SHOW.before - seq.length * SHOW.each; return 'right'; }
    p.phase = 'glad'; p.t = t; return 'glad';
  }
  if (p.phase === 'shows') { if (at >= seq.length * SHOW.each) { p.phase = 'waits'; return null; } const k = Math.floor(at / SHOW.each); return at >= 0 && at - k * SHOW.each < 1 / 29 && k < seq.length ? 'shows' : null; }
  if (at - seq.length * SHOW.each > SHOW.waits) { again(0); return p.tries >= SHOW.most ? 'glad' : null; }
  return null;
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
    if (s.shows && (s.shows.length !== s.lamps.length || s.shows.some((q) => !q.length || q.length > 3) || s.copies || s.throws.length)) say('where the light goes first: a round for each lamp, one to three things in it, and nothing else thrown');
    if (!s.on && !s.copies && !s.shows && !s.throws.length) say('nothing is thrown there');
    // (every wick can be caught by something thrown there: from the floor, or from something that stands on it)
    const tops = [s.floor, ...floors.filter((q) => q.y < s.floor && s.floor - q.y <= 130 && q.x0 >= s.x0 && q.x1 <= s.edge).map((q) => q.y)], kinds: FireKind[] = s.copies || s.shows ? ['low', 'high'] : s.throws;
    for (const l of s.lamps) {
      if (l.x > s.x0 + 60) say(`its lamp at ${Math.round(l.x)} stands in front of him, not behind`);
      if (s.copies && needs(l, s.floor) === undefined) say('what he did there, a hop or a duck, lights each of its lamps');
      if (!tops.some((y) => kinds.some((kind) => catches(l, s.floor, { kind, y, side: 1 })))) say(`nothing thrown there reaches the wick at ${l.wick} over the floor`);
    }
  });
  for (const [i, m] of (w.meets ?? []).entries()) {
    const say = (t: string) => out.push(`the lamp road, on the run, ${i + 1} at x ${Math.round(m.at)}: ${t}`);
    if (!floors.some((q) => q.y === m.floor && q.x0 <= m.lamp.x - 60 && q.x1 >= m.at + ROAD.ahead)) say('level floor all the way it comes');
    if (!catches(m.lamp, m.floor, { kind: m.kind, y: m.floor, side: 1 })) say('it does not reach its lantern');
    if (w.stands.some((s) => m.at + ROAD.ahead / 2 > s.x0 - 60 && m.at < s.edge)) say('it meets him where a stand holds him');
    if (w.meets![i + 1] && w.meets![i + 1].at - m.at < 400) say('the next one is 400 px or more after it');
  }
  if (w.stands.length && w.end < w.stands[w.stands.length - 1].edge) out.push('the lamp road: its light ends before its last stand');
  return out;
}
