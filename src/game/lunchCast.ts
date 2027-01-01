/**
 * HIS OWN LUNCH: the rule of 6-10, the Marsh Reaver (reference/design/v2/w6-boss.md, SCOUT-W6; ENG-W6BASKET, 12-31). On the guardians' frame (guardian.ts).
 * HE STABS UP AT WHERE POKEY IS. IF A FRUIT IS IN THE WAY, HE GETS THE FRUIT. So: be above a fruit. Nobody hits him, and he is glad of each one.
 *   the sign      the world's one warning (ringsUp.ts): he comes under Pokey, rings for a second, then the spear. The rings stay where they began: who has shown himself over a fruit may be gone already
 *   the fruit     stops the spear, and goes down on it. It is counted as he has it under the water
 *   no fruit      the spear goes on up: a heart. Then he leaves Pokey alone till he has gone a step (theV.ts: nobody loses a second one for standing still)
 *   the bank      he cannot get there, and he waits at its edge
 * A punch at a fruit does nothing. Rules, hand and what is drawn here; his pictures are theVArt.ts's and ringsArt.ts's, the food lunchArt.ts. No stage id, world number or seed.
 */
import { sound } from './audio.ts';
import { GUARDIANS, type GuardDoes, type GuardHim, type Guardian, type GuardianCast, type GuardRound, type GuardScene, type GuardTell } from './guardian.ts';
import { safeInsets } from './edgeMarker.ts';
import { drawFlicker, warmFireflies } from './firefliesArt.ts';
import { stayAwake } from './heroClips.ts';
import { BESIDE, CHAIR, drawFists, drawFood, drawHim, drawJuice, drawKebab, drawReaver, drawRopes, drawRow, drawStump, drawTable, drawVine, FOOD, LANDS, NOON_BESIDE, shaftDown, warmFood, type Food } from './lunchArt.ts';
import { drawSplash } from './lunchArt.ts';
import { drawNoon, drawWarmth, warmRoof } from './roofLeafArt.ts';
import { drawAfter, drawRiser, drawWarning, warmRings } from './ringsArt.ts';
import { HIM, MOVED, RINGS, RISERS, ringsAt, ringsHit, type RingsPhase, type RingsTimes } from './ringsUp.ts';
import { stiltArtReady } from './w6StiltArt.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { pokeTimes, TOES, V } from './theV.ts';
import { drawRopePose, drawRopeTuck } from './heroRope.ts';
import { drawBurp, drawMeal, drawWake, warmV } from './theVArt.ts';

/** the pool: the water's top, its bed; how far to a side it goes; the banks over the water */
export const POOL = { y: 900, bed: 1250, half: 244, bank: 68 } as const;
export interface Hangs { x: number; up: number; what: Food }
export interface Root { a: number; b: number; up: number }
/** ONE COURSE. It is one pool to whoever plays it, and it is laid three times beside each other: between two the picture is dark, and the water has come up, or gone clear */
export interface Course {
  /** its middle; its roots: from here to here (px from its middle), so high over the water; what hangs there */
  x: number; roots: readonly Root[]; fruit: readonly Hangs[];
  /** a long root over it to hang from: from here to here, its underside so high; and his spear goes so high where nothing stops it: an inch short of one who hangs still (theV.ts TOES) */
  long?: { a: number; b: number; up: number; reach: number };
  /** he is cross: two spears, one after the other (Easy: one) */
  twice?: true;
  /** it is noon, the water is clear, and he is seen: he leaps (Leaps) */
  noon?: true;
}
export const LUNCH = {
  /** so long into a course a fall costs nothing yet (s) */
  begins: 1.5,
  /** he strolls after Pokey, and runs in (px/s); how he gathers speed (px/s²); from this near he pokes (px) */
  speed: 190, hurry: 330, acc: 900, at: 14,
  /** before the first poke of a round (s), and between two (Normal, Easy) */
  first: 1.2, pause: { normal: 0.75, easy: 1.4 },
  /** he waits so far beside him between two, so one sees him come (px), and runs in so long before (s) */
  aside: 70, runIn: 0.45,
  /** the spear goes through a fruit this near its middle (px): as wide as the fruit looks */
  takes: 30,
  /** a fruit this near Pokey (px, across) and he stands under the FRUIT: he wants it as much as the feet */
  wants: 46, /** (in the first course on the whole of its root: who stands on it is never had beside its fruit) */
  /** its point stands so far over the root under Pokey when nothing stops it (px) */
  over: 44,
  /** down there he eats a bite of it so long (s), and it is counted */
  munch: 0.85,
  /** out of the water and on to a root (s) */
  out: 0.6,
  /** cross: the second spear's rings begin so long after the first is gone (s) */
  crossRings: 1.2, again: 0.25, /** and before he begins anew (s) */ cross: 0.3,
  /** a tap by a fruit: it swings so long (s); and he says whose it is, at the most so often (s) */
  swings: 1.4, mine: 5,
  /** so many hearts at one place, and no more; and so many in one course, whatever its places */
  most: 2, all: 3,
  /** and Flicker says the same again only so long after (s): who fell and fell heard it every four seconds */
  asks: 9,
  /** a line of his is read, and has its breath (s) */
  heard: 3.6,
} as const;

