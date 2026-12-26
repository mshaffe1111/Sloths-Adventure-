/**
 * twoWays — YOU GO ONE WAY, HE GOES THE OTHER (ENG-W6MUD; SCOUT-W7's plan for 7-8, reference/design/v2/w7-toys.md, on Castlevania III's two ways up one tower). A tower cut open,
 * a thick wall down it, Pokey on one side and the stone sentry (sentryMan.ts) on the other. Two sentences, and they hold on every storey:
 *
 *   KNOCK ON THE WALL, and a breath later he pushes a stone through: Pokey's step up.
 *   TREAD ON A FACE, and a breath later his floor goes up: his step up. So Pokey always fetches his friend after him.
 *
 * A knock, or a tread, before he is there is KEPT: he answers as soon as he has arrived. That is all a grown-up can gain here.
 *
 * NOBODY IS EVER STRANDED. He waits for ever, sitting. A stone stays out for a while, never goes while Pokey is on it, and comes again for another knock; and once he has gone
 * up from a storey, its stone comes out and stays: whoever falls back below him finds the way open. A cracked tile is whole again a little after it went. The
 * window they change sides through shuts only with each of them on his new side.
 *
 * The rule alone, plain and pure: pieces/waysPiece.ts runs it on a stage and draws it. It names no stage and no x.
 */
import { breathNow } from './faceStone.ts';
import { SENTRY } from './sentryMan.ts';
import type { Platform } from './types.ts';

export const WAYS = {
  /** his floor going up (px/s): a storey in 0.6 s, so that a child who watches him come waits under 4 s in all, on Easy too */
  lift: 400,
  /** and he is up at most so long after the tread (s): on Easy, where the breath is longer, his floor goes that much before the breath is over. Not off a face to be held in the wind */
  up: 2.7,
  /** a stone: how thick (px), how long it takes to come or go, how long it stays out (s) */
  thick: 30, slide: 0.4, out: 4,
  /** his spear against the stone: he stands this near the wall for it (px), and is at it so long before it moves (s) */
  reach: 24, push: 0.15,
  /** Pokey at a spot: this near it (px); he knocks again only after he has been this far from it (px) */
  spot: 34, away: 40,
  /** he has walked into the last door: this near its middle (px) */ walks: 44,
  /** at the top he looks down so long (s), and the door goes in so long after the moss is up, in so long (s) */ down: 1.1, door: 0.5, inward: 0.7,
  /** awake at the foot he looks at Pokey so long before he goes (s); asked for something already, only so long, and he hurries */ looks: 0.8, looked: 0.3,
  /** side by side on the last stretch: his floor comes after Pokey, the faster the further it has to go (of the way a second), and at least so fast (px/s) */ after: 4, least: 60,
  /** he looks to where he was knocked for, down or up, so long (s) */ hark: 0.7,
  /** a stone at the end of his climb waits so long past the breath till he can see it (s) */ unseen: 1.5,
  /** a cracked tile holds so long from his first foot on it, and is whole again so long after it went (s) */
  crack: 1.1, whole: 2.5,
  /** how long he takes to show it once, before he waves (s), and his wave (s): showNow */
  shows: 1.5, waves: 1.1,
  /** he has had nothing to do for so long: he sits down (s) */
  sits: 1.6,
} as const;

/** a place of his: the middle of his floor there (feet). `wall`: the x of the wall he pushes at from it */
export interface StandRow { id: string; x: number; floor: number; wall: number }
/** one of his floors, from x0 to x1: it goes up through these stands, in this order. `sill`: it stays part of Pokey's way till it goes */
export interface LiftRow { id: string; x0: number; x1: number; through: readonly string[] }
/** a stone Pokey calls: knocked on at `spot` (his feet; `looks`: the way he faces the wall), pushed out by him standing at `by`. `from`: the side it comes out of */
export interface StoneRow { id: string; x0: number; x1: number; y: number; from: 'left' | 'right'; spot: { x: number; floor: number; looks: 1 | -1 }; by: string; /** called from further down than one hop up to it: other steps lead there, and he is under way when it comes (7-8's storey 9, DIRECT-68) */ ahead?: true;
  /** he knocks at the foot of a small climb of his own, and this comes out at its end (the lead, 12-23): the breath his friend works in is his climb. It does not come before it is in the picture (but
   *  `WAYS.unseen` later at the latest), and as long as he is on the climb it stays out, however slow he is; at its foot again its time runs on. Its rows are as for `ahead` */ climb?: true }
