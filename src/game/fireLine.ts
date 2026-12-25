/**
 * fireLine — FIRE ALONG A LINE (ENG-W9FIRE; World 9: the hall, the branch, the Drake). A hot coal comes out of the dark at one height and goes level along a floor's top or along a branch's underside,
 * past him and on, to where it ends. On rolling.ts's rules: ONE at a height, read at a glance: LOW, it runs on the line itself (hop it; on a branch: be on the other side); HIGH, at his head
 * (duck). It is set off by where HE is, never by a clock; first the dark glows at that height, then it comes, and from the first glow to the moment it can touch him is FIRE.seen s or more, with its
 * light and its shadow on the ground before it. It goes slower than he runs. One that has touched him is out. Easy: a bump, never a heart.
 * Pure (no canvas, no engine, no stage): pieces/firePiece.ts runs rows of it (direct/lay.ts Beat.fires), and any piece may throw one (Fires.send); the bots read `fireAsks`, the engine's own rule.
 */
import { PHYS } from './physics.ts';

export type FireKind = 'low' | 'high';
/** one as it is thrown */
export interface FireThrow {
  kind: FireKind;
  /** the line: a floor's top, or a branch's underside (world y), and which side of it the coal runs on (1: on top) */
  y: number; side: 1 | -1;
  /** where it comes out, and where it ends (world x) */
  from: number; to: number;
  /** its pace (px/s), under his run; Easy: FIRE.easy of it */
  speed: number;
  /** it teaches: a touch only bumps him, no heart, on Normal too */
  teach?: true;
  /** after many hits: it leaps over him, and lights his lamp all the same (nobody is held for ever) */
  leaps?: true;
  /** the dark glows so much longer before it comes out (s): one that sets off nearer, so that it is as long in sight */
  wait?: number;
  /** after two hits: it only touches him with its heart (FIRE.soft of its round) */
  soft?: true;
}
/** one as a level lays it: it sets off when he, on that line or off it, comes within `ahead` of where it comes out. Once each time he passes, or again every `again` s while he is near */
export interface FireRow extends Omit<FireThrow, 'side'> { side?: 1 | -1; ahead: number; again?: number }

export const FIRE = {
  r: 15,
  /** a high one's middle over the floor (px): his drawn head is about 85 standing and 60 ducked */
  high: 84,
  /** the dark glows this long before it comes out (s); from the glow to him it is at least `seen` */
  glow: { normal: 0.6, easy: 0.85 }, seen: 1,
  /** Easy's pace, a share: hardly slower. Easy is the longer glow and the bump. (A slow one is HARDER to hop on the spot: it is longer under him. Measured: at 0.8 a quick flick had 4 steps of 30 a second to be in, at 0.95 more than twice that) */
  easy: 0.95,
  /** his body, as drawn: half its width, its top standing, ducked and in the air; and a graze through his fur is no touch (px) */
  half: 20, stand: 84, duck: 60, air: 78, forgive: 6,
  /** ... a low one touches inside this share of its round, and his feet are drawn up under him in the air so far (px): a flick that lifts after 0.1 s clears it (fireLine.test.ts) */
  lowHit: 0.62, tuck: 13, soft: 0.45,
  /** he has ducked for one: he stays down till it is over him, though his thumb has lifted, if it is there within this (s) */
  stays: 1.1,
  /** one that leaps: from so near on (px), so high over its line at the top (px) */
  leapNear: 130, leapUp: { low: 118, high: 52 },
  /** a bump: back from it and up (px/s) */
  bumpX: 170, bumpY: 280,
} as const;

/** his body as fire sees it: middle, feet */
export interface FireHim { x: number; y: number; vx: number; grounded: boolean; ducking?: boolean; hanging?: boolean }
export interface Fire { spec: FireThrow; phase: 'glow' | 'fly' | 'gone'; t: number; x: number; y: number; vx: number; /** it has touched him, or gone by him (he let it) */ hit: boolean; past: boolean }

/** the middle's height of one on this line */
export const fireY = (s: Pick<FireThrow, 'kind' | 'y' | 'side'>): number => s.y - s.side * (s.kind === 'low' ? FIRE.r : FIRE.high);
export const fireSpeed = (s: Pick<FireThrow, 'speed'>, easy: boolean): number => s.speed * (easy ? FIRE.easy : 1);
export const fireGlow = (easy: boolean, s: Pick<FireThrow, 'wait'> = {}): number => (easy ? FIRE.glow.easy : FIRE.glow.normal) + (s.wait ?? 0);
export const newFire = (spec: FireThrow, easy: boolean): Fire => ({ spec, phase: 'glow', t: 0, x: spec.from, y: fireY(spec), vx: Math.sign(spec.to - spec.from) * fireSpeed(spec, easy), hit: false, past: false });

