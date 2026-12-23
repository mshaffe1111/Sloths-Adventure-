/**
 * THE BOTS AND A NIGHT BLOOM (ENG-W8SLEEP; src/game/sleepBloom.ts, run by pieces/sleepPiece.ts): any stage's by its data, one hook in
 * firsttimer.ts pad(). sleepBots.test.ts plants each part off -> RED.
 *   stop   a bloom he has not slept by, on the floor he stands on: he walks to it (back to it if he is a little past) and stands. A new player
 *          (the kid and the child) on an odd seed does not see what the first one is for: he runs past it, and stops the time after he has fallen
 *   off    by it he lets go. The first one takes him LET s, a tier's own guess (the kid's thumb rests on till the bloom has bowed), one he knows only
 *          his reaction; then nothing at all until he sleeps
 *   wake   in the dark he looks for a moment, then his thumb comes down the way he is going, and stays
 *   cross  the places he wakes to are his way: on from one to the next in the row's order, walked where they are level and joined, hopped (a second
 *          jump when the first falls short) where they climb, to the floor by the row's light. Off them, he goes back to the first
 *   back   down in a gap he has no way over yet: he tries the far side for BACK s, as people do, then turns round and climbs out by the near one
 * The waits are GUESSES, no tester stands behind them: nobody but the lead has played a bloom. They say what a wait costs a level, not whether a
 * child finds it. No stage is named here.
 */
import type { Pad } from '../../src/game/realPlay.ts';
import type { SleepPiece } from '../../src/game/pieces/sleepPiece.ts';
import { BOUGH, SLEEP } from '../../src/game/sleepBloom.ts';
import { wayOn } from './wayOn.ts';

export const SLEEP_SKILL = { stop: true, off: true, wake: true, cross: true, back: true };
/** s from standing by his FIRST bloom to both thumbs off (GUESSES) */
export const LET: Record<string, number> = { EXPERT: 0.6, MIDDLE: 1.2, ADULT: 1.6, CHILD: 3, KID: SLEEP.rests + SLEEP.ladder.bow + 1 };
/** he looks at the lights this long before he touches (s), and how far off he sees a bloom on his floor (px); he stands this far before its stem */
const SEE = { dark: 0.7, far: 700, stand: 56 } as const;

/** s he tries at the far side of a gap before he turns round (a GUESS) */
const BACK = 1;

interface Bot {
  sim: { t: number; e: unknown; stage: unknown; p: { x: number; y: number; vx: number; vy: number; grounded: boolean; climbing: boolean }; platforms: ReadonlyArray<{ id: number; x: number; y: number; width: number; broken?: boolean }> };
  seed: number;
  who: { name: string; heed: number; stopReact: number };
}
interface Mind { /** the bloom he stands by, since when */ at: number; since: number; /** blooms slept by */ knows: number; dark: number; /** down in a gap since */ down: number }
interface Place { x0: number; x1: number; y: number }
/** a hop under way: where to, and whether its second jump is spent */
interface Hop { to: Place; air: boolean; second: boolean; n: number }
const hops = new WeakMap<object, Hop>();
const steer = (x: number, px: number, near: number): Pad => (x > px + near ? { right: true } : x < px - near ? { left: true } : {});
/** the places of a row he has woken to, in order, and the floor its light stands over */
function ways(b: Bot, l: SleepPiece['rows'][number]): Place[] {
  const out: Place[] = l.wakes.map((w) => ({ x0: w.x - (w.w ?? BOUGH.w) / 2, x1: w.x + (w.w ?? BOUGH.w) / 2, y: w.y })), g = l.light;
  const end = g && b.sim.platforms.filter((q) => !q.broken && !l.boughs.includes(q.id) && g.x >= q.x && g.x <= q.x + q.width && q.y > g.y).sort((u, v) => u.y - v.y)[0];
  return end ? [...out, { x0: end.x, x1: end.x + end.width, y: end.y }] : out;
}
const on = (q: Place, p: { x: number; y: number }) => Math.abs(q.y - p.y) < 6 && p.x > q.x0 - 22 && p.x < q.x1 + 22;
function hopping(b: Bot): Pad | null {
  const h = hops.get(b), p = b.sim.p;
  if (!h) return null;
  if (p.climbing || (p.grounded && h.air)) { hops.delete(b); return null; }
  if (!p.grounded) h.air = true;
  if (!h.air) return ++h.n % 4 === 0 ? { jump: true, press: true } : { jump: true };
  const m = Math.min(24, (h.to.x1 - h.to.x0) / 3), x = Math.max(h.to.x0 + m, Math.min(h.to.x1 - m, p.x + p.vx * 0.15)), press = !h.second && p.vy > -90 && p.y > h.to.y - 24;
  if (press) h.second = true;
  return { ...steer(x, p.x + p.vx * 0.15, 4), ...(p.vy < 0 || press ? { jump: true } : {}), ...(press ? { press: true } : {}) };
}
/** by a row he has slept by and not yet crossed: his next move along it */
function crossing(b: Bot, l: SleepPiece['rows'][number]): Pad | null {
  const p = b.sim.p, w = ways(b, l), at = w.reduce((v, q, k) => (on(q, p) ? k : v), -1);
  if (at === w.length - 1) return null;
  // (not on them: only from the bloom's own floor, near)
  if (at < 0 && (Math.abs(p.y - l.floor) > 6 || Math.abs(p.x - l.x) > SEE.far)) return null;
  const q = w[at + 1], gap = Math.max(q.x0 - p.x, p.x - q.x1, 0), rise = p.y - q.y, from = at < 0 ? null : w[at];
  if (rise <= 14 && rise > -40 && (at < 0 ? gap < SEE.far : Math.max(q.x0 - from!.x1, from!.x0 - q.x1) < 34)) return steer((q.x0 + q.x1) / 2, p.x, 4);
  if (gap > 60 && at < 0) return steer((q.x0 + q.x1) / 2, p.x, 4);
  if (Math.abs(p.vx) > 60) return {};
  hops.set(b, { to: q, air: false, second: false, n: 0 });
  return { jump: true, press: true };
}
/** down in the gap a row is for: up to the floor he fell from, by whatever stands on that side */
function climbingOut(b: Bot, l: SleepPiece['rows'][number]): Pad {
  const p = b.sim.p, d = l.x < p.x ? -1 : 1, up = b.sim.platforms.filter((q) => !q.broken && q.y < p.y - 14 && q.y > p.y - 170 && q.y >= l.floor - 2 && (d < 0 ? q.x < p.x && q.x + q.width > p.x - 70 : q.x > p.x - 1 && q.x < p.x + 70 || (q.x <= p.x && q.x + q.width > p.x + 70)))
    .sort((u, v) => v.y - u.y)[0];
  if (!up) return d < 0 ? { left: true } : { right: true };
  // (one place of it, the near end: he comes down on it, not over it)
  hops.set(b, { to: d < 0 ? { x0: Math.max(up.x, up.x + up.width - 90), x1: up.x + up.width, y: up.y } : { x0: up.x, x1: Math.min(up.x + up.width, up.x + 90), y: up.y }, air: false, second: false, n: 0 });
  return { jump: true, press: true };
}
const minds = new WeakMap<object, Mind>();

