/**
 * bentTree — A TREE HE BENDS AND IS THROWN BY (ENG-STEPFOOT): a thumb pulls anywhere on the glass and the tree's tip, he on it, goes with the pull; it lifts, the
 * tree whips up straight and he flies the other way. Its one rule: TWICE AS FAR BENT IS TWICE AS FAR THROWN, always from the same place (the tip as the tree stands
 * straight) and at the tree's own slope, so all there is to say about a throw is how far it was bent, and to which side. No line of flight is drawn, ever.
 * THE BREATH (a stage may have one) bends the trees too, and only the trees: out pushes them left, in draws them right, whether he pulls or not. It adds to his pull, so the wind that blows
 * against him throws him further than his thumb can; his flight it leaves alone, or a throw would have a second reason that nobody sees.
 * Pure numbers; pieces/bentTreePiece.ts runs it.
 */
import { PHYS } from './physics.ts';
import { KEY_THUMB, KeyPresses, type KeysHeld, type ThumbReader } from './thumbs.ts';

export interface BentTreeRow {
  /** its foot */
  x: number; floor: number;
  /** a throw from the thumb's full bend lands this far off on its own level (px) */
  far: number;
  /** the mountain's breath is felt here; 'rough': his sleep is spoilt, and he breathes short, short, LONG (roughAt); 'row': one long breath for each of a row
   *  of trees, and a lesser one after it for who came too late (rowAt) */
  breath?: true | 'rough' | 'row';
  /** while he is on this one the mountain HOLDS its breath: nothing stirs anywhere, and a small pull of his own is enough. The one of smoke has laid a table here (smokeTable.ts), its middle this
   *  far right of the foot */
  still?: { table: number };
  /** a throw into nothing from here sets him one tree back (never two, never on Easy, and no more once he has missed three times on it); a tree with a flag at its foot is never left so */
  risk?: true; flag?: true;
  /** the floor he stands on by it (x0..x1): thrown onto that, he hops to the tree by himself */
  ledge?: { x0: number; x1: number };
  /** AN OLD TREE, thick and stiff: it gives to a thumb less, and the breath alone does not move it. Only who HOLDS it bent as the breath begins has the breath with him: it takes hold then */
  old?: true;
  /** A SLENDER TREE: the breath bends it further than another (BREATH.slim), seen as much when nobody pulls; so a soft pull of his is enough, with the wind */
  slim?: true;
  /** IT HAS GROWN LEANING: left alone it stands bent so far to the right (to the left: minus; a part of the thumb's full bend). Pulled against that it gives so much less, pulled with it so much more; as
   *  far as it is SEEN bent he flies, as ever */
  lean?: number;
  /** SOMEBODY'S BED: one sleeps round its foot. Bent softly (SOFT) it sleeps on; jerked, it stirs and the tree slips out of his hand. After three it has moved over, asleep */
  bed?: true;
  /** a throw from here goes to a piece of ground he WALKS on, not to a tree: its place (where to land); `guide`: the one of smoke goes ahead of him from there to the next tree, and sits down at its table */
  land?: { x: number; floor: number; guide?: true; /** on that walk the one of smoke stops here and looks out over the land till he is beside it (x) */ look?: number };
  /** A SLEEPER HOLDS IT DOWN: it lies bent over to the left as far as it goes. He comes to it, climbs on; the sleeper turns over and rolls off; and up it goes, with him */
  pinned?: true;
  /** hunters asleep on the way to it: the floors they are are the stage's own (x0..x1, `h` high on `floor`); looks only */
  sleepers?: ReadonlyArray<{ x0: number; x1: number; floor: number; h: number }>;
  /** he has arrived: he sits here a moment, hops down onto his feet, and the level is done */
  rest?: true;
  /** he sees the whole day from here, far below (bentDayLook.ts): the picture opens on it once, as he comes, till he pulls */
  day?: true;
  /** thrown onto here (world x), the level is done (a stage that ends by itself) */
  goal?: { x0: number; x1: number; floor: number };
  /** the mouth the breath goes through, close by (its middle): let go of this tree as it draws IN and it takes him, and the level is done; while it blows, or holds still, it spits him back */
  mouth?: { x: number; y: number; /** ... and it is not the end: it coughs him up through a smaller hole here, and out, onto the next tree of the row */ cough?: { x: number; y: number }; /** ... or it is the end, and there is a light in there */ light?: true };
}
export const BENT = {
  /** its height, tip to foot */ tall: 170,
  /** css px of pull for the thumb's full bend; under `dead` the tree only sways, and nobody is thrown */ pull: 75, dead: 12,
  /** a thumb that came down near the glass's edge has less: the full bend is this short of the edge, and never under `least` */ edge: 12, least: 30,
  /** the tip at the thumb's full bend: this far out and this far down, evenly all the way, so a little further bent is seen (px) */ out: 100, dip: 100,
  /** the throw's slope (rad): steep, for he goes up a mountain, and a phone is held upright */ slope: 1.274,
  /** from let go to thrown (s) */ whip: 0.1,
  /** a finger down and up this soon that went nowhere is a tap (ms): nobody is thrown by it */ tap: 280,
  /** nor by a thumb that slips as it lands: down and up this soon (ms), and no further than this (css px); nor by one that rests and creeps: under this much of a full bend */ slip: { ms: 450, px: 40 }, creep: 0.2,
} as const;
/** the breath (s): out, a still moment, in, a still moment; `adds`: at its height it bends every tree by this much of his thumb's full bend, all by itself */
export const BREATH = { out: 1.6, hold: 0.35, in: 1.6, adds: 0.45, /** ... and a slender one by this much */ slim: 0.65 } as const;
/** what the breath at its height adds to this tree's bend */
export const addsTo = (r: { slim?: true }): number => (r.slim ? BREATH.slim : BREATH.adds);
export const BREATH_ROUND = BREATH.out + BREATH.in + 2 * BREATH.hold;
/** the breath at t: 1 blowing out (to the left) at its height, -1 drawing in, 0 still */
export function breathAt(t: number): number {
  const u = ((t % BREATH_ROUND) + BREATH_ROUND) % BREATH_ROUND, hump = (v: number) => Math.sin(Math.PI * v) ** 0.8;
  if (u < BREATH.out) return hump(u / BREATH.out);
  const w = u - BREATH.out - BREATH.hold;
  return w > 0 && w < BREATH.in ? -hump(w / BREATH.in) : 0;
}