/** the least distance from him it may come out at, so that he has `seen` s though he runs at it (px) */
export const fireRoom = (speed: number, easy: boolean): number => Math.ceil(PHYS.maxRun * fireGlow(easy) + Math.max(0, FIRE.seen - fireGlow(easy)) * (PHYS.maxRun + fireSpeed({ speed }, easy)) + FIRE.r + FIRE.half);

const topOf = (h: FireHim) => (h.hanging ? FIRE.stand : h.grounded ? (h.ducking ? FIRE.duck : FIRE.stand) : FIRE.air);
/** does it touch him, his body here and it at (x, y) */
export function fireTouches(x: number, y: number, h: FireHim, s: Pick<FireThrow, 'kind' | 'soft'> = { kind: 'high' }): boolean {
  const f = FIRE.forgive, r = FIRE.r * (s.kind === 'low' ? FIRE.lowHit : 1) * (s.soft ? FIRE.soft : 1), cx = Math.max(h.x - FIRE.half + f, Math.min(h.x + FIRE.half - f, x)), cy = Math.max(h.y - topOf(h) + f, Math.min(h.y - (h.grounded || h.hanging ? f : FIRE.tuck), y));
  return (x - cx) ** 2 + (y - cy) ** 2 < r * r;
}

/** one step; what happened */
export function stepFire(q: Fire, dt: number, him: FireHim, easy: boolean): 'out' | 'touch' | 'past' | 'end' | null {
  if (q.phase === 'gone') return null;
  q.t += dt;
  if (q.phase === 'glow') { if (q.t < fireGlow(easy, q.spec)) return null; q.phase = 'fly'; q.t = 0; return 'out'; }
  const was = q.x;
  q.x += q.vx * dt;
  if (q.spec.leaps) { const d = Math.abs(q.x - him.x) / FIRE.leapNear; q.y = fireY(q.spec) - (d < 1 ? FIRE.leapUp[q.spec.kind] * Math.cos((d * Math.PI) / 2) ** 0.7 : 0); }
  // (between two steps it never jumps through him)
  if (!q.hit && !q.spec.leaps) for (let i = 1; i <= 3; i++) if (fireTouches(was + ((q.x - was) * i) / 3, q.y, him, q.spec)) { q.hit = true; q.phase = 'gone'; return 'touch'; }
  if (!q.past && (q.x - him.x) * Math.sign(q.vx) > FIRE.r + FIRE.half) { q.past = true; return 'past'; }
  if ((q.x - q.spec.to) * Math.sign(q.vx) >= 0) { q.x = q.spec.to; q.phase = 'gone'; return 'end'; }
  return null;
}

/**
 * WHAT IT ASKS OF HIM, by its own rule (the bots' and the search player's reading, and a line's): a coal in the air that would touch him where he stands within `soon` s: 'hop' for one a hop clears, 'duck' for one that goes
 * over his ducked head, 'round' when it runs on his side of a branch and he hangs under it; null: nothing. `inS`: when it is at him
 */
export function fireAsks(list: readonly Fire[], him: FireHim, soon = 0.6): { act: 'hop' | 'duck' | 'round'; inS: number; fire: Fire } | null {
  let best: { act: 'hop' | 'duck' | 'round'; inS: number; fire: Fire } | null = null;
  for (const q of list) {
    if (q.phase !== 'fly' || q.hit || q.past || q.spec.leaps) continue;
    const close = (q.vx - him.vx) * Math.sign(him.x - q.x), gap = Math.abs(him.x - q.x) - FIRE.r - FIRE.half + FIRE.forgive;
    const inS = gap <= 0 ? 0 : close > 0 ? gap / close : Infinity;
    if (inS > soon || (best && best.inS <= inS)) continue;
    if (!fireTouches(him.x, q.y, { ...him, grounded: true, ducking: false }, q.spec)) continue;
    best = { act: him.hanging ? 'round' : fireTouches(him.x, q.y, { ...him, grounded: true, ducking: true }, q.spec) ? 'hop' : 'duck', inS, fire: q };
  }
  return best;
}

/** what is wrong with a throw or a row, in words */
export function fireFaults(r: FireRow): string[] {
  const out: string[] = [], say = (s: string) => out.push(`fire along the line y ${Math.round(r.y)}, from x ${Math.round(r.from)}: ${s}`);
  if (r.kind !== 'low' && r.kind !== 'high') say(`no such kind '${r.kind}'`);
  if (!(r.speed > 0) || r.speed >= PHYS.maxRun) say(`its pace ${r.speed} is not under his run (${PHYS.maxRun})`);
  if (r.side === -1 && r.kind === 'high') say('a high one runs over a floor, never under a branch');
  if (r.from === r.to) say('it goes nowhere');
  const least = Math.max(fireRoom(r.speed, false), fireRoom(r.speed, true));
  if (r.ahead < least) say(`it comes out ${r.ahead} px from him: ${least} is a second's warning at his run`);
  if (r.again !== undefined && r.again < 1.2) say('again after 1.2 s or more');
  return out;
}