/** a pad, and whether he is keeping still on purpose */
export function sleepBotStep(bot: unknown): { pad: Pad; wait: boolean } | null {
  const b = bot as Bot, piece = (b.sim.e as { pieces?: ReadonlyArray<{ kind: string }> }).pieces?.find((q) => q.kind === 'sleep') as SleepPiece | undefined;
  if (!piece) return null;
  const p = b.sim.p, t = b.sim.t, glass = (b.sim.e as { input: { touchesDown: number } }).input;
  let m = minds.get(b);
  if (!m) minds.set(b, (m = { at: -1, since: 0, knows: 0, dark: -1, down: -1 }));
  const way = wayOn(b.sim as never), go: Pad = way > 0 ? { right: true } : { left: true };
  const has = piece.runs.findIndex((r) => r.phase === 'asleep' || r.phase === 'joining');
  if (has >= 0) {
    glass.touchesDown = 0;
    if (m.dark < 0) { m.dark = t; m.knows++; }
    // (his thumb stays down from here: one touch, the lights join under it, and he walks on as he wakes)
    return { pad: SLEEP_SKILL.wake && t - m.dark > SEE.dark + b.who.heed * 0.5 ? go : {}, wait: true };
  }
  m.dark = -1;
  const under = piece.rows.findIndex((l) => l.light && p.y > l.floor + 40 && (p.x - l.x) * (p.x - l.light.x) < 0);
  const hop = hopping(b);
  if (hop) return { pad: hop, wait: false };
  if (under < 0) m.down = -1;
  else if (SLEEP_SKILL.back && p.grounded) {
    if (m.down < 0) m.down = t;
    if (t - m.down > BACK) return { pad: climbingOut(b, piece.rows[under]), wait: false };
  }
  if (SLEEP_SKILL.cross) {
    // (the row he is on or by, the last he slept by; one he has crossed is behind him)
    if (p.grounded) for (let k = piece.rows.length - 1; k >= 0; k--) if (piece.runs[k].phase === 'done') { const c = crossing(b, piece.rows[k]); if (c) return { pad: c, wait: false }; }
  }
  if (!SLEEP_SKILL.stop || !p.grounded || p.climbing) { glass.touchesDown = 0; return null; }
  const here = b.sim.platforms.filter((q) => !q.broken && Math.abs(q.y - p.y) < 6);
  /** one floor from him to it, no gap a walk would fall in */
  const joined = (x: number) => { const x0 = Math.min(p.x, x), x1 = Math.max(p.x, x); let at = x0; for (const q of [...here].sort((u, v) => u.x - v.x)) if (q.x <= at + 30 && q.x + q.width > at) at = q.x + q.width; return at >= x1; };
  const i = piece.rows.findIndex((l, k) => piece.runs[k].phase === 'awake' && Math.abs(l.floor - p.y) < 6 && Math.abs(l.x - p.x) < SEE.far && joined(l.x));
  if (i < 0) { m.at = -1; glass.touchesDown = 0; return null; }
  const fresh = b.who.name === 'KID' || b.who.name === 'CHILD';
  if (fresh && b.seed % 2 === 1 && m.knows === 0 && piece.runs[i].falls === 0) return null;
  const x = piece.rows[i].x - way * SEE.stand;
  if (m.at !== i) {
    if (Math.abs(x - p.x) > 14) return { pad: x > p.x ? { right: true } : { left: true }, wait: false };
    m.at = i; m.since = t;
  }
  if (Math.abs(piece.rows[i].x - p.x) > SLEEP.near - 8) { m.at = -1; return { pad: {}, wait: true }; }
  // (his thumb still lies on the glass: he stands, and it rests)
  const let_ = m.knows ? b.who.stopReact + b.who.heed * 0.3 : LET[b.who.name] ?? LET.ADULT;
  glass.touchesDown = !SLEEP_SKILL.off || t - m.since < let_ ? 1 : 0;
  return { pad: {}, wait: true };
}