const HANG = 74, over = (r: Root, what: Food): Hangs => ({ x: (r.a + r.b) / 2, up: r.up - HANG - (FOOD[what].r - FOOD.fig.r) * 0.5, what });
const FIRST: readonly Root[] = /* (the middle one is broad: a child's two flicks went right over it, again and again) */ [{ a: -204, b: -96, up: 128 }, { a: -92, b: 92, up: 186 }, { a: 96, b: 204, up: 146 }];
export const COURSES: readonly Course[] = [
  { x: 700, roots: FIRST, fruit: [over(FIRST[0], 'fig'), over(FIRST[1], 'papaya'), over(FIRST[2], 'guava')] },
  { x: 2300, roots: [{ a: -50, b: 50, up: 60 }], long: { a: -204, b: 204, up: 234, reach: 150 }, twice: true, fruit: [/* (nearer the middle than it was, -164: the way to it without a fruit over him cost a child 10 of 16 hearts; W8-PITCH-1, 12-31) */ { x: -120, up: 84, what: 'guava' }, { x: 88, up: 84, what: 'fig' }, { x: 168, up: 82, what: 'papaya' }] },
  { x: 3900, roots: [{ a: -200, b: 200, up: 196 }], fruit: [], noon: true },
];
/** THE THIRD: the jackfruit on its long vine. It hangs under the one long bough, on the left, on the right, on the left once more, in the middle: (px from the middle, over the water; four places: with three an ordinary player was home in 67 s, under the 75 it should be; the lead, 12-31). `SPRUNG`: so high the vine springs up with him on it at the last */
export const BOUGH = 196, JACK = [{ x: -138, up: 102 }, { x: 138, up: 102 }, { x: -138, up: 102 }, { x: 0, up: 102 }] as const, /** the last of them: there he hangs on it */ TOP = JACK.length - 1, SPRUNG = 264, TIED = 1080, /** and so high it swings when he has shaken it: out of his reach, over the place where it comes down next */ AWAY = 900;
export type Does = 'strolls' | 'pokes' | 'munches';
/** those of a round that was given: one after the other (s); it falls so fast (px/s²); and it is on his spear (s) */
const FALLS = { each: 0.4, g: 1500, his: 0.75 };
interface Fruit extends Hangs { is: 'hangs' | 'speared' | 'his' | 'falls'; t: number; /** s since he tapped by it */ swung: number }
/** A COURSE, played */
export class Pokes implements GuardRound {
  does: Does = 'strolls'; t = 0; x: number; v = 0; dir: 1 | -1 = 1; rest: number = LUNCH.first; /** how far beside him his head is, eased (-1..1): toward the middle, so that all of his face is in the picture */ lean = 1;
  /** the poke that goes on: where, s since its rings, how high it would go, what it is doing, how high its point is */
  px = 0; since = -1; high = 0; phase: RingsPhase = 'quiet'; u = 0; top = 0; had = false; side: 1 | -1 = 1;
  fruits: Fruit[]; /** the one on his spear, and what it was he ate last */ on: Fruit | null = null; ate: Food | null = null; /** he had Pokey there: alone till he has moved (px) */ spared = NaN; /** a poke that had nothing: he sulks so long yet (s) */ sulks = 0; pokes = 0; hits = 0; burps = 0; after = -9; clock = 0;
  readonly times: RingsTimes;
  /** his second spear of two; how many blows of Pokey's he has seen, and when he last said whose they are */ second = false; private blows = -1; private said = -9;
  readonly mid: number;
  constructor(readonly c: Course, readonly easy: boolean) { this.mid = this.x = c.x; this.times = { ...pokeTimes(easy), ...(c.twice && !easy ? { rings: LUNCH.crossRings } : {}) }; this.fruits = this.lay(); }
  private lay(): Fruit[] { return this.c.fruit.map((f) => ({ ...f, x: f.x + this.c.x, is: 'hangs' as const, t: 0, swung: 9 })); }
  again() { this.fruits = this.lay(); this.on = null; this.does = 'strolls'; this.t = 0; this.since = -1; this.phase = 'quiet'; this.top = 0; this.rest = LUNCH.first; this.spared = NaN; this.second = false; this.out = null; this.played = 0; }
  /** is Pokey over his water, on a root or under one */
  over(h: GuardHim) { return (h.grounded || !!h.hangs) && Math.abs(h.x - this.mid) < POOL.half - 4 && h.y < POOL.y; }
  /** the fruit the spear would go through at x */
  at(x: number): Fruit | undefined { return this.fruits.find((f) => f.is === 'hangs' && Math.abs(f.x - x) < LUNCH.takes); }
  private goes(to: number, max: number, dt: number) {
    const far = to - this.x, want = Math.sign(far) * Math.min(max, Math.sqrt(2 * LUNCH.acc * Math.max(0, Math.abs(far) - 2))), dv = LUNCH.acc * 1.6 * dt; this.v += Math.max(-dv, Math.min(dv, want - this.v)); if (Math.abs(this.v) > 12) this.dir = this.v > 0 ? 1 : -1; this.x = Math.max(this.mid - POOL.half + 16, Math.min(this.mid + POOL.half - 16, this.x + this.v * dt));
  }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    /* (who ran off the small root while the course opened, or in its first moments, has done nothing wrong yet; ENG-W5H's hands, 12-31) */ this.played += dt; const early = this.played < LUNCH.begins;
    if (!Number.isNaN(this.fell)) { /* (the first course is kind: he fished himself out, and that was all. In the second a fall is a heart as the spear is, and is counted with it: two at one place, Flicker at once, and from then on nothing till he has got one. It was counted alone, and who only paced on the small root lost two lives there; the lead, 12-31) */ if (tell.missed(this.fell, !this.c.long || early || this.kind) === 'heart') this.paid++; if (this.c.long && !early) this.lost(h, tell); tell.cue('fell'); this.fell = NaN; }
    this.clock += dt; this.t += dt; this.sulks -= dt; if (this.asks && !this.helpWaits) { this.asks = false; tell.help(true); } { /* (under one who creeps from side to side the spear goes along, and he with it, to the other side of it: he stood half out of the picture. But for the last half second before it comes he stays where he is: it is his arm that holds it) */ const at = (this.does === 'strolls' ? this.x : this.px) - this.mid, to = this.does === 'munches' || (this.does === 'pokes' && this.since > this.times.rings - 0.55) ? this.side : Math.abs(at) < 12 ? this.side : at > 0 ? -1 : 1; this.side = to; this.lean += Math.max(-dt * 4, Math.min(dt * 4, to - this.lean)); } for (const f of this.fruits) f.swung += dt; this.taps(h, tell); const E = Math.max(this.mid - POOL.half + 16, Math.min(this.mid + POOL.half - 16, h.x));
    if (Math.abs(h.x - this.spared) > MOVED || (!h.grounded && !h.hangs && h.vy < 0)) this.spared = NaN;
    if (this.does === 'munches') { this.v *= 0.8; if (this.t >= LUNCH.munch) { const f = this.on!; f.is = 'his'; this.ate = f.what; this.on = null; this.does = 'strolls'; this.t = 0; this.rest = LUNCH.pause[this.easy ? 'easy' : 'normal']; this.here = 0; tell.got(); tell.cue(`ate ${this.fruits.filter((q) => q.is === 'his').length}`); } return; }
    if (this.does === 'pokes') { this.poke(dt, h, tell); return; }
    // (between two he keeps a little way beside, and then he runs in: one sees him come)
    /* (alone till he has moved; but over a fruit he always comes: a child stood there for ever, a step short of it) */ this.rest = Number.isNaN(this.spared) || this.near(h) ? this.rest - dt : Math.max(this.rest, 0.5); const waits = this.rest > LUNCH.runIn, s = this.x < E ? -1 : 1, by = E + s * LUNCH.aside, to = !waits ? E : Math.abs(by - this.mid) < POOL.half - 16 ? by : E - s * LUNCH.aside;
    this.goes(to, waits ? LUNCH.speed : LUNCH.hurry, dt); if (this.rest > 0 || !this.over(h) || Math.abs(this.x - h.x) > LUNCH.at) return;
    this.does = 'pokes'; this.t = 0; this.since = 0; this.px = this.near(h)?.x ?? h.x; this.high = this.c.long ? this.c.long.reach : POOL.y - h.y + LUNCH.over; this.had = false; this.pokes++; if (this.second && !tell.told('again')) this.spoke = this.clock; tell.cue(this.second ? 'again' : 'excuse');
  }
  /** the fruit he would rather have: the one Pokey is over, or nearly */
  private near(h: GuardHim) { return this.fruits.find((f) => f.is === 'hangs' && (this.c.long ? Math.abs(f.x - h.x) < LUNCH.wants : this.c.roots.some((r) => [f.x, h.x].every((x) => x - this.mid > r.a - 12 && x - this.mid < r.b + 12)))); }
  /** so many times had since he got one: from the second on nothing more is taken, Flicker says it at once, and the fruit itself shows where */
  here = 0; /** and so many hearts this course has had of him; and it has gone on for so long (s) */ paid = 0; private played = 0; private get kind() { return this.here >= LUNCH.most || this.paid >= LUNCH.all; }
  private lost(h: GuardHim, tell: GuardTell) { this.here++; const f = nextFruit(this, h.x); if (f) f.swung = 0; if (this.here >= LUNCH.most && this.clock - this.asked > LUNCH.asks) { this.asks = true; this.asked = this.clock; } }
  /** his help was said last at (whoever asked for it: the frame has its own count) */ asked = -99; helped() { if (!this.asks) this.asked = this.clock; }
  /** Flicker never comes right on top of what HE has just said of feet (the lead, 12-31): so long since he began to (s); and his help is asked for, and comes then */
  private spoke = 0; private asks = false; get helpWaits() { return this.clock - this.spoke < LUNCH.heard || (!this.asks && this.clock - this.asked < LUNCH.asks); }
  /** a tap by a fruit helps nobody: it swings, and he says whose it is */
  private taps(h: GuardHim, tell: GuardTell) { const n = h.swings ?? 0, was = this.blows; this.blows = n; if (was < 0 || n === was) return; const f = this.fruits.find((q) => q.is === 'hangs' && Math.abs(q.x - h.x) < 80); if (!f) return; f.swung = 0; if (this.clock - this.said > LUNCH.mine) { this.said = this.clock; tell.cue('mine'); } }
  private poke(dt: number, h: GuardHim, tell: GuardTell) {
    this.since += dt;
    // (under one who hangs he walks along as he rings, and it comes up where he will be: creeping it has him, hanging still it falls an inch short)
    if (h.hangs && this.since < this.times.rings && !this.at(this.px)) { const to = Math.max(this.mid - POOL.half + 16, Math.min(this.mid + POOL.half - 16, this.near(h)?.x ?? h.x + h.vx * V.lead)); this.px += Math.max(-LUNCH.hurry * dt, Math.min(LUNCH.hurry * dt, to - this.px)); }
    this.x += (this.px - this.x) * Math.min(1, dt * 12); this.v = 0; const was = this.phase, f = this.on ?? this.at(this.px), high = f ? f.up + FOOD[f.what].r * 0.9 : this.high, s = ringsAt(this.since, this.times, high); this.phase = s.phase; this.u = s.u; this.top = Math.min(high, s.top);
    if (!this.on && f && this.top > f.up - FOOD[f.what].r * 0.4) { this.on = f; f.is = 'speared'; f.t = 0; tell.cue('speared'); }
    if (this.on) this.on.t += dt;
    else if (!this.had && (h.hangs ? Math.abs(h.x - this.px) < RISERS.spear.half + HIM.half && POOL.y - h.y + 86 - ((h.still ?? 0) >= TOES.still ? TOES.up : TOES.down) < this.top : ringsHit('spear', this.px, POOL.y, this.top, h.x, h.y))) { this.had = true; this.spared = h.x; /* (the first of the first course is for nothing: there one learns it) */ const free = (!this.c.long && !this.hits++) || this.kind; if (tell.missed(this.px, free) === 'heart') this.paid++; this.lost(h, tell); }
    if (was === s.phase || this.since < this.times.rings + 0.01) return;
    if (was !== 'drop') return; this.after = this.clock; this.since = -1; this.top = 0; this.t = 0;
    // (cross: the second comes at once, and the first fruit is not chewed yet)
    const more = !!this.c.twice && !this.easy && !this.second && !this.had; this.second = more; this.does = this.on && !more ? 'munches' : 'strolls'; this.rest = more ? LUNCH.again : this.c.twice && !this.easy ? LUNCH.cross : LUNCH.pause[this.easy ? 'easy' : 'normal'];
    if (!this.on && !this.had) this.sulks = 0.9; if (this.on && more) { this.on.is = 'his'; this.ate = this.on.what; this.on = null; this.here = 0; tell.got(); }
  }
  /** HE FELL IN: a heart as any miss, and up he comes out of it, in one hop on to the nearest root (nothing of what hangs on the spear is lost). Unset by the frame, the gray would send him back to the round's beginning */
  private out: { t: number; x0: number; x1: number; up: number } | null = null; wet = 0;
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): boolean {
    if (!this.out && p.y > POOL.y + 6 && Math.abs(p.x - this.mid) < POOL.half) { const X = p.x - this.mid, r = [...this.c.roots].sort((a, b) => Math.abs((a.a + a.b) / 2 - X) - Math.abs((b.a + b.b) / 2 - X))[0]; this.out = { t: 0, x0: p.x, x1: this.mid + Math.max(r.a + 22, Math.min(r.b - 22, X)), up: r.up }; this.wet++; this.fell = p.x; }
    const o = this.out; if (!o) return false; o.t += 1 / 30; const u = Math.min(1, o.t / LUNCH.out), y1 = POOL.y - o.up; p.x = o.x0 + (o.x1 - o.x0) * u; p.y = POOL.y + 6 + (y1 - POOL.y - 6) * u - 90 * Math.sin(Math.PI * u); p.vx = 0; p.vy = 0; p.grounded = u >= 1; if (u >= 1) { p.y = y1; this.out = null; this.spared = p.x; } return true;
  }
  private fell = NaN; /** he has just gone in, and it is not counted yet */ get wets() { return !Number.isNaN(this.fell); }
  rests(dt: number) { this.clock += dt; this.t += dt; this.v *= 0.9; this.sinks = Math.max(0, this.sinks - dt * 700); for (const f of this.fruits) if (f.is === 'falls') f.t += dt; }
  /** it was given him: "I will get that one myself, then." He pulls them down, one after the other: each falls off its vine into the water, and is on his spear. What is on it already is his; and his rings, or the spear, go under */
  given() { let n = 0; for (const f of this.fruits) if (f.is === 'speared') f.is = 'his'; else if (f.is === 'hangs') { f.is = 'falls'; f.t = -FALLS.each * n++; } this.on = null; if (this.does === 'pokes') { this.after = this.clock; this.sinks = this.top; } this.does = 'strolls'; this.since = -1; this.sulks = 0; }
  /** so high his spear still was as the round was given (px): it goes down (rests) */ sinks = 0;
}