/** THE SPOILT SLEEP (s): two short breaths that give little, then the long one, and in again. `low`: how high a short one is, of the long one */
export const ROUGH = { short: 0.5, gap: 0.25, low: 0.25, long: 1.6, hold: 0.3, in: 1.05, rest: 0.25 } as const;
export const ROUGH_ROUND = 2 * (ROUGH.short + ROUGH.gap) + ROUGH.long + ROUGH.hold + ROUGH.in + ROUGH.rest;
export function roughAt(t: number): number {
  let u = ((t % ROUGH_ROUND) + ROUGH_ROUND) % ROUGH_ROUND;
  const hump = (v: number) => Math.sin(Math.PI * v) ** 0.8;
  for (let i = 0; i < 2; i++) { if (u < ROUGH.short) return ROUGH.low * hump(u / ROUGH.short); u -= ROUGH.short + ROUGH.gap; if (u < 0) return 0; }
  if (u < ROUGH.long) return hump(u / ROUGH.long);
  u -= ROUGH.long + ROUGH.hold;
  return u > 0 && u < ROUGH.in ? -hump(u / ROUGH.in) : 0;
}
/** ... and once somebody has missed three times on a tree, two long ones in a row (the same round, so the change is never felt but at its start) */
export function kindAt(t: number): number {
  let u = ((t % ROUGH_ROUND) + ROUGH_ROUND) % ROUGH_ROUND;
  const hump = (v: number) => Math.sin(Math.PI * v) ** 0.8, IN = ROUGH.in + 2 * ROUGH.short + 2 * ROUGH.gap - ROUGH.long - ROUGH.gap;
  for (let i = 0; i < 2; i++) { if (u < ROUGH.long) return hump(u / ROUGH.long); u -= ROUGH.long + (i ? ROUGH.hold : ROUGH.gap); if (u < 0) return 0; }
  return u < IN ? -hump(u / IN) : 0;
}
/** A ROW OF TREES, ONE BREATH FOR EACH (s): long; then a lesser one, enough for the plain ledge and never for the leaves; and in. Nobody stands a whole round */
export const ROW = { long: 1.6, hold: 0.35, less: 0.85, high: 0.7, in: 0.9, rest: 0.3 } as const;
export const ROW_ROUND = ROW.long + 2 * ROW.hold + ROW.less + ROW.in + ROW.rest;
export function rowAt(t: number): number {
  let u = ((t % ROW_ROUND) + ROW_ROUND) % ROW_ROUND;
  const hump = (v: number) => Math.sin(Math.PI * v) ** 0.8;
  if (u < ROW.long) return hump(u / ROW.long);
  u -= ROW.long + ROW.hold; if (u < 0) return 0;
  if (u < ROW.less) return ROW.high * hump(u / ROW.less);
  u -= ROW.less + ROW.hold;
  return u > 0 && u < ROW.in ? -hump(u / ROW.in) : 0;
}
/** AFTER A MISS NOBODY STANDS A WHOLE ROUND: the mountain holds its breath as he climbs back (`fades` s), and so long (s) after he sits there again comes the breath this tree wants */
export const AGAIN = { comes: 1.3, /** an old one is held before it: a little more time */ old: 1.6, fades: 0.25 } as const;
/** where in its round the breath begins that helps a throw to that side (s): out for the right, in for the left */
export function helpsFrom(way: true | 'rough' | 'row', side: 1 | -1): number {
  if (way === 'rough') return side > 0 ? 2 * (ROUGH.short + ROUGH.gap) : ROUGH_ROUND - ROUGH.in - ROUGH.rest;
  if (way === 'row') return side > 0 ? 0 : ROW_ROUND - ROW.in - ROW.rest;
  return side > 0 ? 0 : BREATH_ROUND - BREATH.in - BREATH.hold;
}
/** the length of a round */
export const roundOf = (way: true | 'rough' | 'row'): number => (way === 'rough' ? ROUGH_ROUND : way === 'row' ? ROW_ROUND : BREATH_ROUND);
/** THE PINNED TREE: how far it is bent under the sleeper; he is on it, it stirs, it rolls off (s) */
export const PINNED = { k: 1.33, near: 136, stirs: 0.9, rolls: 2 } as const;
/** THE COUGH (s): dark in there; the tickle, a lump that jumps up inside the rock, `hcks` times; the great breath in; and out, over the whole day */
export const COUGH = { dark: 1.5, tickle: 1.5, hcks: 3, draw: 0.8, flies: 2.8, high: 330 } as const;