/** as he has changed sides here, his floor takes him up by itself */
const rises = (c: ChangeRow): boolean => c.foot === 'up' || !!c.up;
/** a face on a floor: trodden on, it sends him up from stand `by` to the next. `hold`: only if Pokey stays on it for all of the breath */
export interface TreadRow { id: string; x0: number; x1: number; floor: number; by: string; hold?: true }
/** they change sides: once Pokey is through the window (past `past`, on the side `side` of it, at this floor) he walks from one stand to the other */
export interface ChangeRow { from: string; to: string; past: number; side: 1 | -1; floor: number;
  /** the window they went through, from its top `y` down to the floor: it shuts once each is on his new side, never on Pokey, and stays shut */ shut?: { x0: number; x1: number; y: number };
  /** THE FOOT: this one he does by himself, as soon as he is awake and has seen Pokey: his own low door through the wall. Pokey is too tall for it: to him it is shut from the start. 'up': and as he is in, his floor takes him up to his next stand by itself: the first thing Pokey sees of it */ foot?: true | 'up';
  /** as he is through, his floor takes him up to his next stand by itself, and no face is trodden on for it: the place behind this window asks one thing of Pokey, not two (DIRECT-56) */ up?: true }
/** wind over a floor: whoever stands in it is carried off so fast (px/s), no further than the box's own end. In the air it does nothing, and to the sentry it does nothing */
export interface WindRow { x0: number; x1: number; floor: number; high: number; dir: 1 | -1; speed: number }
export interface CrackRow { x0: number; x1: number; y: number }
export interface WaysRow {
  id: string;
  /** what the picture holds, from side to side; the tower's foot and its top */
  x0: number; x1: number; foot: number; top: number;
  stands: readonly StandRow[]; lifts: readonly LiftRow[]; stones: readonly StoneRow[]; treads: readonly TreadRow[]; changes: readonly ChangeRow[]; cracks: readonly CrackRow[];
  /** where he waits at the foot, and the stand that ends it: Pokey beside him there (this near, px), and a breath later his moss goes up */
  starts: string; /** he sleeps there, standing, till Pokey knocks: on him, or on any wall in his reach (what he was asked for is kept). 'unthanked': only if Pokey was not thanked in 7-5 (friendThanked.ts); whoever was finds him awake, his eyes on him */ asleep?: true | 'unthanked'; ends: { stand: string; near: number; door?: EndDoor;
    /** SIDE BY SIDE (SCOUT-W7's plan): on the ride up to it his floor is never higher than Pokey has stood: they go up the last stretch together, and he looks across at him */ abreast?: true };
  winds?: readonly WindRow[];
  /** the flags on the way: whoever comes back at this floor finds his friend at this stand, awake, and all under them as they had left it (DIRECT-68: he was at the foot again, and Pokey halfway up) */
  rests?: ReadonlyArray<{ floor: number; at: string }>;
  /** (ENG-W6LEAF) what there is to see on the way, one thing in a storey: only pictures in the wall or on it, no floor and no sign. `flag` (tied at x, y; `dir`: the way the wind blows it), `nest` in its niche
   *  (the middle of its foot), `crack` with the evening behind it (its middle), `marks` scratched into the wall, going up to the right (the first one's foot) */
  sights?: Array<{ what: 'flag' | 'nest' | 'crack' | 'marks'; x: number; y: number; dir?: 1 | -1 }>;
  /** the dark inside: a picture, and never over him */
  dark?: { x0: number; x1: number; y0: number; y1: number };
}
/** THE TOP (SCOUT-W7's plan, the lead: nobody says a word there): as the two of them stand side by side Pokey looks down over the edge, on side `edge`, once; he turns to tell somebody, and somebody is there;
 *  as the breath is over his friend's moss goes up, and the door behind them, its middle at `x`, goes IN. The level is over as Pokey walks into it (a level that `endsSelf`) */
export interface EndDoor { x: number; edge: 1 | -1 }
/** with the stage's own floors for its lifts, stones and tiles (ids) */
export interface WaysLaid extends WaysRow { liftIds: number[]; stoneIds: number[]; crackIds: number[]; shutIds: number[] }

