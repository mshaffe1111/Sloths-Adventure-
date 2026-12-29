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
  /** one of a row, over and under by turns: a tap about the next is always kept till this one is by (the row itself is what a blind thumb cannot meet) */
  row?: true;
  /** the first of a kind, or one asked again: who has turned out of its way is not brought back into it by a second tap (FIRE.keeps) */
  minds?: true;
  /** the dark glows so much longer before it comes out (s): one that sets off nearer, so that it is as long in sight */
  wait?: number;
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
  lowHit: 0.62, tuck: 13,
  /** he has ducked for one: he stays down till it is over him, though his thumb has lifted, if it is there within this (s) */
  stays: 1.1,
  /** ... and when a thumb has pulled him down (pullThumb.ts), from the first glow of it on, his thumb steering or not (s) */
  pulled: 2.4,
  /** ONE THAT LEAPS OVER HIM (help) IS SEEN TO BE HELP (the lead, 12-27): from so near on (px) it goes up, this high over the ground he stood on (px), well over the top of his highest hop (his feet 98 up, his head 78 over them),
   *  and never nearer over his head, wherever he is, than this (px); so fast up and down (px/s). Till it is that high it does not come in over him: nothing ever flies through him */
  leapNear: 250, leapTop: 236, leapOver: 24, leapUp: 1000,
  /** WHO SEES IT ITSELF, AND NOT ITS GLOW, HAS A CHANCE TOO (the lead, 12-28; he reacts in 0.35 s, and his tap lies there 0.2): where he runs to meet them they glow no longer than till one would be at him in so long, at his pace now (s); it has glowed so long at the least (s). Who is nearer than that by so much already has the whole glow: it is never thrown at him early */
  clear: 0.8, gleam: 0.1, near: 0.15,
  /** THE PRESS WINS (Matt, 12-28): a finger already on the glass as one is at him, whose tap or swipe over or under the branch is not yet known, has so much longer (s); if it comes, that one goes by him */
  late: { normal: 0.1, easy: 0.15, /** ... and as long as that finger may still be a tap (branchThumb.ts `waits`), never longer than this */ lies: 0.3, /** he has left the ground for it so lately (s), and is not clear of it yet */ hop: 0.14 },
  /** one would be at him within this (s): a thumb pressed and held is then a tap (branchThumb.ts `holds`) */
  hot: 1.1, /** STAR AND EMBER ASK THE SAME ANSWER (READ-1 and the lead, 12-28: who tapped at the star went under, tapped again at the ember, and met it on top): he has turned out of the way of one, and it is at him within this (s): a tap that would bring him back into it is kept till it has gone by, and then he goes. So it is where he meets her, and where one has just had him (`minds`), and everywhere for a tap that is about the next one, on his own side */ keeps: 2.4, /** ... but WHO TAPS BLINDLY PAYS, as ever: nothing is kept from a thumb that has turned him three times in so long (s) */ hasty: 1.4, /** ... or that so lately (s) has turned him into the way of one, with none coming on the side he left */ wrong: 20,
  /** ... and so far before the branch it comes along (px) a tap is already about it, and he goes under as he comes to it (clawRoot.ts `later`) */ before: 420,
  /** a bump: back from it and up (px/s) */
  bumpX: 170, bumpY: 280,
} as const;

/** his body as fire sees it: middle, feet */
export interface FireHim { x: number; y: number; vx: number; grounded: boolean; ducking?: boolean; hanging?: boolean }
export interface Fire { spec: FireThrow; phase: 'glow' | 'fly' | 'gone'; t: number; x: number; y: number; vx: number; /** it has touched him, or gone by him (he let it) */ hit: boolean; past: boolean; /** it was at him with a press on its way: so long ago (s); Infinity: the press came */ late?: number; /** ... and it is a duck or a hop it waits for (pullThumb.ts), not a turn round a branch */ pulls?: boolean; /** he has turned out of its way since it began to glow */ answered?: true }