/** a tree's bend: how far (1: the thumb's full bend) and the side its tip is on */
export interface Bend { k: number; side: -1 | 1 }
/** what a pull of (dx, dy) css px says; null under the dead zone. Straight down bends it back from where he looks */
export function pullOf(dx: number, dy: number, facing: 1 | -1, /** the full bend's length here (PullThumb.full) */ full: number = BENT.pull): Bend | null {
  const len = Math.hypot(dx, dy);
  if (len < BENT.dead) return null;
  return { k: Math.min(1, (len - BENT.dead) / (full - BENT.dead)), side: Math.abs(dx) < 6 ? (-facing as -1 | 1) : dx < 0 ? -1 : 1 };
}
/** an old tree: the thumb's full bend is this much of another's; the breath, if he held it as that began, adds this much; held: bent at least so far (of a full pull). */
export const OLD = { gives: 0.8, adds: 0.65, held: 0.45 } as const;
/** softly: bent faster than this (of a full bend, 1/s) it adds up, and at `wakes` the one asleep stirs (on Easy at half as much again); it calms down so fast; after so many it moves over */
export const SOFT = { rate: 1.1, wakes: 0.3, calms: 0.5, moves: 3 } as const;
/** NO DEAD ENDS: after so many tries on a tree (or after `few`, once he has been on it `long` s) the one of smoke takes hold with him: any pull back, however far and whenever, bends it as far as it asks for.
 *  A try is a pull to the side the tree wants; thrown the other way on purpose he learns nothing and is given nothing. A tree he has been past already is never asked for twice */
export const HELP = { after: 4, few: 2, long: 7, comes: 0.25 } as const;
/** a tree's leaves take him out of the air when he comes this near their middle, which is this far over the tip (px, from his middle, `mid` over his feet) */
export const CROWN = { r: 60, over: 14, mid: 36, /** an old tree's is wider */ old: 20 } as const;
/** a pull and the breath together: one bend. An old tree: `took`, the breath had hold of it as it began */
export function withBreath(p: Bend, breath: number, old = false, took = false, lean = 0, /** addsTo(row) */ adds: number = BREATH.adds): Bend {
  const s = lean + (old ? p.side * p.k * OLD.gives - (took ? OLD.adds * breath : 0) : p.side * p.k - adds * breath);
  return { k: Math.abs(s), side: s < 0 ? -1 : 1 };
}
/** the tip, bent (from the foot) */
export function tipAt(b: Bend): { x: number; y: number } { return { x: b.side * BENT.out * b.k, y: -BENT.tall + BENT.dip * b.k }; }