export const LEAP = {
  /** he looks where Pokey is, and goes down till the water is at his nose (s): there he goes, and nowhere else */ looks: { normal: 1.2, easy: 2 }, /** and so long before he goes one eye shuts: THERE it is, wherever Pokey goes now (s; 0.6 was too short for a child, who needs half a second and at times twice that: 7 of 11 blows were these, 12-31) */ locks: { normal: 0.85, easy: 1.1 }, /** up, there, down (s) */ up: 0.3, hangs: 0.4, down: 0.4, /** flat on the water, and he looks who saw it (s); before he looks again */ flat: 0.9, rest: { normal: 0.4, easy: 1.1 },
  /** so near the jackfruit's middle Pokey is over it (px); so wide he comes (px, a side); his point over the place he looked at (px) */ over: 64, half: 30, past: 46, /** the jackfruit swings over to the next bough (s) */ swings: 0.9, /** how far he stands out of the water: at rest, and gone down (px) */ out: 92, low: 58,
  /** the spear comes into his hand, and goes, in (s) */ arms: 0.16, /** a round that was given him: he comes down, looks, and goes up for it (s) */ himself: [0.4, 0.9, 0.3],
  /** Pokey lets himself down from the bough (s) */ lowers: 0.4, /** he leaps at Pokey so often, and no more, before the jackfruit comes down again */ most: 2,
  /** the last picture: he hangs there; the vine lets him down into his chair (s) */ kicks: 2.2, lets: 3, /** Pokey goes aside; and hangs there (s) */ goes: 0.12, chair: 8.2,
} as const;
/** THE THIRD COURSE: he can be seen, and he sees. He looks at the place, goes down, and leaps THERE. If the jackfruit is in the way, he has that. It holds, and swings to the next place; at the last he hangs on it */
export class Leaps implements GuardRound {
  does: 'waits' | 'looks' | 'leaps' | 'flat' = 'waits'; t = 0; x: number; out = 0; clock = 0; at = 0; swung = 9; missed = false; stab = false; to = { x: 0, up: 0 }; top = 0; rest: number = LEAP.rest.normal; leaps = 0; wet = 0; faces: 1 | -1 = 1; readonly mid: number;
  constructor(readonly c: Course, readonly easy: boolean) { this.mid = this.x = c.x; }
  again() { this.does = 'waits'; this.t = 0; this.x = this.mid; this.at = 0; this.swung = 9; this.jf = this.jt = JACK[0]; this.away = false; this.top = 0; this.lift = null; this.last = NaN; this.rest = 1; this.armed = 0; }
  /** the jackfruit goes from here to there; `away`: it is out of his reach, and he leaps at Pokey once meanwhile (Easy: never) */
  private jf: { x: number; up: number } = JACK[0]; private jt: { x: number; up: number } = JACK[0]; away = false; /** so many leaps at Pokey before it comes down again */ private free = 0;
  private swing(to: { x: number; up: number }, late = 0) { this.jf = this.jack(); this.jt = to; this.swung = -late; }
  /** where the jackfruit is now (px from the middle, over the water) */
  jack() { const u = Math.max(0, Math.min(1, this.swung / LEAP.swings)), k = u * u * (3 - 2 * u); return u >= 1 ? { x: this.jt.x, up: this.jt.up } : { x: this.jf.x + (this.jt.x - this.jf.x) * k, up: this.jf.up + (this.jt.up - this.jf.up) * k }; }
  /** the place is fixed: one eye is shut */ locked = false; /** his body beside the spear, eased (-1..1): on the middle's side */ lean = 1; /** the spear is in his hand, eased (0..1): it was there from nothing */ armed = 0;
  /** he takes it up once he has slid over to his side (it sprang from one side of him to the other), and has it till he is down again */
  private arms(dt: number) { const there = this.lean * (this.to.x > 20 ? -1 : 1) > 0.8, on = (this.does === 'leaps' && (there || !this.scene)) || (this.does === 'looks' && there); this.armed = Math.max(0, Math.min(1, this.armed + (on ? dt : -dt) / LEAP.arms)); }
  /** Pokey is over the jackfruit, and it hangs in his reach: from there he is never had, wherever the leap was meant to go */
  private under(h: { x: number; y: number }) { return !this.away && this.swung >= LEAP.swings && Math.abs(h.x - this.mid - this.jack().x) < LEAP.over && POOL.y - h.y > BOUGH - 20; }
  /** where he would leap now: at the jackfruit, if Pokey is over it; else at Pokey */
  private aim(h: GuardHim) { const X = h.x - this.mid, J = this.jack(), on = !this.away && Math.abs(X - J.x) < LEAP.over && POOL.y - h.y > BOUGH - 20; this.to = on ? J : { x: Math.max(-150, Math.min(150, X)), up: POOL.y - h.y + LEAP.past }; this.stab = on; }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    this.clock += dt; this.t += dt; this.swung += dt; this.shown += dt; { const to = this.to.x > 20 ? -1 : 1; this.lean += Math.max(-dt * 5, Math.min(dt * 5, to - this.lean)); this.arms(dt); } const X = h.x - this.mid, S = this.easy ? 'easy' : 'normal';
    if (this.fell) { this.fell = false; tell.missed(h.x, true); tell.cue('lunch'); }
    if (this.does === 'waits') { this.top = 0; this.out += (LEAP.out - this.out) * Math.min(1, dt * 6); this.x += (this.mid - this.x) * Math.min(1, dt * 3); this.faces = X > this.x - this.mid ? 1 : -1; if ((this.rest -= dt) > 0 || !h.grounded || this.swung < LEAP.swings) return; this.aim(h); this.locked = false; this.does = 'looks'; this.t = 0; this.faces = this.to.x > 0 ? 1 : -1; return; }
    if (this.does === 'looks') { if (!this.locked) { if (h.grounded || this.under(h)) this.aim(h); if (this.t >= LEAP.looks[S] - LEAP.locks[S]) { this.locked = true; tell.cue(this.stab ? 'sees' : 'looks'); } } const u = Math.min(1, this.t / LEAP.looks[S]); this.x += (this.mid + this.to.x - this.x) * Math.min(1, dt * 5); this.out = LEAP.out + (LEAP.low - LEAP.out) * Math.min(1, u * 1.5) + (u > 0.45 ? 3 * Math.sin(this.t * 24) : 0); if (u >= 1) { this.does = 'leaps'; this.t = 0; this.missed = false; this.leaps++; this.x = this.mid + this.to.x; } return; }
    if (this.does === 'leaps') {
      const T = this.t, high = this.to.up, k = T < LEAP.up ? 1 - (1 - T / LEAP.up) ** 2 : T < LEAP.up + LEAP.hangs ? 1 : 1 - ((T - LEAP.up - LEAP.hangs) / LEAP.down) ** 2; this.top = Math.max(0, high * k); this.out = Math.max(LEAP.low, this.top - 96);
      if (this.stab && T >= LEAP.up && !this.missed) { sound.playHitImpact(false); this.missed = true; this.here = 0; tell.got(); tell.cue(`jack ${this.at + 1}`); if (this.at < TOP) { this.at++; this.away = !this.easy; this.free = Math.min(LEAP.most, this.at); this.swing(this.away ? { x: JACK[this.at].x, up: AWAY } : JACK[this.at], LEAP.hangs); } else { this.last = 0; return; } }
      if (!this.stab && !this.missed && this.top > 40 && Math.abs(h.x - this.x) < LEAP.half && POOL.y - h.y < this.top && POOL.y - h.y > this.top - 190 && !this.under(h)) { this.missed = true; if (tell.missed(this.x, this.kind) === 'heart') this.paid++; this.here++; this.shown = 0; if (this.here >= LUNCH.most && this.clock - this.asked > LUNCH.asks) { this.asked = this.clock; tell.help(true); } }
      if (T >= LEAP.up + LEAP.hangs + LEAP.down) { this.does = 'flat'; this.t = 0; this.top = 0; if (this.away && !this.stab && --this.free <= 0) { this.away = false; this.swing(JACK[this.at]); } if (!this.stab && !this.missed) tell.cue('nobody'); } return;
    }
    this.out += (30 - this.out) * Math.min(1, dt * 8); if (this.t >= LEAP.flat) { this.does = 'waits'; this.t = 0; this.rest = LEAP.rest[S]; }
  }
  /** FALLEN IN: it costs nothing now, the water is clear. He lifts Pokey out by the scruff and puts him on a bough: he is not lunch */
  private lift: { t: number; x0: number; x1: number } | null = null; private fell = false;
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean; swim?: unknown; facing?: number }): boolean {
    if (!this.lift && p.y > POOL.y - 2 && Math.abs(p.x - this.mid) < POOL.half) { const X = p.x - this.mid; this.lift = { t: 0, x0: p.x, x1: this.mid + Math.max(-150, Math.min(150, X)) }; this.wet++; this.fell = true; }
    if (this.last > LEAP.goes) { if (this.last < LEAP.goes + 0.05) this.side = p.x < this.mid ? -1 : 1; const to = this.mid + this.side * 150, d = to - p.x; p.vy = 0; p.y = POOL.y - BOUGH; p.grounded = true; p.vx = Math.abs(d) < 3 ? 0 : Math.sign(d) * 170; p.x += Math.sign(d) * Math.min(Math.abs(d), 170 / 30); p.facing = p.vx || this.last < LEAP.goes + 0.1 ? (Math.sign(d) || 1) : -this.side; return true; }
    const o = this.lift; if (!o) return false; p.swim = undefined; /* (still a swimmer, the water had him back the moment he stood) */ o.t += 1 / 30; const u = Math.min(1, o.t / 0.7), y1 = POOL.y - this.c.roots[0].up; p.x = o.x0 + (o.x1 - o.x0) * u; p.y = POOL.y - 2 + (y1 - POOL.y + 2) * u - 60 * Math.sin(Math.PI * u); p.vx = 0; p.vy = 0; p.grounded = u >= 1; if (u >= 1) { p.y = y1; this.lift = null; } return true;
  }
  rests(dt: number) { this.clock += dt; this.t += dt; this.swung += dt; this.last += dt; if (this.does !== 'leaps' && !(this.scene && !this.scene.over)) this.out += (LEAP.out - this.out) * Math.min(1, dt * 2.5); }
  /** Flicker's help was asked for last at: who stood there heard it after every leap, 15 times in a minute (12-31); as in the other two courses */ private asked = -99;
  /** had at this place so often; and s since the fruit last swung to be seen */ here = 0; /** and so many hearts this course has had of him */ paid = 0; private get kind() { return this.here >= LUNCH.most || this.paid >= LUNCH.all; } shown = 9;
  /** s since he got it at last (NaN: not yet). While he is let down Pokey goes a little aside on the bough; and then he hangs from it: there is only the one chair */
  last = NaN; side: 1 | -1 = 1; get hangs() { return this.last > LEAP.chair; }
  /** IT WAS GIVEN: "I will get that one myself, then." And so he does: down from where he is, the jackfruit swings to the middle, he looks at it, and up he goes. Only then is the end on */
  scene?: GuardScene;
  given() {
    const S = { over: false, open: false, step: (dt: number) => { s += dt; go(dt); } }, [downs, looks, up] = LEAP.himself, top = this.top, from = this.top > 0 ? 0 : downs; let s = from; this.scene = S;
    this.away = false; this.free = 0; this.at = TOP; this.swing(JACK[TOP]); this.to = JACK[TOP]; this.stab = true; this.locked = true; this.missed = true;
    const go = (dt: number) => {
      this.lean += Math.max(-dt * 5, Math.min(dt * 5, 1 - this.lean)); this.x += (this.mid - this.x) * Math.min(1, dt * 6);
      if (s < downs) { this.does = 'leaps'; this.top = top * (1 - (s / downs) ** 2); this.out = Math.max(LEAP.low, this.top - 96); }
      else if (s < downs + looks) { if (this.does !== 'looks') { this.does = 'looks'; this.t = 0; } this.top = 0; this.out += (LEAP.low - this.out) * Math.min(1, dt * 7); }
      else { if (this.does !== 'leaps') { this.does = 'leaps'; this.t = 0; } const u = Math.min(1, (s - downs - looks) / up); this.x = this.mid; this.top = JACK[TOP].up * (1 - (1 - u) ** 2); this.out = Math.max(LEAP.low, this.top - 96); if (u >= 1) { S.over = true; this.last = 0; sound.playHitImpact(false); } }
      this.arms(dt);
    };
  }
}
/** the end, s into it: how far down the vine has let him (0..1) */
/** the vine springs up with him as the spear sticks (px over the water, the jackfruit's middle), s into the end */
const springs = (t: number): number => { const u = Math.min(1, t / 0.5), b = t < 0.5 ? 1 - (1 - u) * (1 - u) : 1; return JACK[TOP].up + (SPRUNG - JACK[TOP].up) * b + (t < 1.6 ? 14 * Math.sin(t * 9) * Math.exp(-t * 2.2) : 0); };
export const letDown = (t: number): number => { const u = Math.max(0, Math.min(1, (t - LEAP.kicks) / LEAP.lets)); return u * u * (3 - 2 * u); };