export type WaysEvent = 'knock' | 'kept' | 'pushes' | 'out' | 'in' | 'for good' | 'tread' | 'left it' | 'lifts' | 'waits' | 'there' | 'changes' | 'shut' | 'cracks' | 'gone' | 'whole' | 'sits' | 'both up' | 'hears' | 'wakes' | 'looks down' | 'turns' | 'door' | 'you first';
type Doing = 'sleeps' | 'waits' | 'pushes' | 'back' | 'rides' | 'changes';
export interface WaysRun {
  t: number;
  /** him: his stand, what he does, since when; `x`, `y` his feet */
  at: string; doing: Doing; since: number; x: number; y: number; face: 1 | -1; idle: number; gone: number; going: boolean;
  /** each stone: how far out (0..1), out since (s of its stay), a knock on it (s since, NaN none), whether it came before he could answer, for good */
  stones: Array<{ out: number; stay: number; heard: number; kept: boolean; pushed: boolean; good: boolean }>;
  /** the stone he is pushing now, -1 none */
  push: number;
  /** each face: s since it was trodden on (NaN: shut), its eyes (0..1), whether he may knock or tread again */
  treads: Array<{ heard: number; eyes: number; done: boolean; on: boolean }>;
  /** Pokey has gone far enough from each spot to knock again */
  away: boolean[];
  liftY: number[]; cracks: Array<{ t: number; gone: number }>;
  /** each window: how far shut (0..1) */
  shut: number[];
  /** which face in the wind Pokey was blown off (-1 none), and how long his friend has been showing him how it is done (s; NaN: not now) */
  slid: number; shows: number;
  /** the highest place Pokey has stood on since his friend's last ride began (y; Infinity: none yet) */ stood: number;
  /** he has heard the knock that wakes him, so long ago (s; NaN: he sleeps, or never slept); his eyes (0..1); he has seen Pokey, awake at the foot, so long (s) */
  woken: number; eyes: number; seen: number;
  /** he was knocked for from a floor he is not on yet, and only this face would send him there: it stirs, and he looks up (-1: none) */ first: number;
  /** `end`: they stand side by side so long (s); `inward`: how far the last door has gone in (0..1); `over`: he has walked into it */
  end: number; ended: boolean; after: number; inward: number; over: boolean;
}
const stand = (r: WaysRow, id: string): StandRow => r.stands.find((q) => q.id === id)!;
const rank = (r: WaysRow, id: string): number => r.stands.findIndex((q) => q.id === id);

export function newWays(r: WaysRow): WaysRun {
  const s = stand(r, r.starts);
  return { t: 0, at: s.id, doing: r.asleep ? 'sleeps' : 'waits', since: 0, woken: NaN, eyes: r.asleep ? 0 : 1, seen: 0, x: s.x, y: s.floor, face: s.wall < s.x ? -1 : 1, idle: 0, gone: 0, going: false, stones: r.stones.map(() => ({ out: 0, stay: 0, heard: NaN, kept: false, pushed: false, good: false })), push: -1,
    treads: r.treads.map(() => ({ heard: NaN, eyes: 0, done: false, on: false })), away: r.stones.map(() => true), liftY: r.lifts.map((l) => stand(r, l.through[0]).floor), cracks: r.cracks.map(() => ({ t: NaN, gone: 0 })), shut: r.changes.map(() => 0), slid: -1, shows: NaN, stood: Infinity, end: NaN, ended: false, after: 0, inward: 0, over: false, first: -1 };
}
/** the slot a stone will come out of, lit from the knock till the stone moves: 0 dark, then at once half, whole as the breath ends (a knock that is kept: half, till he has come) */
export const slotLit = (s: WaysRun, i: number, easy: boolean): number => { const q = s.stones[i]; return Number.isNaN(q.heard) ? 0 : 0.5 + 0.5 * (q.kept ? 0 : Math.min(1, q.heard / breathNow(easy))); };
/** the run as it stands when Pokey comes back at this floor: his friend at the flag's stand, the stones under it out for good, the faces done, the windows shut (DIRECT-68) */
export function restWays(r: WaysRow, y: number): WaysRun {
  const s = newWays(r), q = r.rests?.find((k) => Math.abs(k.floor - y) < 40);
  if (!q) return s;
  const n = rank(r, q.at), here = stand(r, q.at);
  Object.assign(s, { at: q.at, doing: r.changes.some((c) => c.to === q.at && rises(c)) ? 'rides' : 'waits', eyes: 1, x: here.x, y: here.floor, face: here.wall < here.x ? -1 : 1 });
  r.stones.forEach((k, i) => { if (rank(r, k.by) < n) Object.assign(s.stones[i], { out: 1, good: true }); });
  r.treads.forEach((k, i) => { if (rank(r, k.by) < n) s.treads[i].done = true; });
  r.changes.forEach((c, i) => { if (c.shut && rank(r, c.to) <= n) s.shut[i] = 1; });
  r.lifts.forEach((l, i) => { const k = l.through.indexOf(q.at); s.liftY[i] = stand(r, k >= 0 ? l.through[k] : rank(r, l.through[0]) < n ? l.through.at(-1)! : l.through[0]).floor; });
  return s;
}
/** a stone holds him from the time it is half out */
export const stoneHolds = (s: WaysRun, i: number): boolean => s.stones[i].out >= 0.5;
export const shutHolds = (s: WaysRun, i: number, r?: WaysRow): boolean => s.shut[i] > 0 || !!r?.changes[i].foot;
export const crackHolds = (s: WaysRun, i: number): boolean => !s.cracks[i].gone;

export interface Him { x: number; y: number; grounded: boolean; facing: number;
  /** he walks against a wall, or taps, this step */ pushes: boolean; taps: boolean;
  /** what he stands on: a stone, or a cracked tile (its number; -1 none) */ stone: number; crack: number;
  /** the picture's upper edge (px; unset: it sees all) */ sees?: number }
