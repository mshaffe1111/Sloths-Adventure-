/**
 * troop — THE NIGHT MONKEYS PLAY CATCH, AND HE IS THE BALL (8-3 in gray, ENG-W5E): the rule alone, no drawing, no stage.
 *
 * A monkey hangs by its feet from a bough at (x, y), its hands `L` under it. It catches him, and swings him to and fro like a clapper. A flick up and it lets go: he flies off the way his body is
 * going, always as hard (`v`), steeper the later he goes. The next one's hands hang where a throw off the top half of the swing comes to its height: there a little sooner or later lands in the
 * same hands (the reach of a throw hardly changes round its best angle), and a throw off the bottom of the swing goes flat and under them. So it is WHEN, and there is time for it.
 *
 * The other thumb, held to either side, leans the swing wider and the throw harder (`lean` 0..1). Shut eyes don't catch.
 * All in world px and s. Angles: 0 straight down, + to the right.
 */
import { HANG_DROP } from './rope.ts';

export const TROOP = {
  /** from the bough to its hands */
  L: 150,
  /** one swing there and back (s): the same moment comes round again no later than this (the lead: 1.5 is a fault) */
  T: 1.5,
  /** who has fallen once is swung slower, and slower again after the next (times T), all through this climb: a slow thumb needs it (READ-1 and the lead, 12-25: after two it was too late), a quick one never sees it. `misses`: so many wrong flicks before a tug waits longer */
  misses: 2, slow: 1.22, slowest: 1.5, /** and on Easy they swing so much slower from the first */ easy: 1.1,
  /** how wide it swings (rad), and how hard it lets go (px/s): plain, and leaned all the way */
  wide: [1.05, 1.3],
  v: [700, 860],
  /** leaned, she lets go only as hard as is NEEDED (hurl): never softer than `least`, tried in steps of `try` (px/s) */
  least: 600, try: 40,
  /** a friend so far across is a WIDE throw (px), as is any that needs a lean: a flick on the way there waits for its moment, and the first wrong one is not a throw */
  far: 300,
  /** he falls softer in a throw than off a ledge (px/s2): he is to be looked at */
  g: 1500,
  /** it catches him when his hands come this near its own */
  reach: 62,
  /** the first of them reaches this much further for him, from the ground */
  scoop: 118,
  /** a throw still goes the way he was going this long after the swing has turned (share of a swing): the top is where a thumb lets go */
  late: 0.1,
  /** the lean comes on and goes (1/s) */
  leanOn: 2.4, leanOff: 3,
  /** so long after she has scooped him off a bough his thumb is still at the jump that brought him there: no flick (s) */
  jumped: 0.35,
  /** a child's flick is often two (READ-1, measured: 0.3 to 0.7 s apart, on Easy up to 1.25): one that comes so soon after the one that brought him to her, and would throw him to nobody, does nothing (s; ENG-W5F's secondFlick.ts; on Easy 1.3, as 8-7: with 1.15 the slowest double flicks still fell, ENG-BOTS2 12-26) */
  second: 0.75, secondEasy: 1.3,
  /** its hands take him to its own swing this fast (1/s) */
  draw: 9,
  /** the one who is thrown to opens its eyes and holds up its hands this long before the moment (s): a thumb needs it */
  sees: 0.42,
  /** a flick this long (s) before the moment is kept, and it lets go AT the moment (the lead, 12-24: "let the monkey help, not the swing"). Late stays late */
  keeps: 0.35,
  /** a monkey that has just let go does not catch him again for this long (s) */
  after: 0.45,
  /** he comes flying in the way he is to go on: once round over the bough with him first, in this long (s), and on. (Back and then forth he waited 1.7 s for his moment: a fault) */
  whirl: 0.72,
  /** this far under the bough a climb began on he is lost, and set back (px) */
  lost: 330,
  /** the other troop: it has him this long (s) before it throws him back, and he is this long in the air (s) */
  gloats: 0.62, backIn: 0.6, /** and after so many times she laughs too hard to catch him */ tires: 3,
  /** thrown so many times into nothing by the same one, where only a lean gets him on, and never a lean: from then on she leans out for him at once */ twice: 2,
  /** thrown up by her: so long in the air (s), and only who was let go this far out (rad) */
  liftIn: 0.95, high: 0.85,
} as const;