/** his lunch is on the spear: the last picture is on (a round that was given: once he has got it himself, Leaps.scene) */
const ended = (g: Guardian) => g.part === 'over' || (g.part === 'end' && !(g.round.scene && !g.round.scene.over));
/** all that is on his spear by now, the first at its point */
export function onSpear(g: Guardian): Food[] { return g.rounds.flatMap((r, i) => (r instanceof Pokes ? (i < g.i || g.part === 'end' || g.part === 'over' ? r.c.fruit.map((f) => f.what) : i === g.i ? r.fruits.filter((f) => f.is === 'his' || (f.is === 'falls' && f.t > FALLS.his)).map((f) => f.what) : []) : r instanceof Leaps && ended(g) ? ['jack' as const] : [])); }
/** where Flicker sits: by the fruit that is next, the nearest to Pokey but one he is over already */
const bug = { x: NaN, y: 0, dir: 1, glows: false };
/** the jackfruit swings to be seen (px) */
const jackSways = (r: Leaps) => (r.shown < LUNCH.swings ? 16 * Math.sin(r.shown * 13) * (1 - r.shown / LUNCH.swings) : 0);
function nextFruit(r: Pokes, x: number): Fruit | undefined { const left = r.fruits.filter((f) => f.is === 'hangs'); return left.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; }