/** Pokey has knocked for him, and he has not answered yet */
const wanted = (s: WaysRun): boolean => s.stones.some((q) => !Number.isNaN(q.heard));
/** where he looks: 1 down at a knock from under him, -1 up to one over him, or to where he is wanted and cannot go yet; 0 before him */
export function harks(r: WaysRow, s: WaysRun): -1 | 0 | 1 {
  if (s.doing !== 'waits') return 0;
  const k = s.stones.findIndex((q) => q.heard >= 0 && q.heard < WAYS.hark); if (k >= 0) { const d = r.stones[k].spot.floor - s.y; return d > 60 ? 1 : d < -60 ? -1 : 0; }
  return s.first >= 0 ? -1 : 0;
}
/** the top's moment: he stands, and looks down over the edge, then round to his friend; null: his thumbs are his own */
export const atTop = (r: WaysRow, s: WaysRun): 'down' | 'friend' | null => (!r.ends.door || s.ended || !(s.end >= 0) ? null : s.end < WAYS.down ? 'down' : 'friend');
/** he is up on a stone's small climb: over the floor he knocked on, and not yet past the stone */
export const climbing = (q: StoneRow, him: Pick<Him, 'y'>): boolean => him.y < q.spot.floor - 24 && him.y > q.y - 220;

/** the spot he could knock at from here, or -1 */
export function spotNear(r: WaysRow, him: Pick<Him, 'x' | 'y' | 'facing'>): number {
  return r.stones.findIndex((q) => Math.abs(q.spot.x - him.x) <= WAYS.spot && Math.abs(q.spot.floor - him.y) < 24 && him.facing === q.spot.looks);
}

/** a face trodden on sends his floor up so long after (s); its eyes open over that time */
export const floorGoes = (r: WaysRow, i: number, easy: boolean): number => {
  const q = r.treads[i], l = r.lifts.find((k) => k.through.slice(0, -1).includes(q.by))!, a = stand(r, q.by), b = stand(r, l.through[l.through.indexOf(q.by) + 1]);
  return q.hold ? breathNow(easy) : Math.min(breathNow(easy), WAYS.up - (a.floor - b.floor) / WAYS.lift);
};

/** how fast the wind carries somebody who stands here (px/s, its sign the way) */
export function windOn(r: WaysRow, x: number, y: number, grounded: boolean): number {
  const w = grounded ? r.winds?.find((q) => x > q.x0 && x < q.x1 && Math.abs(y - q.floor) < 12) : undefined;
  return !w || (w.dir < 0 ? x <= w.x0 + 30 : x >= w.x1 - 30) ? 0 : w.dir * w.speed;
}

/** the wind he is in, standing or in the air (it bends him; whom it carries off: windOn) */
export const inWind = (r: WaysRow, x: number, y: number): WindRow | undefined => r.winds?.find((q) => x > q.x0 && x < q.x1 && y < q.floor + 12 && y > q.floor - q.high);

/** the way the wind comes FROM on a face's floor: into it he leans, and into it the face looks (0: no wind there) */
export const windOf = (r: WaysRow, q: TreadRow): 1 | -1 => { const w = r.winds?.find((k) => Math.abs(k.floor - q.floor) < 12 && k.x0 < q.x1 && k.x1 > q.x0); return w ? (-w.dir as 1 | -1) : 1; };
/** his friend showing him: how far he leans into the wind, and how far his arm is up, waving (0..1 each) */
export function showNow(s: Pick<WaysRun, 'shows'>): { leans: number; waves: number } {
  if (Number.isNaN(s.shows)) return { leans: 0, waves: 0 };
  const t = s.shows % (WAYS.shows + WAYS.waves), ease = (u: number) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); }, hill = (u: number, n: number) => ease(u / 0.22) * ease((n - u) / 0.22);
  return t < WAYS.shows ? { leans: hill(t, WAYS.shows), waves: 0 } : { leans: 0, waves: hill(t - WAYS.shows, WAYS.waves) };
}