export interface MonkeyRow { x: number; y: number;
  /** its eyes are shut but for `open` s of every `every` s (from `at`): shut eyes don't catch */
  /** where only a lean gets him on: she does it for him no sooner than this (s; TEACH.does) */
  does?: number;
  dozes?: { every: number; open: number; at?: number };
  /** she is the first of A CHAIN (chain.ts): caught by her, he does not fly on till so many more have grabbed on */
  chain?: import('./chain.ts').ChainRow;
  /** who he may go on to from here, so many further in the row (unset: the next). Whoever else is there still catches him, and asks for nothing */
  to?: number[];
  /** fast asleep: it never catches (snoring, in the very place a plain throw comes to) */
  asleep?: true;
  /** of the other troop: it catches him gladly, and throws him BACK to whoever threw him */
  back?: true;
  /** she and the next in the row, a pale one at her own height, catch him at once, one by each paw (tug.ts): he goes on only after so many heaves */
  tug?: number;
  /** (with `back`) the pale one of such a pair: she catches nobody by herself */
  tugs?: true;
  /** (with `back`) who comes to her a second time, thrown high and late, she throws UP: on to a bough whose top is `y`, at `x` */
  lifts?: { x: number; y: number };
  /** it scoops him off the ground */
  first?: true;
  /** (with `first`) on this climb they hold up their hands only this long before the moment (s; unset: TROOP.sees). Who has missed twice gets the long warning again */
  sees?: number;
  /** it doesn't hang and doesn't catch: an old one sits on the bough whose top is `y`, `w` to either side, and waves him in there */
  sits?: number }
/** who it may throw him on to: rows of the troop (unset: the next one) */
export const onward = (rows: readonly MonkeyRow[], i: number): number[] => (rows[i].to ?? [1]).map((k) => i + k).filter((k) => k < rows.length);
/** `words`: a toy's own few, over the monkey who has him then */
export interface TroopRow { /** (in a level) petals on the way of the good throws: whose throw (its place in the row), and how far from her bough. Plain ones, taken as he comes by: no throw knows of them. Where they hang: tools/difficulty/troopPetals.ts */ petals?: ReadonlyArray<readonly [number, number, number]>; /** in a level: whoever is lost over the dark pays a heart for it, once at each bough and never on the first climb */ hearts?: true; /** (in paint) the dark trunks the boughs grow out of: their middle, and the floor they stand on (none: they go on down) */ trunks?: Array<{ x: number; y?: number }>; /** a great shadow goes over this part of the wood (a shape, never explained) as both of a pair shut their eyes: from `at`, every `every`, for `lasts` (s) */ shade?: { x0: number; x1: number; y0: number; y1: number; at: number; every: number; lasts: number }; monkeys: MonkeyRow[]; /** the boughs he may stand on, over the dark. Lost, however it came (a throw, a step off either end), he is set down at once at `at` on the last one he stood on: nothing to fall through, never a climb lost that he had made */
  rests?: Array<{ x0: number; x1: number; y: number; at: number }>; /** in the level: painted (troopPaint.ts), and Dot says the few words, not the picture */ level?: true; /** said over whoever holds him where only his own lean gets him on, and he has not found it */ help?: string; words?: Array<{ at: number; text: string; /** only once the other troop has had him */ robbed?: true }> }
/**
 * The view opened just as far as this box needs, with these two pieces placing the picture themselves (layView): the engine's own framing keeps the box clear of the HUD's band and over the thumbs, which
 * sideways left half the height unused and him a third smaller. `least`: the narrowest the view has been this way up. A box as wide as that opening, and no height, is what PieceHost.frame is given
 */
export function openFor(b: { x0: number; x1: number; y0: number; y1: number; wide?: number }, v: { w: number; h: number }, least: { up: number; side: number }): { x0: number; x1: number; y0: number; y1: number; wide?: number } {
  const way = v.h > v.w ? 'up' as const : 'side' as const, w0 = (least[way] = Math.min(least[way], v.w)), h0 = (w0 * v.h) / v.w, k = Math.max(1, (b.x1 - b.x0 + 16) / w0, (b.y1 - b.y0 + (way === 'up' ? 150 : 24)) / h0), mid = (b.x0 + b.x1) / 2, half = (k * w0 - 88) / 2, y = (b.y0 + b.y1) / 2;
  return { x0: mid - half, x1: mid + half, y0: y - 5, y1: y + 5, wide: b.wide };
}
export interface Fly { x: number; y: number; vx: number; vy: number; /** he falls this fast in it (unset: TROOP.g) */ g?: number }