/** how far off a throw at (vx, vy up) comes down to a floor `down` px under where it began (over it: minus); null: it never gets up there */
export function landsAt(vx: number, up: number, down: number, dt = 1 / 120): number | null {
  let x = 0, y = 0, vy = -up;
  for (let i = 0; i < 2400; i++) { vy = Math.min(PHYS.maxFall, vy + (vy < 0 ? PHYS.gravUp : PHYS.gravDown) * dt); x += vx * dt; y += vy * dt; if (vy > 0 && y >= down) return i && y - vy * dt <= down + 1 ? x : null; }
  return null;
}
const SPEEDS = new Map<number, number>();
/** the speed that throws him `far` px, from the straight tip to the tree's own level */
export function speedFor(far: number): number {
  const key = Math.round(far), was = SPEEDS.get(key);
  if (was !== undefined) return was;
  let lo = 0, hi = 4000;
  for (let i = 0; i < 40; i++) { const v = (lo + hi) / 2; if ((landsAt(v * Math.cos(BENT.slope), v * Math.sin(BENT.slope), BENT.tall) ?? 0) < far) lo = v; else hi = v; }
  SPEEDS.set(key, hi);
  return hi;
}
/** the throw a bend ends in */
export function throwOf(row: BentTreeRow, b: Bend): { vx: number; up: number } {
  const v = speedFor(row.far * b.k);
  return { vx: -b.side * Math.cos(BENT.slope) * v, up: Math.sin(BENT.slope) * v };
}
/** the bend that throws him `dx` px off, onto a floor `up` px over the tree's own; null: none up to `most` */
export function bendFor(row: BentTreeRow, dx: number, up: number, most = 1 + addsTo(row)): Bend | null {
  for (let k = 0.05; k <= most + 1e-6; k += 0.01) { const t = throwOf(row, { k, side: -1 }), x = landsAt(t.vx, t.up, BENT.tall - up); if (x !== null && x >= Math.abs(dx)) return { k, side: dx > 0 ? -1 : 1 }; }
  return null;
}

/** an arrow bends it so fast (full bends a second): slower than what wakes who sleeps at its foot (SOFT.rate) */
export const KEYS = { rate: 0.9 } as const;
/** ONE THUMB PULLS, from wherever it lies; a second finger is not looked at */
export class PullThumb implements ThumbReader {
  private id: number | null = null;
  private x0 = 0; private y0 = 0; private t0 = 0; private wide = 0;
  dx = 0; dy = 0;
  /** let go with this pull, or tapped, and nobody has looked yet */
  let: { dx: number; dy: number; full: number } | null = null;
  tapped = false;
  /** a finger of his is on the glass */
  get on() { return this.id !== null; }
  /** the glass (css px); unset: no edge is known */
  glass: { w: number; h: number } | null = null;
  /** how long the full bend is for THIS thumb, from where it came down and the way it pulls: BENT.pull, or what it has to the edge */
  full(dx: number, dy: number): number {
    const len = Math.hypot(dx, dy), g = this.glass;
    if (!g || len < 1 || this.id === KEY_THUMB) return BENT.pull;
    const to = (at: number, d: number, size: number) => (d < 0 ? at / -d : d > 0 ? (size - at) / d : Infinity) * len;
    return Math.max(BENT.least, Math.min(BENT.pull, Math.min(to(this.x0, dx, g.w), to(this.y0, dy, g.h)) - BENT.edge));
  }
  /** (a finger takes it from the keys) */
  down(id: number, x: number, y: number, t: number) { if (this.id !== null && this.id !== KEY_THUMB) return; this.id = id; this.x0 = x; this.y0 = y; this.t0 = t; this.dx = this.dy = this.wide = 0; }
  move(id: number, x: number, y: number) { if (id !== this.id) return; this.dx = x - this.x0; this.dy = y - this.y0; this.wide = Math.max(this.wide, Math.hypot(this.dx, this.dy)); }
  up(id: number, t: number) { if (id !== this.id) return; this.id = null; if (t - this.t0 <= BENT.slip.ms && this.wide < BENT.slip.px + 1) this.tapped = true; else this.let = { dx: this.dx, dy: this.dy, full: this.full(this.dx, this.dy) }; this.dx = this.dy = 0; }
  reset() { this.id = null; this.let = null; this.tapped = false; this.dx = this.dy = this.goes = 0; this.pressed.reset(); }
  /** THE KEYS (ENG-W6MUD): an arrow held bends it that way, more and more, and let go of it stays so; the other arrow brings it back, and over; Jump lets go. On a straight tree Jump is a tap */
  keys(h: KeysHeld, dt: number) {
    const q = this.pressed.since(h, dt);
    if (q.jump) {
      if (this.id === null) this.tapped = true; else if (this.id === KEY_THUMB) { this.id = null; this.let = { dx: this.dx, dy: 0, full: BENT.pull }; this.dx = 0; }
      this.goes = 0; return;
    }
    if (q.left) this.goes = -1; else if (q.right) this.goes = 1; else if (!(this.goes < 0 ? h.left : h.right)) this.goes = 0;
    if (!this.goes || (this.id !== null && this.id !== KEY_THUMB)) return;
    // (from as little as the tree feels; and nothing in between as it goes over to the other side)
    if (this.id === null) { this.id = KEY_THUMB; this.dx = this.dy = 0; }
    const x = this.dx + this.goes * KEYS.rate * (BENT.pull - BENT.dead) * dt;
    this.dx = Math.abs(x) < BENT.dead ? this.goes * BENT.dead : Math.max(-BENT.pull, Math.min(BENT.pull, x));
  }
  private goes: -1 | 0 | 1 = 0;
  private readonly pressed = new KeyPresses();
}