/** one step of all of it */
export function stepWays(r: WaysRow, s: WaysRun, dt: number, him: Him, easy: boolean, say: (w: WaysEvent, id: string) => void): void {
  const breath = breathNow(easy), here = stand(r, s.at);
  s.t += dt;
  // ── Pokey: he knocks
  r.stones.forEach((q, i) => { if (Math.abs(q.spot.x - him.x) > WAYS.spot + WAYS.away || Math.abs(q.spot.floor - him.y) > 60) s.away[i] = true; });
  const k = him.grounded && (him.pushes || him.taps) ? spotNear(r, him) : -1;
  if (k >= 0 && (him.taps || s.away[k])) {
    s.away[k] = false;
    const q = s.stones[k];
    // (one that is out, or thinking about it, has heard him: another knock only keeps it out the longer. One on its way back in has not: ENG-BOTS2)
    if (q.good || q.heard >= 0 || s.push === k) { /* nothing new */ } else if (q.out > 0 && q.pushed) { q.stay = 0; say('knock', r.stones[k].id); } else { q.heard = 0; q.pushed = false; q.kept = s.at !== r.stones[k].by || s.doing === 'rides' || s.doing === 'changes' || s.doing === 'sleeps'; say('knock', r.stones[k].id); if (q.kept) say('kept', r.stones[k].id); }
  }
  // ── he treads on a face
  r.treads.forEach((q, i) => {
    const f = s.treads[i], on = him.grounded && him.x > q.x0 - 14 && him.x < q.x1 + 14 && Math.abs(him.y - q.floor) < 12;
    if (!f.done && on && Number.isNaN(f.heard)) { f.heard = 0; say('tread', q.id); } else if (!Number.isNaN(f.heard)) f.heard += dt;
    if (q.hold && !f.done && !Number.isNaN(f.heard) && f.heard < breath && !on) { f.heard = NaN; s.slid = i; say('left it', q.id); }
    f.on = on;
    const want = Number.isNaN(f.heard) || f.done ? 0 : Math.min(1, f.heard / floorGoes(r, i, easy)) ** 2;
    f.eyes += Math.sign(want - f.eyes) * Math.min(Math.abs(want - f.eyes), dt * 2.5);
  });
  // ── the stones
  s.stones.forEach((q, i) => {
    const row = r.stones[i];
    if (!Number.isNaN(q.heard)) q.heard += dt;
    // (from the moment he goes up from there)
    if (!q.good && (rank(r, s.at) > rank(r, row.by) || (s.at === row.by && s.doing === 'rides'))) { q.good = true; q.heard = NaN; say('for good', row.id); }
    const was = q.out;
    if (q.good || q.pushed) q.out = Math.min(1, q.out + dt / WAYS.slide);
    else if (q.out > 0) q.out = Math.max(0, q.out - dt / WAYS.slide);
    if (q.pushed && !q.good && q.out >= 1) { if (him.stone !== i && !(row.climb && climbing(row, him))) q.stay += dt; if (q.stay > WAYS.out && him.stone !== i) { q.pushed = false; say('in', row.id); } }
    if (was < 1 && q.out >= 1) say('out', row.id);
  });
  // ── he
  const near = here.wall + Math.sign(here.x - here.wall) * WAYS.reach, walkTo = Math.abs(here.x - near) / SENTRY.walk;
  const to = (x: number) => { const d = x - s.x, n = Math.min(Math.abs(d), (s.doing === 'changes' && s.at === r.starts && wanted(s) ? SENTRY.hurry : SENTRY.walk) * dt); if (d) s.face = Math.sign(d) as 1 | -1; s.x += n * Math.sign(d); s.gone += n; s.going = n > 0; return Math.abs(x - s.x) < 0.5; };
  const go = (d: Doing) => { s.doing = d; s.since = s.t; };
  s.going = false;
  // (asleep at the foot: a knock on him, as on any of them, or on the wall beside him; a breath, his eyes open, and he is off)
  if (s.doing === 'sleeps') {
    if (Number.isNaN(s.woken)) { if ((k >= 0 && him.pushes) || (him.taps && (k >= 0 || (Math.abs(him.y - s.y) < 40 && (s.x - him.x) * him.facing > -20 && Math.abs(s.x - him.x) < SENTRY.knock)))) { s.woken = 0; say('hears', s.at); } } else s.woken += dt;
    const open = s.woken - breath; if (open >= 0 && open < dt) { say('wakes', s.at); s.face = him.x < s.x ? -1 : 1; } s.eyes = open >= 0 ? Math.min(1, open / 0.35) : 0;
    if (open >= (wanted(s) ? WAYS.looked : WAYS.looks)) { go('waits'); s.idle = 0; s.seen = breath; }
    return stepRest(r, s, dt, him, easy, say);
  }
  if (Math.abs(him.x - s.x) < 320 && Math.abs(him.y - s.y) < 200) s.seen += dt;
  // (awake at his door he waits on his feet, and looks for Pokey)
  if (s.doing === 'waits' && s.at === r.starts && r.changes.some((c) => c.foot && c.from === s.at)) { s.idle = 0; s.face = him.x < s.x ? -1 : 1; }
  // (READ-2, the lead: nothing said that on this face he has to STAY. Once he was blown off it his friend shows him: he leans into the wind and stands firm, then waves him on, over
  //  and over, as long as Pokey is on that floor and not on the face)
  const row = s.slid >= 0 ? r.treads[s.slid] : undefined;
  if (row && s.treads[s.slid].done) s.slid = -1;
  s.shows = row && s.slid >= 0 && s.doing === 'waits' && s.at === row.by && Number.isNaN(s.treads[s.slid].heard) && Math.abs(him.y - row.floor) < 160 ? (Number.isNaN(s.shows) ? 0 : s.shows + dt) : NaN;
  if (s.doing === 'waits') {
    s.idle += dt;
    if (!Number.isNaN(s.shows)) { s.idle = 0; s.face = showNow(s).leans > 0 ? windOf(r, row!) : (Math.sign(here.wall - s.x) as 1 | -1); }
    // (he is asked for something: at once he is on his feet, and looks at the wall he was knocked at through; his feet go a breath later)
    const asked = s.stones.findIndex((q, i) => r.stones[i].by === s.at && !Number.isNaN(q.heard)), called = r.treads.some((q, i) => q.by === s.at && !s.treads[i].done && !Number.isNaN(s.treads[i].heard));
    // (he is wanted a floor further up, and the face that sends him there sleeps: "you first")
    const up1 = s.stones.findIndex((q, i) => q.heard >= WAYS.hark && rank(r, r.stones[i].by) > rank(r, s.at)), f = up1 < 0 ? -1 : r.treads.findIndex((q, i) => q.by === s.at && !s.treads[i].done && Number.isNaN(s.treads[i].heard));
    if (f >= 0 && s.first !== f) say('you first', r.treads[f].id); s.first = f; if (up1 >= 0 || s.stones.some((q) => q.heard < WAYS.hark)) { s.idle = 0; s.face = Math.sign(here.wall - s.x) as 1 | -1; }
    if (asked >= 0) s.face = Math.sign(here.wall - s.x) as 1 | -1;
    if (asked >= 0 || called) s.idle = 0;
    const change = r.changes.find((c) => c.from === s.at && him.grounded && (c.foot ? s.seen >= breath * 0.5 : (him.x - c.past) * c.side > 0 && Math.abs(him.y - c.floor) < 40));
    const call = s.stones.findIndex((q, i) => r.stones[i].by === s.at && !Number.isNaN(q.heard) && q.heard >= (q.kept ? 0 : breath - walkTo - WAYS.push) && !(r.stones[i].climb && r.stones[i].y - WAYS.thick < (him.sees ?? -Infinity) && q.heard < breath + WAYS.unseen));
    const up = r.treads.findIndex((q, i) => q.by === s.at && !s.treads[i].done && !Number.isNaN(s.treads[i].heard) && s.treads[i].heard >= floorGoes(r, i, easy));
    if (call >= 0) { s.push = call; go('pushes'); say('pushes', r.stones[call].id); s.idle = 0; }
    else if (change) { go('changes'); s.idle = 0; say('changes', change.to); }
    else if (up >= 0) { s.treads[up].done = true; go('rides'); s.idle = 0; say('lifts', r.treads[up].id); }
  } else s.first = -1;
  if (s.doing === 'pushes') {
    if (to(near)) { s.face = Math.sign(here.wall - s.x) as 1 | -1; const q = s.stones[s.push]; if (q.kept && Number.isNaN(q.stay)) q.stay = 0;
      // (not a step before the breath is over, unless the knock was kept)
      if (!q.pushed && (q.kept || q.heard >= breath)) { q.pushed = true; q.stay = 0; q.heard = NaN; q.kept = false; s.since = s.t; }
      if (q.pushed && s.t - s.since > WAYS.slide) { s.push = -1; go('back'); } }
  } else if (s.doing === 'back') {
    // (somebody has called again before he is home: he turns round)
    if (to(here.x)) { go('waits'); }
  } else if (s.doing === 'rides') {
    const l = r.lifts.findIndex((q) => q.through.indexOf(s.at) >= 0 && q.through.indexOf(s.at) < q.through.length - 1), next = stand(r, r.lifts[l].through[r.lifts[l].through.indexOf(s.at) + 1]);
    let goal = next.floor, fast: number = WAYS.lift;
    if (r.ends.abreast && next.id === r.ends.stand) {
      // (as high as Pokey has stood; whoever is up there, or has hopped in to him, brings him all the way)
      const { x0, x1 } = r.lifts[l], joined = him.x > x0 - 14 && him.x < x1 + 14 && Math.abs(him.y - s.y) < 12;
      if (him.grounded) s.stood = Math.min(s.stood, joined ? next.floor : him.y);
      goal = s.stood <= next.floor + 24 ? next.floor : Math.min(s.liftY[l], s.stood); fast = Math.min(fast, Math.max(WAYS.least, (s.liftY[l] - goal) * WAYS.after)); s.face = him.x < s.x ? -1 : 1;
    }
    s.liftY[l] = Math.max(goal, s.liftY[l] - fast * dt); s.y = s.liftY[l];
    if (s.y <= next.floor) { s.at = next.id; s.y = next.floor; go('waits'); say('there', next.id); }
  } else if (s.doing === 'changes') {
    const c = r.changes.find((q) => q.from === s.at)!, next = stand(r, c.to);
    if (to(next.x)) { s.at = next.id; s.face = Math.sign(next.wall - next.x) as 1 | -1; go(rises(c) ? 'rides' : 'waits'); say('there', next.id); if (rises(c)) say('lifts', next.id); }
  }
  if (s.idle > WAYS.sits && s.idle - dt <= WAYS.sits) say('sits', s.at);
  stepRest(r, s, dt, him, easy, say);
}
/** what goes on whatever he does: the windows, the tiles, the top */
function stepRest(r: WaysRow, s: WaysRun, dt: number, him: Him, easy: boolean, say: (w: WaysEvent, id: string) => void): void {
  const breath = breathNow(easy);
  // ── the windows
  r.changes.forEach((c, i) => {
    if (!c.shut || s.shut[i] >= 1) return;
    if (s.shut[i] > 0 || (rank(r, s.at) >= rank(r, c.to) && (c.foot ? s.doing !== 'changes' : (c.side > 0 ? him.x > c.shut.x1 + 30 : him.x < c.shut.x0 - 30) && him.y < c.floor + 20))) { if (!s.shut[i]) say('shut', c.to); s.shut[i] = Math.min(1, s.shut[i] + dt / WAYS.slide); }
  });
  // ── the tiles
  s.cracks.forEach((q, i) => {
    if (q.gone) { q.gone += dt; if (q.gone > WAYS.whole) { const c = r.cracks[i]; if (!(him.x > c.x0 - 30 && him.x < c.x1 + 30 && him.y > c.y + 2 && him.y - 90 < c.y + 24)) { q.gone = 0; q.t = NaN; say('whole', String(i)); } } return; }
    if (Number.isNaN(q.t)) { if (him.crack === i) { q.t = 0; say('cracks', String(i)); } return; }
    q.t += dt;
    if (q.t >= WAYS.crack) { q.gone = dt; say('gone', String(i)); }
  });
  // ── the top: the two of them
  const door = r.ends.door;
  if (s.ended && door && s.inward < 1) { s.after += dt; if (s.after >= WAYS.door) { if (!s.inward) say('door', r.ends.stand); s.inward = Math.min(1, s.inward + dt / WAYS.inward); } }
  if (door && s.inward >= 1 && Math.abs(him.x - door.x) < WAYS.walks && Math.abs(him.y - stand(r, r.ends.stand).floor) < 24) s.over = true;
  if (!s.ended) {
    const e = stand(r, r.ends.stand), was = s.end;
    // (with a door it is a moment of its own: once it has begun, a hop does not begin it again)
    if (s.at === r.ends.stand && s.doing === 'waits' && (him.grounded || (door && s.end > 0)) && Math.abs(him.x - e.x) < r.ends.near && Math.abs(him.y - e.floor) < (door && s.end > 0 ? 260 : 24)) s.end = Number.isNaN(s.end) ? 0 : s.end + dt; else s.end = NaN;
    // (he is on his feet for it, and looks at him)
    if (door && s.end >= 0) { s.idle = 0; s.face = him.x < s.x ? -1 : 1; }
    if (door && Number.isNaN(was) && s.end === 0) say('looks down', e.id); if (door && was < WAYS.down && s.end >= WAYS.down) say('turns', e.id);
    if (s.end >= breath) { s.ended = true; say('both up', r.ends.stand); }
  }
}