/** the lean `s` from now, his thumb as it is */
export const leanIn = (lean: number, steer: number, s: number): number => Math.max(0, Math.min(1, lean + (steer ? TROOP.leanOn : -TROOP.leanOff) * s));
/**
 * THE LEAN IS TAUGHT BY HER WHO HAS HIM (W8-PITCH-1 hung 68 s at the first sleeper: the neighbour's rocking was never seen; the lead, 12-24). Where only a leaned throw reaches anybody and he does not
 * lean: she leans over herself, slowly and far, to that side, looking there, comes back and looks at him, once; then the words; and `does` s after she took him she swings him wider by herself, till he
 * flicks or leans. Any lean of his own ends it at once. Once he has got on by leaning she no longer shows him. Whoever has him longer than `fidgets` s grows impatient and gives him a shake (the lead,
 * 12-24: nothing for the thumb never longer than 4 s).
 */
export const TEACH = { far: 1.5, slow: 1.7, times: 1, does: 2.6, fidgets: 2.4 } as const;
/**
 * WHAT IT SOUNDS LIKE: every catch is one soft note (audio.ts playRoadStep), and each further one is the next step up of a scale with no wrong neighbours; so a climb without a miss plays its own tune, and who is
 * thrown back goes down a step. `n`: how many steps up (0 the first); in half tones over middle C.
 */