/** the way the phone is held, as it was last drawn */
let wideNow = false;
/** where he is wanted now, and what he looks at there; null: nobody left to show, he is glad, over Pokey */
function wanted(g: Guardian, host: PieceHost): { x: number; y: number; at: number } | null {
  const r = g.round as Pokes | Leaps, X = host.player.x;
  if (r instanceof Leaps) {
    // (on top of the bough over it: there Pokey should stand; and once he does, beside it)
    if (ended(g)) return null; const J = r.jack(), jx = r.mid + J.x + jackSways(r), jy = POOL.y - J.up, P = JACK[r.at], there = Math.abs(X - r.mid - P.x) < 60 && POOL.y - host.player.y > BOUGH - 20;
    return r.away ? { x: jx, y: Math.max(host.view.y + 150, jy + 84), at: jx } : there ? { x: jx + (P.x > 40 ? -1 : 1) * 72, y: jy + 4, at: jx } : { x: r.mid + P.x, y: POOL.y - BOUGH - 26, at: r.mid + P.x };
  }
  // (he sits WHERE POKEY SHOULD GO; and once Pokey is there, beside the fruit)
  const f = nextFruit(r, X); if (!f) return null; const near = Math.abs(f.x - X) < 60, root = POOL.y - (r.c.long ? r.c.long.up - 46 : f.up + HANG);
  return near ? { x: f.x + (Math.abs(f.x - r.mid) > 100 ? Math.sign(r.mid - f.x) : f.x > X ? 1 : -1) * (FOOD[f.what].r + 25), y: POOL.y - f.up + 6, at: f.x } : { x: f.x, y: root - 24, at: f.x };
}
/** he flies to where he is wanted, in the steps and not in the drawing: his words hang where he is (voice), whoever looks */
function flies(g: Guardian, host: PieceHost) {
  /* (Pokey's own words stand over him as he hangs: they lay on Flicker, and only the top of him was seen; he goes over the middle of the bough before they come) */
  const f = wanted(g, host), r = g.round, hung = r instanceof Leaps && r.last > LEAP.chair - 1, to = f ?? (hung ? { x: r.mid - r.side * 60, y: POOL.y - BOUGH - 64 } : { x: host.player.x - 40 * host.player.facing, y: host.player.y - 96 }); if (Number.isNaN(bug.x) || Math.abs(bug.x - to.x) > 700) { bug.x = to.x; bug.y = to.y; }
  const k = 0.09; bug.glows = !!f; if (Math.abs(to.x - bug.x) > 4) bug.dir = to.x > bug.x ? 1 : -1; else if (f || hung) bug.dir = (f ? f.at : host.player.x) > bug.x ? 1 : -1; bug.x += (to.x - bug.x) * k; bug.y += (to.y - bug.y) * k;
}
const flicker = (c: CanvasRenderingContext2D, t: number) => { if (!Number.isNaN(bug.x)) drawFlicker(c, bug.x, bug.y + 3 * Math.sin(t * 2.6), bug.dir, bug.glows ? 'glow' : 'happy', t, 0.8); };
/** the bar: three, three, and one very big one */
const SLOTS = [3, 3, 1] as const;
/** so much bigger he is at noon than he is drawn, upright (sideways as he is) */
const K_UP = (wide: boolean) => (wide ? 1 : 1.35);
/** he comes down with the fruit straight under the bough; at the last they go apart, it to his plate and he to his chair (0..1) */
const aside = (d: number): number => { const u = Math.max(0, Math.min(1, (d - 0.72) / 0.21)); return u * u * (3 - 2 * u); };
/** where he is in the third course, and how far out: on the jackfruit at the end, and then in his chair */
function figure(g: Guardian): { x: number; out: number; kicks: boolean; sits: number } {
  const r = g.round as Leaps; if (!ended(g)) return { x: r.x, out: r.out, kicks: false, sits: 0 }; const d = g.part === 'over' ? 1 : letDown(g.t), K = K_UP(wideNow);
  // (from beside the spear in under the fruit, both hands on it: in one swing, not from one picture to the next)
  const u = g.part === 'over' ? 1 : Math.min(1, g.t / 0.2), b = u * (2 - u), hung = (springs(g.part === 'over' ? 9 : g.t) - HELD - 54 * K) * (1 - d) + 120 * d;
  return { x: r.mid + CHAIR * aside(d) + NOON_BESIDE * K * r.lean * (1 - b), out: r.out + (hung - r.out) * b, kicks: d < 1, sits: d };
}
/** the jackfruit's middle is so far over him while he hangs on it (px, and 54 times his size) */
const HELD = 70;
/** where it is in the last picture (px from the middle, over the water): over his hands till he sits, and only then, in one arc, on to his plate */
function lunch(g: Guardian): { x: number; up: number } {
  const t = g.part === 'over' ? 9 : g.t, d = g.part === 'over' ? 1 : letDown(g.t), over = (q: number) => ({ x: CHAIR * aside(q), up: springs(t) * (1 - q) + (120 + HELD + 54) * q }), w = Math.max(0, Math.min(1, (g.t - SAT) / (THUMP - SAT))), e = g.part === 'over' ? 1 : w * w * (3 - 2 * w), at = over(Math.min(d, LANDS));
  // (on the middle of his plate, with a small bounce: it is his, and served)
  const b = g.part === 'over' ? 9 : Math.max(0, g.t - THUMP); return { x: at.x + (PLATE.x - at.x) * e, up: at.up + (PLATE.up - at.up) * e + 26 * Math.sin(Math.PI * e) + (b > 0 && b < 0.5 ? 7 * Math.abs(Math.sin(b * 12.6)) * (1 - b / 0.5) : 0) };
}
const PLATE = { x: -58, up: 111 };
/** the vine has let go of it, and springs up out of the picture (0..1): what still hung on a vine beside his table was not yet his lunch (the lead, 12-31) */
const letsGo = (g: Guardian): number => (g.part === 'over' ? 1 : g.part === 'end' ? Math.max(0, Math.min(1, (g.t - SAT - 0.55) / 0.5)) : 0);
/** so long into the end he lets the jackfruit go (s); and there it thumps on to his plate */
const SAT = (() => { let t = 0; while (letDown(t) <= LANDS) t += 1 / 120; return t; })(), THUMP = SAT + 0.45;
/** THE THUMP (the lead, 12-31: his arms went from over his head to knife and fork from one picture to the next). His arms come down with the fruit, behind his head; as it thumps its juice is in front of his chest, all of him gives a little,
 *  and behind the juice he takes up knife and fork. `lets`: how far his arms are down (0..1); `sat`: knife and fork; `tall`: how he gives (1: not); `juice`: through it (0..1) */