/** laid on a stage: his floors, the stones and the tiles are floors of the stage's own, drawn by the piece */
export function layWays(r: WaysRow, put: (p: Omit<Platform, 'id'>) => { id: number }): WaysLaid {
  const solid = (x: number, y: number, width: number, height: number, broken?: true) => put({ x, y, width, height, type: 'solid', art: 'kit', ...(broken ? { broken } : {}) } as Omit<Platform, 'id'>).id;
  return {
    ...r,
    liftIds: r.lifts.map((l) => solid(l.x0, stand(r, l.through[0]).floor, l.x1 - l.x0, 24)),
    stoneIds: r.stones.map((q) => solid(q.x0, q.y, q.x1 - q.x0, WAYS.thick, true)),
    crackIds: r.cracks.map((c) => solid(c.x0, c.y, c.x1 - c.x0, 24)),
    shutIds: r.changes.map((c) => (c.shut ? solid(c.shut.x0, c.shut.y, c.shut.x1 - c.shut.x0, c.floor - c.shut.y, true) : -1)),
  };
}
export const waysMoments = (rows: readonly WaysRow[]): string[] => rows.flatMap((r) => [...r.stands.map((p) => `ways:${r.id}:there:${p.id}`), ...r.stones.map((k) => `ways:${r.id}:out:${k.id}`), ...r.treads.flatMap((k) => [`ways:${r.id}:tread:${k.id}`, `ways:${r.id}:first:${k.id}`]), `ways:${r.id}:both-up`, ...(r.asleep ? [`ways:${r.id}:awake`] : []), ...(r.ends.door ? [`ways:${r.id}:door`] : [])]);