export const catchNote = (n: number): number => { const k = Math.max(0, Math.min(11, n)); return [0, 2, 4, 7, 9][k % 5] + 12 * Math.floor(k / 5); };
/** a lean let go stays on this long (s): one thumb alone can hold to the side, and then flick */
export const LINGERS = 0.6;
export const eyesOpen = (m: MonkeyRow, t: number): boolean => !m.asleep && (!m.dozes || (((t - (m.dozes.at ?? 0)) % m.dozes.every) + m.dozes.every) % m.dozes.every < m.dozes.open);
/** how far it hangs out at phase `f` (rad; 0 the middle on its way to the right) */
export const hangAt = (f: number, lean: number): number => (TROOP.wide[0] + (TROOP.wide[1] - TROOP.wide[0]) * lean) * Math.sin(f);
/** how far round he is, `u` (0..1) of the way through the whirl: it begins and ends as fast as the swing goes through its middle */
export const whirlAt = (u: number, w: number): number => { const v = TROOP.wide[0] * w * TROOP.whirl; return v * u + (Math.PI * 2 - v) * u * u * (3 - 2 * u); };
export const handsAt = (m: MonkeyRow, a: number): { x: number; y: number } => ({ x: m.x + Math.sin(a) * TROOP.L, y: m.y + Math.cos(a) * TROOP.L });
/** the way he goes if it lets go at phase `f`: 1 right, -1 left (just past the turn, still the way he came) */
export const wayAt = (f: number): 1 | -1 => (Math.cos(f - TROOP.late * Math.PI * 2) >= 0 ? 1 : -1);
/** let go at phase `f`: where his hands are, and how he goes */
export function throwAt(m: { x: number; y: number }, f: number, lean: number, by: { L: number; v: readonly number[] } = TROOP): Fly {
  const a = hangAt(f, lean), d = wayAt(f), h = { x: m.x + Math.sin(a) * by.L, y: m.y + Math.cos(a) * by.L }, v = by.v[0] + (by.v[1] - by.v[0]) * lean;
  return { x: h.x, y: h.y, vx: d * Math.cos(a) * v, vy: -d * Math.sin(a) * v };
}
export function flyStep(q: Fly, dt: number): void { q.vy += (q.g ?? TROOP.g) * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
/** whose hands are near enough to his now (-1 none), by who may */
export function caughtBy(rows: readonly MonkeyRow[], q: { x: number; y: number }, may: (i: number) => boolean): number {
  let best = -1, near: number = TROOP.reach;
  rows.forEach((m, i) => { if (m.sits || m.tugs || !may(i)) return; const d = Math.hypot(q.x - m.x, q.y - (m.y + TROOP.L)); if (d < near) { near = d; best = i; } });
  return best;
}
/** a throw flown out: who catches it and when (s), and where it came highest */
export function flown(rows: readonly MonkeyRow[], from: number, q0: Fly, t: number, secs = 1.6): { by: number; at: number; top: { x: number; y: number }; end: { x: number; y: number } } {
  const q = { ...q0 }, top = { x: q.x, y: q.y }, dt = 1 / 60;
  for (let s = dt; s <= secs; s += dt) {
    flyStep(q, dt);
    if (q.y < top.y) { top.x = q.x; top.y = q.y; }
    const by = caughtBy(rows, q, (i) => i !== from && eyesOpen(rows[i], t + s)), on = q.vy > 0 ? rows.findIndex((m) => m.sits && Math.abs(q.x - m.x) < m.sits - 16 && q.y + HANG_DROP >= m.y && q.y + HANG_DROP - q.vy * dt < m.y) : -1;
    if (on >= 0) return { by: on, at: s, top, end: q };
    if (by >= 0) return { by, at: s, top, end: q };
  }
  return { by: -1, at: secs, top, end: q };
}
/** who can be thrown to from `i` at all, near enough (his whole flight is under 1300 px across): what flown asks of everybody, asked of these alone */
const NEAR = new WeakMap<readonly MonkeyRow[], number[][]>();
function nearTo(rows: readonly MonkeyRow[], i: number): number[] {
  let l = NEAR.get(rows); if (!l) NEAR.set(rows, (l = []));
  return (l[i] ??= rows.flatMap((m, k) => (k !== i && !m.tugs && Math.abs(m.x - rows[i].x) < 1500 + (m.sits ?? 0) && Math.abs(m.y - rows[i].y) < 1700 ? [k] : [])));
}
/** flown's `by` alone, quickly: it is asked many times a step (a test holds the two together) */
export function landsOn(rows: readonly MonkeyRow[], from: number, q0: Fly, t: number, secs = 1.6): number {
  const near = nearTo(rows, from), dt = 1 / 60, g = (q0.g ?? TROOP.g) * dt, r2 = TROOP.reach * TROOP.reach; let { x, y, vx, vy } = q0, low = -Infinity; for (const k of near) low = Math.max(low, rows[k].y + TROOP.L + TROOP.reach);
  for (let s = dt; s <= secs; s += dt) {
    vy += g; x += vx * dt; y += vy * dt; if (vy > 0 && y > low) return -1;
    let best = -1, d2 = r2; if (vy > 0) for (const k of near) { const m = rows[k]; if (m.sits && Math.abs(x - m.x) < m.sits - 16 && y + HANG_DROP >= m.y && y + HANG_DROP - vy * dt < m.y) return k; }
    for (const k of near) { const m = rows[k]; if (m.sits) continue; const dx = x - m.x, dy = y - m.y - TROOP.L, d = dx * dx + dy * dy; if (d < d2 && eyesOpen(m, t + s)) { d2 = d; best = k; } }
    if (best >= 0) return best;
  }
  return -1;
}
/**
 * SHE LETS HIM GO, AS HARD AS IS NEEDED AND NO HARDER (Matt, 12-25: "when you have to do the wider, it just flings them sideways"; the lead's cure). Plain, as ever. Leaned, she would throw him right past a friend who
 * hangs nearer: so of all speeds from his whole lean down to `least` she takes the hardest that lands with a friend further on. If none does, his whole lean. So a lean is never worse than none, whoever comes next.
 */
export function hurl(rows: readonly MonkeyRow[], i: number, f: number, lean: number, t: number): { fly: Fly; by: number } {
  const whole = throwAt(rows[i], f, lean), by = landsOn(rows, i, whole, t); if (lean < 0.02) return { fly: whole, by };
  const on = onward(rows, i), good = (k: number) => k >= 0 && on.includes(k) && !rows[k].back; if (good(by)) return { fly: whole, by };
  const v = TROOP.v[0] + (TROOP.v[1] - TROOP.v[0]) * lean;
  for (let w = v - TROOP.try; ; w -= TROOP.try) { const k = Math.max(w, TROOP.least) / v, q = { x: whole.x, y: whole.y, vx: whole.vx * k, vy: whole.vy * k }, who = landsOn(rows, i, q, t); if (good(who)) return { fly: q, by: who }; if (w <= TROOP.least) return { fly: whole, by }; }
}
/** every moment of one swing (from phase 0) that lands in somebody's hands: [who, from s, to s] */
export function moments(rows: readonly MonkeyRow[], i: number, lean: number): Array<[number, number, number]> {
  const out: Array<[number, number, number]> = [], n = 150;
  for (let k = 0; k < n * 1.5; k++) {
    const s = (k / n) * TROOP.T, by = hurl(rows, i, (k / n) * Math.PI * 2, lean, 0).by, l = out[out.length - 1];
    if (by < 0) continue;
    if (l && l[0] === by && s - l[2] < 0.02) l[2] = s; else out.push([by, s, s]);
  }
  return out;
}