const JUICE = { swaps: 0.07, lasts: 0.2, gives: 0.12 } as const;
export function thump(over: boolean, t: number): { lets: number; sat: boolean; tall: number; juice: number } {
  if (over) return { lets: 1, sat: true, tall: 1, juice: 1 }; const a = Math.max(0, Math.min(1, (t - SAT - 0.08) / 0.34)), q = t - THUMP;
  return { lets: a * a * (3 - 2 * a), sat: q >= JUICE.swaps, tall: q <= 0 || q >= 0.36 ? 1 : q < 0.2 ? 1 - JUICE.gives * Math.sin((Math.PI * q) / 0.2) : 1 + 0.035 * Math.sin((Math.PI * (q - 0.2)) / 0.16), juice: Math.max(0, Math.min(1, q / JUICE.lasts)) };
}
function drawNoonCourse(c: CanvasRenderingContext2D, layer: string, host: PieceHost, g: Guardian, r: Leaps) {
  const t = host.t, v = host.view, H = figure(g), end = ended(g), sway = end ? 0 : jackSways(r), d = H.sits, J = end ? lunch(g) : r.jack(), jx = r.mid + J.x + sway, jy = POOL.y - J.up;
  const planks = r.c.roots.map((p) => ({ x0: r.mid + p.a, x1: r.mid + p.b, y: POOL.y - p.up }));
  if (layer === 'back') { drawNoon(c, r.mid, POOL.y - 620, POOL.bed, g.part === 'opens' ? Math.min(1, g.t / 1.2) : 1, r.mid - 760, r.mid + 760); { const w = host.view; drawWarmth(c, w.x - 20, w.y - 20, w.w + 40, w.h + 40, g.part === 'opens' ? Math.min(1, g.t / 1.2) : 1); } for (const p of planks) drawRopes(c, p.x0, p.x1, p.y, v.y - 10); { const free = end ? letsGo(g) : 0; if (free < 1) drawVine(c, r.mid, POOL.y - TIED, jx + (r.mid - jx) * free, jy - 60 - 1000 * free * free, planks); } drawStump(c, r.mid, POOL.y + 2, POOL.bed); drawTable(c, r.mid, POOL.y, t, false); return; }
  if (layer === 'world') { if (d < 0.6) drawFood(c, 'jack', jx, jy, { hangs: true }); return; }
  if (layer !== 'front') return;
  // (he looks: the spear is up beside his ear already, its point no higher than that; it goes nowhere yet)
  /* (nor lower than that as he goes up and comes down: his fist held a shaft without a point for a moment) */ const ear = H.out + 24 * K_UP(v.w > v.h), point = end || r.armed <= 0 ? 0 : r.does === 'leaps' ? Math.max(r.top, ear) : ear;
  const K = 1 + (K_UP(v.w > v.h) - 1) * (1 - d), M = end ? thump(g.part === 'over', g.t) : null, gives = (draws: () => void) => { if (!M || M.tall === 1) { draws(); return; } c.save(); c.translate(H.x, POOL.y - 36); c.scale(1 + (1 - M.tall) * 0.7, M.tall); c.translate(-H.x, 36 - POOL.y); draws(); c.restore(); };
  gives(() => drawReaver(c, H.x + (end ? 0 : NOON_BESIDE * K * r.lean), POOL.y, H.out, { k: K, side: end || r.lean > 0 ? 1 : -1, t, faces: end ? 1 : r.faces, spear: end ? (d <= LANDS ? J.up - 46 : 0) : point, armed: end ? 1 : r.armed, looks: end ? 'glad' : r.does === 'flat' ? 'put' : r.does === 'looks' && r.locked ? 'aims' : 'up', kicks: H.kicks && end, sits: d, lets: M?.lets ?? 0, sat: !!M?.sat }));
  if (end && d > 0.42) { /* (he sinks behind it: it comes before him from its foot up) */ c.save(); c.beginPath(); c.rect(r.mid - 200, POOL.y + 40 - 190 * Math.min(1, (d - 0.42) / 0.18), 400, 400); c.clip(); drawTable(c, r.mid, POOL.y, t, true); c.restore(); } if (d >= 0.6) drawFood(c, 'jack', jx, jy, { hangs: true }); if (M?.sat) gives(() => drawFists(c, H.x, POOL.y, t)); if (M && M.juice > 0 && M.juice < 1) drawJuice(c, H.x, POOL.y - 56, M.juice);
  if (r.does === 'leaps' && r.t < 0.45 && !end) drawSplash(c, r.x, POOL.y, r.t / 0.45);
  if (r.does === 'flat' && r.t < 0.6 && !end) drawAfter(c, r.x, POOL.y, r.t / 0.6, 60);
  flicker(c, t);
}
/** upright the picture ends where the outer roots do: so far to a side (px; the frame keeps 40 px round its box) */
const SHOWN = 210;
export const DINER: GuardianCast = {
  rounds: (row, easy) => { warmV(); warmRings(['spear']); warmFireflies(); warmRoof([]); warmFood(); return row.rounds.map((_, i) => (COURSES[i].noon ? new Leaps(COURSES[i], easy) : new Pokes(COURSES[i], easy))); },
  fists: true,
  // (upright the banks are out of the picture: he stays on the roots, and turned while on a bank he is set on the root by it)
  steps(_dt, host, g) { flies(g, host); if (ended(g)) stayAwake(host.t); /* (the last picture is his to look at: on "There is only the one chair." he yawned, arms up and his mouth wide, as if he shouted at him; the lead, 12-31) */ if (g.word?.word.when === 'help' && g.round instanceof Pokes) g.round.helped(); const v = host.view, p = host.player, R = g.round as Pokes | Leaps, X = p.x - R.mid, s = X < 0 ? -1 : 1, most = 186; /* (sideways the banks are in the picture, and end where it ends: a child walked off out of it and stood there for a minute, W8-PITCH-1 12-31) */ if (v.w > v.h && !(R instanceof Leaps)) { const end = Math.min(340, v.w / 2 - 30); if (Math.abs(X) > end) { p.x = R.mid + s * end; if (Math.sign(p.vx) === s) p.vx = 0; } return; } if (Math.abs(X) <= most) return; p.x = R.mid + s * most; if (Math.abs(p.vx) > 0 && Math.sign(p.vx) === s) p.vx = 0; const r = s < 0 ? R.c.roots[0] : R.c.roots.at(-1)!; if (!p.hanging && !R.c.long && p.grounded && p.y > POOL.y - r.up) { p.y = POOL.y - r.up; p.vy = 0; } },
  /** (a fall into the gray costs a heart too, and that is no matter of the spear) */
  winds: (g) => { const r = g.round; return !(r instanceof Pokes || r instanceof Leaps) || (r.top <= 0 && !(r instanceof Pokes && r.wets)); },
  mouth: (g) => { if (g.round instanceof Leaps) { const H = figure(g), end = ended(g), x = H.x + (end ? 0 : NOON_BESIDE * K_UP(wideNow) * g.round.lean), hd = { x0: x - 70, x1: x + 70, y: POOL.y - H.out - 16 }; /* (at the end he is up at the bough, where Pokey is: his words stand under his chin, and once he sits under his table) */ return end && g.part !== 'over' ? { x, y: H.sits > 0.9 ? POOL.y + 12 : POOL.y - H.out + 74 * K_UP(wideNow), under: true, head: hd, /* (sideways beside him, and never over the fruit: it lies at his left) */ off: g.round.mid - 60 } : { /* (at noon under his bib, in the clear water: over his head they lay on Pokey's own feet; and sideways, where there is no room under him, beside him, away from the fruit; the lead, 12-31) */ x, y: POOL.y + 78, under: true, head: hd, off: g.round.mid + g.round.jack().x }; } const r = g.round as Pokes; const hx = (r.does === 'strolls' ? r.x : r.px) + BESIDE * (wideNow ? 1.2 : 1.85) * r.lean; return { x: hx, y: POOL.y + (wideNow ? 116 : 186), under: true, head: { x0: hx - (wideNow ? 74 : 104), x1: hx + (wideNow ? 74 : 104), y: POOL.y + (wideNow ? 62 : 90) } }; },
  look: (g, _p, v) => { const R = g.round as Pokes | Leaps, m = R.mid, wide = v.w > v.h; if (R instanceof Leaps) return { x0: m - (wide ? 330 : SHOWN - 40), x1: m + (wide ? 330 : SHOWN - 40), y0: POOL.y - BOUGH - 118, y1: POOL.y + (wide ? 36 : 130), wide: 1.7, close: 0.5, still: 'both', holds: true, ...(wide ? { near: true as const, foot: 0.96 } : { foot: 0.76 }), rate: 3 }; const top = POOL.y - (R.c.long ? R.c.long.up + 60 : 186 + (wide ? 118 : 150)); return { x0: m - (wide ? 330 : SHOWN - 40), x1: m + (wide ? 330 : SHOWN - 40), y0: top, y1: POOL.y + (wide ? 96 : 150), wide: 1.7, close: 0.5, still: 'both', holds: true, ...(wide ? { near: true as const, foot: 0.93 } : { foot: 0.72 }), rate: 3 }; },
  // (his bubble over the bough he hangs from: it lay over his paws, and they are the joke; W8-PITCH-1, 12-31)
  voice: (g, who) => (who === 'Flicker' ? (Number.isNaN(bug.x) ? null : bug) : who === 'Pokey' && g.round instanceof Leaps && g.round.hangs ? { x: g.round.mid + g.round.side * 150, y: POOL.y - BOUGH - 12 } : null),
  draw(c, layer, host, g) {
    wideNow = host.view.w > host.view.h;
    const r = g.round, t = host.t, v = host.view; if (layer === 'glow') { const wide = c.canvas?.clientWidth || v.w, px = v.w / wide, ins = safeInsets(wide, c.canvas?.clientHeight || v.h), side = v.w > v.h, long = (side ? 300 : Math.min(300, wide - 128)) * px; /* (upright beside the lives) */ /* (the empty spear comes once the sign with the goal is away: its point stuck out behind the board) */ const seen = g.i ? 1 : Math.min(1, g.count[0].t / 0.4); if (g.part !== 'over' && seen > 0) { c.save(); c.globalAlpha *= seen; drawKebab(c, v.x + (side ? v.w / 2 : (108 + (wide - 128) / 2) * px), v.y + (ins.top + (side ? 30 : 84)) * px, long, px, onSpear(g), SLOTS); c.restore(); } return; }
    if (r instanceof Leaps) { drawNoonCourse(c, layer, host, g, r); return; } if (!(r instanceof Pokes)) return;
    if (layer === 'world') { if (!stiltArtReady()) return; /* (they hung in the air till their roots were in) */ for (const f of r.fruits) { const root = POOL.y - (r.c.long ? r.c.long.up : f.up + HANG - 30), sway = Math.sin(t * 1.3 + f.x) * 2 + (f.swung < LUNCH.swings ? 15 * Math.sin(f.swung * 13) * (1 - f.swung / LUNCH.swings) : 0); drawFood(c, f.what, f.x + (f.is === 'hangs' ? sway : 0), POOL.y - f.up, { vine: root, from: f.x, hangs: f.is === 'hangs' || (f.is === 'falls' && f.t <= 0) });
      if (f.is === 'falls' && f.t > 0) { const up = f.up - (FALLS.g / 2) * f.t * f.t, wet = f.t - Math.sqrt((2 * f.up) / FALLS.g); if (up > -90) { c.save(); c.globalAlpha *= Math.min(1, 1 + up / 90); drawFood(c, f.what, f.x, POOL.y - up, { hangs: true }); c.restore(); } if (wet > 0 && wet < 0.45) drawSplash(c, f.x, POOL.y, wet / 0.45); } } return; }
    if (layer === 'front') {
      const pokes = r.does === 'pokes', eats = r.does === 'munches', T = r.times, k = v.w > v.h ? 1.2 : 1.85, u = r.since / T.rings, aims = pokes && r.phase === 'rings' && u > 0.55;
      // (he is there all the while, a little deeper as he goes; he comes up under the rings, shuts one eye, and it is his arm the spear is in; a fruit was not what he meant, and then he likes it)
      const side = r.lean < 0 ? -1 : 1, slid = BESIDE * k * (r.lean - side);
      if (r.sinks > 0) shaftDown(c, r.px, POOL.y - r.sinks, POOL.y + 2, 0.52 * k, side);
      if (!pokes && !eats) { drawHim(c, r.x + slid, POOL.y, side, 0.62, { k, look: r.sulks > 0 ? 'put' : 'up', arm: false, deep: 22, t }); drawWake(c, r.x, POOL.y + 6, r.v, r.dir, 1, t); }
      else if (eats) { drawHim(c, r.px + slid, POOL.y, side, 1, { k, look: r.t < 0.35 ? 'put' : 'glad', arm: false, deep: 4 + 2 * Math.sin(r.t * 22), t }); drawMeal(c, r.px, POOL.y, r.t, t); }
      else {
        drawHim(c, r.px + slid, POOL.y, side, 0.62 + 0.38 * Math.min(1, u / 0.4), { k, look: r.on ? 'put' : aims ? 'aims' : 'up', arm: r.top > 0, deep: 22 - 18 * Math.min(1, Math.max(0, u / 0.4)), t });
        if (r.phase === 'rings') { drawWarning(c, r.px, POOL.y, r.u, r.since, 60); if (aims) drawRow(c, r.px, POOL.y, (u - 0.55) / 0.45); }
        else if (r.phase !== 'quiet') { const splash = r.since - T.rings; if (splash < 0.45) drawSplash(c, r.px, POOL.y, splash / 0.45); drawRiser(c, 'spear', r.px, POOL.y, r.top, r.phase, r.u, true); shaftDown(c, r.px, POOL.y - r.top, POOL.y + 2, 0.52 * k, side); if (r.on) { c.save(); c.beginPath(); c.rect(r.px - 60, v.y, 120, POOL.y - v.y); c.clip(); drawFood(c, r.on.what, r.px, POOL.y - r.top + FOOD[r.on.what].r * 1.1, { hangs: true }); c.restore(); } }
      }
      const a = (r.clock - r.after) / 0.6; if (a >= 0 && a < 1) drawAfter(c, r.px, POOL.y, a, 60);
      if (g.part === 'seam' && r.t > 0.2 && r.t < 1.1) drawBurp(c, r.x, POOL.y, (r.t - 0.2) / 0.9);
      flicker(c, t);
      return;
    }
  },
  hears(e, host, g) {
    if (e.what === 'got') sound.playRoadStep([0, 4, 7, 9, 12][Math.min(4, g.have - 1)]); else if (e.what === 'miss') { sound.playHitImpact(false); host.shake(0.12); } else if (e.what === 'won') sound.playKnock();
  },
  runs(host, g) {
    if (g.round instanceof Leaps) { const r = g.round, was = heard.get(g) ?? ''; const now = ended(g) ? (g.t > THUMP ? 'sat' : g.t > LEAP.kicks ? 'lets' : 'hangs') : r.does; if (now === was) return; heard.set(g, now); if (now === 'looks') sound.playSplash(2); else if (now === 'leaps') { sound.playSplash(0); sound.playWhoosh(); host.shake(0.08); } else if (now === 'flat') { sound.playSplash(0); host.shake(0.1); } else if (now === 'hangs') { sound.playVineGrab(); host.shake(0.14); } else if (now === 'sat') sound.playLogKnock(false); return; }
    const r = g.round; if (!(r instanceof Pokes)) return; const p = seen.get(g) ?? { phase: 'quiet' as RingsPhase, does: 'strolls' as Does }; if (p.phase !== r.phase && r.does === 'pokes') { if (r.phase === 'rings') sound.playSplash(2); else if (r.phase === 'rise') { sound.playSplash(0); host.shake(0.06); } } if (p.does !== r.does && r.does === 'munches') sound.playLogKnock(false); p.phase = r.phase; p.does = r.does; seen.set(g, p);
  },
  /** go and stand over the nearest fruit; once his rings are there, on to the next */
  knows(g, h: GuardHim): GuardDoes {
    const r = g.round; if (g.part !== 'plays') return { off: true };
    // (one eye is shut: off, to the side with more room; and not back through the place before he is down again)
    if (r instanceof Leaps && ((r.does === 'looks' && r.locked) || r.does === 'leaps') && !r.stab) { const off = h.x - r.mid - r.to.x, to = JACK[r.at].x; if (Math.abs(off) < 76) return { goes: Math.abs(r.to.x) < 30 ? (off < 0 ? -1 : 1) : r.to.x > 0 ? -1 : 1 }; if ((to - r.to.x) * off <= 0 || Math.abs(to - r.to.x) < 76) return {}; }
    if (r instanceof Leaps) { const d = JACK[r.at].x - (h.x - r.mid); return Math.abs(d) < 24 ? {} : { goes: d > 0 ? 1 : -1 }; }
    if (!(r instanceof Pokes)) return { off: true };
    const rung = r.does === 'pokes' ? r.at(r.px) ?? r.on : r.on, left = r.fruits.filter((f) => f.is === 'hangs' && f !== rung), f = left.sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0] ?? rung; if (!f) return {};
    const d = f.x - h.x, X = h.x - r.mid, goes = d > 0 ? 1 : -1;
    // (under the long root: up from the stub, and along it between two spears; he creeps on into the rings, as one does who wants to get on, and hangs still in time)
    if (r.c.long) { if (h.hangs) return Math.abs(d) < 10 || (r.does === 'pokes' && Math.abs(r.px - h.x) < 90 && (r.phase !== 'rings' || r.u > 0.45)) ? {} : { goes }; if (h.grounded && h.y < POOL.y - r.c.long.up) return { ducks: true };
      // (on the bank: to its end, and a flick over to the long root)
      const side = X < 0 ? -1 : 1, back = (side < 0 ? 1 : -1) as 1 | -1; if (Math.abs(X) > POOL.half - 40) return { goes: back, ...(h.grounded && Math.abs(X) < POOL.half + 30 ? { jump: true } : {}) }; return h.grounded ? { jump: true } : Math.abs(X) > 60 ? { goes: back, jump: true } : { jump: true }; }
    if (Math.abs(d) < 14) return {}; if (!h.grounded) return { goes };
    // (a hop at the end of what he stands on)
    const on = r.c.roots.find((q) => X > q.a - 14 && X < q.b + 14), end = on ? (goes > 0 ? on.b - X : X - on.a) : 99; return end < 26 ? { goes, jump: true } : { goes };
  },
  /** (hanging still as the spear comes up, his toes are up: theV.ts) */
  hero(c, host, g) { const r = g.round, p = host.player; if (r instanceof Leaps && r.hangs) { /* (his hands up, and he lets himself down past the bough till he hangs from it: he stood on it, and in the next picture he hung) */ const u = Math.min(1, (r.last - LEAP.chair) / LEAP.lowers), k = u * u * (3 - 2 * u); return drawRopePose(c, 'f1', p.x, POOL.y - BOUGH + 26 - 104 * (1 - k), 0.06 * k * Math.sin(host.t * 2.2)); } return r instanceof Pokes && !!p.hanging && r.does === 'pokes' && (p.clawStill ?? 0) >= TOES.still && Math.abs(r.px - p.x) < 60 && drawRopeTuck(c, p, host.t, 1); },
};
const heard = new WeakMap<Guardian, string>(), seen = new WeakMap<Guardian, { phase: RingsPhase; does: Does }>();
GUARDIANS.diner = DINER;
export const LUNCH_REACH = RISERS.spear.half + HIM.half; export const RING_SECS = RINGS.rings;
export type { PieceHost };