/** what is wrong with one, in words */
export function waysFaults(r: WaysRow): string[] {
  const bad: string[] = [], ids = new Set(r.stands.map((p) => p.id)), need = (id: string, who: string): boolean => { if (ids.has(id)) return true; bad.push(`${who}: he has no stand '${id}'`); return false; };
  need(r.starts, 'the foot'); need(r.ends.stand, 'the top');
  for (const l of r.lifts) l.through.forEach((q, k) => { if (need(q, `lift '${l.id}'`) && k && ids.has(l.through[k - 1])) { const a = stand(r, l.through[k - 1]), b = stand(r, q); if (b.floor >= a.floor) bad.push(`lift '${l.id}': from '${a.id}' to '${b.id}' is not up`); if (rank(r, q) < rank(r, l.through[k - 1])) bad.push(`lift '${l.id}': '${q}' is listed before '${l.through[k - 1]}'`); } if (ids.has(q) && (stand(r, q).x < l.x0 + 20 || stand(r, q).x > l.x1 - 20)) bad.push(`lift '${l.id}': he does not stand on it at '${q}'`); });
  for (const q of r.stones) {
    if (need(q.by, `stone '${q.id}'`)) { const rise = q.spot.floor - q.y, walk = Math.abs(stand(r, q.by).x - stand(r, q.by).wall) / SENTRY.walk; if (rise > 151 && !q.ahead && !q.climb) bad.push(`stone '${q.id}' is ${rise} px over its spot: over 151 he does not get up safely`); if (rise - WAYS.thick < 90) bad.push(`stone '${q.id}' is ${rise - WAYS.thick} px over his feet: it would hit his head`); if (walk + WAYS.push > breathNow(false)) bad.push(`stone '${q.id}': he needs ${walk.toFixed(1)} s to the wall, longer than a breath`); }
    if ((q.from === 'left' ? q.x0 : q.x1) !== (q.from === 'left' ? Math.min(q.x0, q.x1) : Math.max(q.x0, q.x1))) bad.push(`stone '${q.id}' lies the wrong way round`);
  }
  for (const c of r.changes) { if (c.foot && c.from !== r.starts) bad.push(`his own door at the foot is at '${c.from}', and he waits at '${r.starts}'`); if (rises(c) && !r.lifts.some((l) => l.through.slice(0, -1).includes(c.to))) bad.push(`his floor is to take him up by itself: no lift goes up from '${c.to}'`); const idle = rises(c) ? r.treads.find((q) => q.by === c.to) : undefined; if (idle) bad.push(`face '${idle.id}' sends nobody up: he leaves '${c.to}' by himself`); need(c.from, 'they change sides'); need(c.to, 'they change sides'); if (ids.has(c.from) && ids.has(c.to) && stand(r, c.from).floor !== stand(r, c.to).floor) bad.push(`they change sides from '${c.from}' to '${c.to}': he never hops`); }
  if (r.ends.door && ids.has(r.ends.stand) && Math.abs(r.ends.door.x - stand(r, r.ends.stand).x) < 70) bad.push(`the last door at x ${r.ends.door.x}: his friend stands in it (70 px or more from him)`);
  if (r.ends.abreast && !r.lifts.some((l) => l.through.indexOf(r.ends.stand) > 0)) bad.push(`side by side to the top: no lift goes up to '${r.ends.stand}'`);
  for (const q of r.stones) if (r.ends.abreast && q.by === r.ends.stand && ids.has(q.by) && q.spot.floor > stand(r, q.by).floor + 24) bad.push(`stone '${q.id}': he pushes it from the top, and is not up there before Pokey is`);
  for (const q of r.rests ?? []) need(q.at, `the flag at y ${q.floor}`);
  for (const q of r.treads) if (need(q.by, `face '${q.id}'`) && !r.lifts.some((l) => l.through.slice(0, -1).includes(q.by))) bad.push(`face '${q.id}': no lift goes up from '${q.by}'`);
  // (every stand but the last has a way on: a face or a change of sides)
  for (const p of r.stands) if (p.id !== r.ends.stand && !r.treads.some((q) => q.by === p.id) && !r.changes.some((c) => c.from === p.id || (c.to === p.id && rises(c)))) bad.push(`he would stay at '${p.id}' for good: no face sends him up, and they do not change sides there`);
  return bad;
}