/** the middle's height of one on this line */
export const fireY = (s: Pick<FireThrow, 'kind' | 'y' | 'side'>): number => s.y - s.side * (s.kind === 'low' ? FIRE.r : FIRE.high);
export const fireSpeed = (s: Pick<FireThrow, 'speed'>, easy: boolean): number => s.speed * (easy ? FIRE.easy : 1);
export const fireGlow = (easy: boolean, s: Pick<FireThrow, 'wait'> = {}): number => (easy ? FIRE.glow.easy : FIRE.glow.normal) + (s.wait ?? 0);
export const newFire = (spec: FireThrow, easy: boolean): Fire => ({ spec, phase: 'glow', t: 0, x: spec.from, y: fireY(spec), vx: Math.sign(spec.to - spec.from) * fireSpeed(spec, easy), hit: false, past: false });

/** the least distance from him it may come out at, so that he has `seen` s though he runs at it (px) */
export const fireRoom = (speed: number, easy: boolean): number => Math.ceil(PHYS.maxRun * fireGlow(easy) + Math.max(0, FIRE.seen - fireGlow(easy)) * (PHYS.maxRun + fireSpeed({ speed }, easy)) + FIRE.r + FIRE.half);

const topOf = (h: FireHim) => (h.hanging ? FIRE.stand : h.grounded ? (h.ducking ? FIRE.duck : FIRE.stand) : FIRE.air);
/** does it touch him, his body here and it at (x, y) */
export function fireTouches(x: number, y: number, h: FireHim, s: Pick<FireThrow, 'kind'> = { kind: 'high' }): boolean {
  const f = FIRE.forgive, r = FIRE.r * (s.kind === 'low' ? FIRE.lowHit : 1), cx = Math.max(h.x - FIRE.half + f, Math.min(h.x + FIRE.half - f, x)), cy = Math.max(h.y - topOf(h) + f, Math.min(h.y - (h.grounded || h.hanging ? f : FIRE.tuck), y));
  return (x - cx) ** 2 + (y - cy) ** 2 < r * r;
}

/** over him it is this high at the least (world y): clear of his head wherever that is now */
const clearOf = (h: FireHim) => h.y - FIRE.stand - FIRE.r - FIRE.leapOver;
/** one step of one that leaps over him: up first, then over, then down again to its line */
function leaps(q: Fire, dt: number, him: FireHim) {
  const line = fireY(q.spec), way = Math.sign(q.vx), wide = FIRE.r + FIRE.half + 14, to = q.x + q.vx * dt, d = Math.abs(to - him.x) / FIRE.leapNear, up = Math.min(q.spec.y - FIRE.leapTop, clearOf(him)), want = d < 1 ? line + (up - line) * Math.cos((d * Math.PI) / 2) ** 0.6 : line, near = Math.abs(to - him.x) < wide;
  // (he comes up under it, off a stone: it gives way at once)
  const goes = near || (him.x - to) * way > 0 && Math.abs(to - him.x) < wide + 70 ? Math.min(want, up) : want;
  q.y += Math.max(-FIRE.leapUp * dt, Math.min(FIRE.leapUp * dt, goes - q.y));
  if (near && q.y > clearOf(him)) { if (Math.abs(q.x - him.x) < wide) q.y = clearOf(him); else return; }
  q.x = to;
}
/** one step; what happened */
export function stepFire(q: Fire, dt: number, him: FireHim, easy: boolean): 'out' | 'touch' | 'past' | 'end' | null {
  if (q.phase === 'gone') return null;
  q.t += dt;
  if (q.phase === 'glow') { if (q.t < fireGlow(easy, q.spec)) return null; q.phase = 'fly'; q.t = 0; return 'out'; }
  const was = q.x;
  if (q.spec.leaps) leaps(q, dt, him); else q.x += q.vx * dt;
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
export function fireAsks(list: readonly Fire[], him: FireHim, soon = 0.6, /** those that only glow yet are asked too: is it Easy? */ glows?: boolean): { act: 'hop' | 'duck' | 'round'; inS: number; fire: Fire } | null {
  let best: { act: 'hop' | 'duck' | 'round'; inS: number; fire: Fire } | null = null;
  for (const q of list) {
    if ((q.phase !== 'fly' && (q.phase !== 'glow' || glows === undefined)) || q.hit || q.past || q.spec.leaps) continue;
    const waits = q.phase === 'glow' ? Math.max(0, fireGlow(!!glows, q.spec) - q.t) : 0, close = (q.vx - him.vx) * Math.sign(him.x - q.x), gap = Math.abs(him.x - q.x) - FIRE.r - FIRE.half + FIRE.forgive;
    const inS = waits + (gap <= 0 ? 0 : close > 0 ? gap / close : Infinity);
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
