/**
 * w5Feast — THE FEAST AT BUG SIZE (ENG-W5D; World 5's 5-3 pieces, laid by data: direct/lay.ts Beat via FeastBeat; run by w5Play.ts,
 * drawn by w5FeastLook.ts). He is as small as a bug on a giant tea table, and he mustn't eat anything. Most of these are kinds the engine
 * already has with one new thing each:
 *   cubes     sugar: hard blocks, 1 to 3 high (stairs up a cake hill)
 *   cream     SOFT ground exactly (w5Kit.ts SOFT, stepSoft: untouched), a low dollop he walks onto
 *   jellies   the engine's bouncy cap as a BRIDGE of 2 to 4: a landing sends a wobble along it, and a hop that lands as a jelly swells
 *             goes a little higher (never needed)
 *   cookies   the engine's crumbling floor: it cracks where he stands, breaks after 1.1 s, and grows back as every crumbling floor does
 *             (regrow.ts, Matt's 30-35 s, off screen; whole on every set-back). Only over a low floor or a jelly he gets out of
 *   drops     LET IT BREAK: a cookie over a big jelly under a cake cliff too high for any jump. The crumbs set the jelly heaving: while
 *             the cookie is gone it throws him over the cliff
 *   beetles   a sleeping shell that rises and sinks on its breath: a hard step, never wakes, never hurts
 *   sniffs    a hard cake he bumps: he leans in and sniffs, Dot tugs him back half a step, he goes on. He never eats
 *   ribbons   a climb with a ribbon's look, a ledge at its top and a floor under its foot
 *   cloths    tablecloth ground; far: the things standing far off on the table, slow and dim
 *   icing     a moss run (mossSlide.ts) with an icing look, both ends on a floor
 *
 * The rules here are pure (numbers in, numbers out); FeastPlay keeps one run's state in ONE object made by newFeast(row), on its own
 * clock, and restartRoom puts a room's rows back to it. Nothing here costs a heart; falls cost what falls cost. No stage id, world
 * number, seed or x of its own.
 */
import { notBehind } from './dotGuide.ts';
import { airStep, FORGIVE, PHYS } from './physics.ts';
import type { MossRun } from './mossSlide.ts';
import type { Platform, PlayerState, Vine } from './types.ts';

// ───────────────────────────── the words (the lead's, 12-22: briefs-1222/direct-53.txt) ─────────────────────────────

export const FEAST_TEACH = {
  jelly: 'Jelly! Land on it and bounce.',
  cookie: 'Cookies crack. Don\'t stand about.',
  shell: 'Shells, yes. Cream, no.',
  /** the first, second and third sniff of a stage (Dot, Pokey, Dot); a fourth says nothing */
  sniff1: 'Pokey. No.',
  sniff2: 'I was only smelling it.',
  sniff3: 'No smelling either.',
} as const;

// ───────────────────────────── the sizes and numbers ─────────────────────────────

/** half his body as the walls hold it (engine.ts), and how far his middle may hang past an end and still stand (his 44 x 0.26) */
const HALF = 19, STAND = 11;

export const CUBE = { w: 60, h: 56, most: 3 } as const;
/** cream: its walking height over the floor (the lip's hoist, FORGIVE.mantle 26 less the frame's own 3 px of fall, walks him onto it), its
 *  shortest and longest */
export const CREAM = { up: 20, min: 90, max: 480, h: 40, sink: 3 } as const;

export const JELLY = {
  w: 96, h: 70,
  /** the air between two jellies, and between an end jelly and its bank: never over `most`, so no fall between them at any speed (a foot
   *  holds STAND past an end on both sides: 22) */
  gap: 16, most: 20,
  /** the swell's throw (times the plain bounce) and its window round the moment the wobble arrives (s before, s after) */
  swell: 1.15, early: 0.12, late: 0.2,
  /** how long a landing's squash rings on (s; look only) */
  ring: 0.9,
  /** the far bank must be this long and hard (px): a plain bounce or a swell off the last jelly at a full run lands on it */
  bank: 340,
} as const;

export const COOKIE = {
  w: 130, thin: 26, h: 40,
  /** the way on with every cookie gone: a low floor under them all no deeper than this under the far bank (a plain hop, 108, with room) */
  climb: 96,
  /** and at least this far under the cookies (px): a drop to see, and room for him under one */
  low: 60,
  most: 90,
  /** he sees it go: cracked through from this share of its hold (look only) */
  second: 0.55,
} as const;

/**
 * A COOKIE RUN OVER A REAL DROP (the lead, 12-22, for Matt's "factoring in difficulty"): he drops onto it from a ledge he cannot hop back
 * up to, so from the first cookie it is on or down, and a fall makes every cookie whole (engine.ts crumbledWhole). Matt's regrow (30 to
 * 35 s, off screen) is untouched: nobody is ever left standing safe with the way on gone
 */
export const RUN = {
  /** the near ledge stands this far or more over the cookies: out of reach of two jumps and the lip's hoist (feastPlay.test.ts flies it:
   *  the highest he gets is under 218), with room; and no more than `down`: past it a phone held sideways does not show him the cookie */
  up: 230, down: 250,
  most: 4, ledge: 160,
  /** its first cookie holds this long (s), to land and look; every other holds as a cookie does */
  hold: 1.8,
  /** a flag on hard ground this near before its edge */
  flag: 700,
} as const;
/** how long a cookie holds (s): the engine's crumbling floor (Platform.creak ?? 1.1) */
export const HOLD = 1.1;

export const DROP = {
  /** the cookie's ledge over the big jelly's top (px); the jelly's height; the air at the cookie's near end */
  fall: 90, h: 96, gap: 8,
  /** between the near ledge's end and the cliff's face (px): the cookie, and open jelly past it */
  min: 200, max: 250,
  /** the cliff over the near ledge (px): over every jump from the ledge or the cookie (108 + a second 77 + the lip's 26 = 211), and over a
   *  plain bounce with a second jump (181 + 77 + 26 - 90 = 194), and inside the throw */
  cliffMin: 232, cliffMax: 266,
  /** the throw while the crumbs have it heaving: its rise from the jelly's top (px) */
  rise: 384,
  /** the throw carries him this far past the cliff's edge (px) if he steers toward it or not at all */
  over: 84,
  /** the hint, if the level gives one: after this long by it (s), or stood still on its near ledge this long */
  hint: 8, stood: 3,
} as const;

export const BEETLE = {
  w: 120, h: 78,
  /** its shell's top over the floor (px) at the middle of its breath, the flat of the shell he stands on (px wide), the breath */
  up: 64, span: 92, amp: 3, period: 3.4,
} as const;

export const SNIFF = {
  w: 72, h: 60,
  /** he leans in and sniffs, she tugs, he is half a step back: 0.95 s in all */
  lean: 0.5, tug: 0.45, back: 24,
  /** never twice in a row: this long after one before any cake stops him again (s) */
  again: 8,
  /** hard floor this far either side of a cake (px), the next cake this far off, at most this many in a stage */
  clear: 110, apart: 600, most: 4,
  /** how near its side he is stopped (px) */
  touch: 3,
  /** his lean (rad); Dot's drawn size as she pulls, and how far behind his middle she is (px) */
  tilt: 0.2, dot: 0.62, at: 46,
} as const;

export const RIBBON = { w: 40, ledge: 40, foot: 100, speed: 220 } as const;
export const FAR = {
  par: 0.22,
  /** its foot is sunk this far under the ground's line in front of it (px); the ground is read over this width at the least, and a
   *  step in it moves the foot over this share of that width (all the way by the time its middle is past the step) */
  sink: 14, span: 360, ease: 0.5,
  /** it stands while no one real drop takes more than this share of its width (footGone) */
  stands: 0.62,
  /** the far table's edge down the view (a share of its height), how far the things sit in over it, a small thing's place every so far, and the room
   *  the row's own take (px on the screen) */
  line: 0.43, sit: 9, apart: 168, room: 150,
} as const;
export type FarKind = 'fork' | 'spoon' | 'teapot' | 'cup' | 'cakes';

// ───────────────────────────── what a stage holds (W5Extras.feast) ─────────────────────────────

export interface CubeCol { x: number; y: number; n: number; id: number }
export interface Cream { x0: number; x1: number; y: number }
export interface JellyBridge { x0: number; y: number; n: number; gap: number; ids: number[]; foot: number }
export interface Cookie { x: number; y: number; id: number; /** one of a run over a real drop: the run's two ends */ run?: { x0: number; x1: number } }
export interface CookieDrop { x0: number; x1: number; y: number; cliff: number; cookie: number; jelly: number; foot: number; dir: 1 | -1; hint?: string; fly?: string }
export interface Beetle { x: number; y: number; id: number; flip?: true }
export interface SniffCake { x: number; y: number; id: number; take: 0 | 1 | 2 }
export interface Ribbon { x: number; top: number; bottom: number; vineId: number }
export interface Cloth { x0: number; x1: number; y: number; bottom: number; cake?: true }
export interface FarThing { kind: FarKind; x: number; y: number; h: number; flip?: true }

export interface FeastRow {
  cubes: CubeCol[]; cream: Cream[]; bridges: JellyBridge[]; cookies: Cookie[]; drops: CookieDrop[]; beetles: Beetle[]; sniffs: SniffCake[];
  ribbons: Ribbon[]; cloths: Cloth[]; far: FarThing[]; icing: Array<{ pts: ReadonlyArray<{ x: number; y: number }> }>;
}

/** what a beat may lay (direct/lay.ts Beat). Heights are the y of a floor's top; an x is a piece's middle unless it says x0..x1 */
export interface FeastBeat {
  /** SUGAR CUBES: a column `n` high (1 to 3, default 1) on the floor at `floor`. Never a step of more than one cube on the way on */
  cubes?: Array<{ x: number; floor: number; n?: 1 | 2 | 3 }>;
  /** CREAM lying on a floor from x0 to x1: SOFT ground. Hard ground past both ends (where a wiggle sets him down) */
  cream?: Array<{ x0: number; x1: number; floor: number }>;
  /** A WOBBLY JELLY BRIDGE: `n` jellies (2 to 4) from x0 on, their tops at `y`, `gap` px of air between (default 16, never over 20).
   *  `petalOver`: a hidden petal over that jelly (0 the first), only for a swell and a second jump */
  jellies?: Array<{ x0: number; y: number; n: 2 | 3 | 4; gap?: number; petalOver?: number }>;
  /** COOKIE LEDGES: `n` in a row from x0 on, tops at `y`, `apart` px between (default 60). Only over a low floor or a jelly he gets out of.
   *  `drop`: a run over a real drop, dropped onto from a ledge RUN.up or more over it (Easy may lay a low floor under the same row) */
  cookies?: Array<{ x0: number; y: number; n?: number; apart?: number; drop?: true }>;
  /** LET IT BREAK: the near ledge ends at x0 and the cliff's face is at x1 (either way round), the ledge and the cookie at `y`, the
   *  cliff's top at `cliff`. The cookie and the big jelly are laid here; the ledge and the cliff are the level's floors. `hint`: Dot's
   *  line when he is stuck by it; `fly`: hers as he sails over */
  cookieDrops?: Array<{ x0: number; x1: number; y: number; cliff: number; hint?: string; fly?: string }>;
  /** SLEEPING BEETLES: a hard shell to step on */
  beetles?: Array<{ x: number; floor: number; flip?: true }>;
  /** A CAKE HE SNIFFS: a hard cake to hop; bumped, the sniff (SNIFF). At most 4 a level, 600 px apart, hard floor both sides */
  sniffs?: Array<{ x: number; floor: number; take?: 0 | 1 | 2 }>;
  /** A HANGING RIBBON: a climb at x from a ledge's height `top` down to `bottom`; a ledge ends within 40 px of it at `top` */
  ribbons?: Array<{ x: number; top: number; bottom: number }>;
  /** TABLECLOTH ground: a hard floor x0..x1 at `y`, drawn as the table's cloth; `cake`: drawn as cake with icing on (a cake hill, a cliff) */
  cloths?: Array<{ x0: number; x1: number; y: number; cake?: true }>;
  /** THE FAR TABLE: things standing far off on it like towers (never a floor): `x` where the camera has them in its middle, `h` how
   *  tall. Each stands on the feast's own ground in front of it (farFoot); `floor`: where, over ground the feast did not lay */
  farTable?: Array<{ kind: FarKind; x: number; floor: number; h?: number; flip?: true }>;
  /** AN ICING SLOPE: a slide (mossSlide.ts) along `pts` (x rising), a floor meeting it at both ends */
  icing?: Array<{ pts: Array<{ x: number; y: number }> }>;
}

// ───────────────────────────── the jelly's wobble ─────────────────────────────

/** one bounce's air time (s) from a throw of v px/s, back down at the height it left */
export const hopTime = (v: number): number => v / PHYS.gravUp + Math.sqrt((v * v) / (PHYS.gravUp * PHYS.gravDown));
/** how high a throw of v px/s rises (px) */
export const riseOf = (v: number): number => (v * v) / (2 * PHYS.gravUp);
/** the throw that rises h px */
export const throwFor = (h: number): number => Math.sqrt(2 * PHYS.gravUp * h);

/** a jelly: seconds since he last landed on it, and seconds until the wobble reaches it (under 0: it has come; Infinity: none) */
export interface JellyState { hit: number; due: number }
export const newJelly = (): JellyState => ({ hit: Infinity, due: Infinity });
export const stepJelly = (s: JellyState, dt: number): JellyState => ({ hit: s.hit + dt, due: s.due - dt < -JELLY.late ? Infinity : s.due - dt });
/** is it swelling now (a landing now goes higher)? */
export const swelling = (s: JellyState): boolean => s.due <= JELLY.early && s.due >= -JELLY.late;
/** how swollen it looks (0..1): up as the wobble comes, down as it goes on */
export const swellU = (s: JellyState): number =>
  !(s.due < 2 * JELLY.early) ? 0 : s.due > 0 ? 1 - s.due / (2 * JELLY.early) : Math.max(0, 1 + s.due / JELLY.late);
/** he lands on jelly i of a bridge: how hard it throws him (times the plain bounce), and the wobble sent on both ways: it reaches the next
 *  jelly just as a straight hop to it lands */
export function landJelly(b: readonly JellyState[], i: number): { k: number; b: JellyState[] } {
  const k = swelling(b[i]) ? JELLY.swell : 1;
  const T = hopTime(PHYS.bounceV * k);
  return { k, b: b.map((_, j) => (j === i ? { hit: 0, due: Infinity } : { hit: b[j].hit, due: T * Math.abs(j - i) })) };
}
/** its picture's stretch (about its foot): a damped ring after a landing, a bulge as the wobble comes, a slow breath always */
export function jellyShape(s: JellyState, t: number, heave = 0): { sx: number; sy: number } {
  const r = s.hit < JELLY.ring ? Math.exp(-s.hit * 5) * Math.cos(s.hit * 22) * 0.3 : 0;
  const u = swellU(s) * 0.16 + heave * (0.12 + 0.05 * Math.sin(t * 9)) + 0.012 * Math.sin(t * 2.2);
  const sy = 1 - r + u;
  return { sx: 1 + r * 0.55 - u * 0.4, sy };
}
/** the height over a jelly's top (px) of its hidden petal: in reach (34 px round the point 20 over his feet, engine.ts) of a swell and a
 *  second jump, out of reach of a plain bounce and a second jump */
export const PETAL_OVER = Math.round((riseOf(PHYS.bounceV) + riseOf(PHYS.bounceV * JELLY.swell)) / 2 + riseOf(PHYS.doubleV) + 20 + 34);

// ───────────────────────────── the beetle's breath ─────────────────────────────

/** its shell's top at t s on its own clock (px; y down) */
export const shellTop = (b: { y: number }, t: number): number => b.y - BEETLE.up - BEETLE.amp * Math.sin((t * 2 * Math.PI) / BEETLE.period);

// ───────────────────────────── the sniff ─────────────────────────────

/** `n`: how many of the three lines have been read (FeastPlay.heard): the next tug says the one after. A sniff he jumps out of, or a line
 *  Dot's queue never showed, is not one */
export interface SniffState { done: boolean[]; on: { i: number; t: number; x: number; dir: 1 | -1 } | null; since: number; n: number }
export const newSniff = (n: number): SniffState => ({ done: Array.from({ length: n }, () => false), on: null, since: Infinity, n: 0 });
/** the sniffs' three lines, in order (Dot, Pokey, Dot) */
const SNIFF_LINES: readonly string[] = [FEAST_TEACH.sniff1, FEAST_TEACH.sniff2, FEAST_TEACH.sniff3];
/** which cake he bumps this frame: walking on the ground into its side at its floor, or -1 */
export function bumped(cakes: readonly SniffCake[], p: { x: number; y: number; grounded: boolean }, steer: -1 | 0 | 1): number {
  if (!p.grounded || steer === 0) return -1;
  return cakes.findIndex((c) => Math.abs(p.y - c.y) < 2 && (steer > 0 ? Math.abs(c.x - SNIFF.w / 2 - HALF - p.x) : Math.abs(p.x - (c.x + SNIFF.w / 2 + HALF))) <= SNIFF.touch);
}
/** one frame of the sniff: a new one begins at the cake he bumps (once a cake, never within SNIFF.again s of the last); `x`: where he is held */
export function stepSniff(s: SniffState, cakes: readonly SniffCake[], p: { x: number; y: number; grounded: boolean }, steer: -1 | 0 | 1, dt: number): { s: SniffState; x?: number; began?: true; tugged?: true; ended?: true } {
  if (!s.on) {
    const since = s.since + dt, i = since >= SNIFF.again ? bumped(cakes, p, steer) : -1;
    if (i < 0 || s.done[i]) return { s: { ...s, since } };
    const done = s.done.map((d, j) => d || j === i);
    return { s: { done, on: { i, t: 0, x: p.x, dir: steer as 1 | -1 }, since: 0, n: s.n }, x: p.x, began: true };
  }
  const t = s.on.t + dt, end = SNIFF.lean + SNIFF.tug;
  const u = Math.max(0, Math.min(1, (t - SNIFF.lean) / SNIFF.tug));
  const x = s.on.x - s.on.dir * SNIFF.back * (1 - (1 - u) * (1 - u));
  if (t >= end) return { s: { ...s, on: null, since: 0 }, x, ended: true };
  return { s: { ...s, on: { ...s.on, t }, since: 0 }, x, ...(s.on.t < SNIFF.lean && t >= SNIFF.lean ? { tugged: true as const } : {}) };
}

// ───────────────────────────── LET IT BREAK: the flight ─────────────────────────────

export const DROP_V = throwFor(DROP.rise);
/** the throw's speed across (px/s): he comes down DROP.over past the cliff's edge */
export function dropCarry(d: Pick<CookieDrop, 'x1' | 'y' | 'cliff' | 'dir'>, x: number): number {
  const fall = DROP.rise - (d.y + DROP.fall - d.cliff);
  const T = DROP_V / PHYS.gravUp + Math.sqrt((2 * Math.max(0, fall)) / PHYS.gravDown);
  return Math.max(0, ((d.x1 - x) * d.dir + DROP.over) / T) * d.dir;
}
export type DropSteer = (s: { t: number; thrown: boolean; x: number }) => -1 | 0 | 1;
/**
 * one fall from the breaking cookie, flown on the engine's own air step at its 30 frames a second, on Easy's or Normal's hoist: from x
 * (his middle, at the cookie's height, going vx), steered by `steer` (toward the cliff +1, away -1), until he stands on the cliff or the
 * near ledge ('jelly': still bouncing after 12 s). `heaving` false: the jelly's plain bounce; `jump2`: a second jump at the top of each throw
 */
export function flyDrop(d: Pick<CookieDrop, 'x0' | 'x1' | 'y' | 'cliff' | 'dir'>, x: number, steer: DropSteer, o: { easy: boolean; vx?: number; vy?: number; heaving?: boolean; jump2?: boolean }): { end: 'cliff' | 'ledge' | 'jelly'; throws: number; past: number } {
  const dt = 1 / 30, D = d.dir, mantle = (o.easy ? FORGIVE.easy : FORGIVE.normal).mantle, top = d.y + DROP.fall;
  // (measured the way he goes: the ledge ends at 0, the cliff's face stands at w)
  const w = (d.x1 - d.x0) * D;
  const b = { x: (x - d.x0) * D, y: d.y, vx: (o.vx ?? 0) * D, vy: o.vy ?? 0 };
  let throws = 0, carry = 0, two = true;
  for (let t = 0; t < 12; t += dt) {
    const s = steer({ t, thrown: throws > 0, x: b.x });
    if (s < 0) carry = 0;
    const y0 = b.y;
    airStep(b, dt, s, false, s === 0);
    if (carry > 0 && b.vx < carry) b.vx = carry;
    if (o.jump2 && two && throws > 0 && b.vy > -60) { b.vy = -PHYS.doubleV; two = false; }
    // (the two faces: a hoist onto the top from just under it, else a wall)
    if (b.x + HALF > w && b.y > d.cliff && y0 > d.cliff) {
      if (b.y <= d.cliff + mantle && b.vy >= -120) return { end: 'cliff', throws, past: b.x - w };
      b.x = w - HALF; if (b.vx > 0) b.vx = 0;
    }
    if (b.x - HALF < 0 && b.y > d.y && y0 > d.y) {
      if (b.y <= d.y + mantle && b.vy >= -120) return { end: 'ledge', throws, past: b.x };
      b.x = HALF; if (b.vx < 0) b.vx = 0;
    }
    if (b.vy >= 0) {
      if (y0 <= d.cliff && b.y >= d.cliff && b.x + STAND > w) return { end: 'cliff', throws, past: b.x - w };
      if (y0 <= d.y && b.y >= d.y && b.x - STAND < 0) return { end: 'ledge', throws, past: b.x };
      if (b.y >= top) {
        b.y = top;
        throws++;
        two = true;
        b.vy = -(o.heaving === false ? PHYS.bounceV : DROP_V);
        carry = o.heaving === false || s < 0 ? 0 : Math.abs(dropCarry(d, d.x0 + b.x * D));
        if (b.vx < carry) b.vx = carry;
      }
    }
  }
  return { end: 'jelly', throws, past: b.x - w };
}
/** the ways a thumb goes through it, by name: every one that does not steer away must clear the cliff; away, the ledge or the cliff */
export const DROP_STEERS: Record<string, { away: boolean; f: DropSteer }> = {
  still: { away: false, f: () => 0 },
  toward: { away: false, f: () => 1 },
  'toward once thrown': { away: false, f: (s) => (s.thrown ? 1 : 0) },
  'away till thrown, then off': { away: false, f: (s) => (s.thrown ? 0 : -1) },
  'away till thrown, then toward': { away: false, f: (s) => (s.thrown ? 1 : -1) },
  away: { away: true, f: () => -1 },
  'away once thrown': { away: true, f: (s) => (s.thrown ? -1 : 0) },
};

/** LET IT BREAK's faults (none: it may be laid): its sizes, then every fall flown (flyDrop) from every spot on the cookie, standing or
 *  walking, on both settings; and the cliff out of reach of every jump and of the plain bounce */
export function dropFaults(d: Pick<CookieDrop, 'x0' | 'x1' | 'y' | 'cliff' | 'dir'>): string[] {
  const out: string[] = [], at = `the cookie drop at ${d.x0}..${d.x1}`;
  const w = (d.x1 - d.x0) * d.dir, r = d.y - d.cliff;
  if (w < DROP.min || w > DROP.max) out.push(`${at}: ${w} px from its ledge to the cliff (${DROP.min} to ${DROP.max})`);
  if (r < DROP.cliffMin) out.push(`${at}: its cliff is ${r} px over the ledge, in reach of a jump (${DROP.cliffMin} or more)`);
  if (r > DROP.cliffMax) out.push(`${at}: its cliff is ${r} px over the ledge, over the throw (${DROP.cliffMax} at most)`);
  if (out.length) return out;
  const spots = Array.from({ length: 9 }, (_, i) => d.x0 + d.dir * (DROP.gap - STAND + 1 + (i * (COOKIE.w + 2 * STAND - 2)) / 8));
  for (const easy of [false, true]) {
    for (const x of spots) for (const vx of [-PHYS.maxRun, 0, PHYS.maxRun]) for (const [name, s] of Object.entries(DROP_STEERS)) {
      const f = flyDrop(d, x, s.f, { easy, vx });
      // (caught by the ledge's lip as the cookie went, he never fell: he stands where he came from)
      if (s.away ? f.end === 'jelly' : f.end === 'jelly' || (f.end === 'ledge' && f.throws > 0)) out.push(`${at}: a fall from ${Math.round(x)} at ${vx} px/s, steered ${name}${easy ? ' (Easy)' : ''}, ends on the ${f.end}`);
    }
    // (without the drop: hops off the ledge onto the plain jelly, a second jump at the top; and a jump, twice, from the cookie's far end)
    for (const jump2 of [false, true]) {
      if (flyDrop(d, d.x0 + d.dir * 40, () => 1, { easy, vx: PHYS.maxRun * d.dir, heaving: false, jump2 }).end === 'cliff') out.push(`${at}: a plain bounce${jump2 ? ' and a second jump' : ''} clears its cliff${easy ? ' (Easy)' : ''}`);
    }
    if (riseOf(PHYS.jumpV) + riseOf(PHYS.doubleV) + FORGIVE[easy ? 'easy' : 'normal'].mantle >= r) out.push(`${at}: a double jump reaches its cliff`);
  }
  return out;
}

// ───────────────────────────── the far table's foot, and the notches ─────────────────────────────

/** a low cloth with a higher one right against each side (a drop's pit, the floor under a row of cookies): the lower neighbour's top, and
 *  whether that wall is cake; null when it is no notch */
export function notchOf(c: Cloth, all: readonly Cloth[]): { top: number; cake: boolean } | null {
  const l = all.find((q) => q !== c && Math.abs(q.x1 - c.x0) < 2 && q.y < c.y - 20), r = all.find((q) => q !== c && Math.abs(q.x0 - c.x1) < 2 && q.y < c.y - 20);
  return l && r && c.x1 - c.x0 < 1400 ? { top: Math.max(l.y, r.y), cake: !!l.cake || !!r.cake } : null;
}
/**
 * where a far thing's foot stands while it is drawn `w` wide with its middle at x (world px): on the lowest ground in front of it, so it never hangs in the
 * air over a slope or a lower floor (the lead, 12-22: the far cake hung over 5-69's icing). It reads the ground the feast laid: cloths (a
 * notch as its wall's top, since the wall hides what is behind it) and icing; a step comes in as the thing passes over it, never at once.
 * `y` where there is none
 */
export function farFoot(row: Pick<FeastRow, 'cloths' | 'icing'>, x: number, w: number, y: number): number {
  const half = Math.max(w, FAR.span) / 2, x0 = x - half, x1 = x + half;
  const over: Array<{ y: number; w: number }> = [];
  const add = (a: number, b: number, at: number) => { const w = Math.min(b, x1) - Math.max(a, x0); if (w > 0) over.push({ y: at, w }); };
  for (const c of row.cloths) add(c.x0, c.x1, notchOf(c, row.cloths)?.top ?? c.y);
  for (const m of row.icing) for (let i = 1; i < m.pts.length; i++) {
    const a = m.pts[i - 1], b = m.pts[i], at = (x: number) => a.y + ((b.y - a.y) * (Math.max(a.x, Math.min(b.x, x)) - a.x)) / (b.x - a.x);
    add(a.x, b.x, Math.max(at(x0), at(x1)));
  }
  const high = Math.min(...over.map((o) => o.y));
  if (!over.length) return y;
  return Math.max(...over.map((o) => high + (o.y - high) * Math.min(1, o.w / ((x1 - x0) * FAR.ease)))) + FAR.sink;
}
/** a far thing over a WIDE real drop has no ground to stand on: how far its foot is gone into the haze there (0..1), by the share of its width
 *  one hole takes. A narrow one takes too little: the thing stands crisp on the ledges both sides (5-3 has 29 drops, one of them wide) */
export function footGone(x: number, w: number, holes: ReadonlyArray<{ x0: number; x1: number }>): number {
  let share = 0;
  for (const h of holes) share = Math.max(share, (Math.min(h.x1, x + w / 2) - Math.max(h.x0, x - w / 2)) / w);
  const u = Math.max(0, Math.min(1, (share - FAR.stands) / (1 - FAR.stands) * 1.4));
  return u * u * (3 - 2 * u);
}
/** the REAL drops of a laid level (nothing solid and no slide at any depth, between its first ground and its last), for the far things to keep
 *  out of */
export function holesOf(platforms: readonly Platform[], slides: ReadonlyArray<{ pts: ReadonlyArray<{ x: number }> }>): Array<{ x0: number; x1: number }> {
  const ps = [...platforms.filter((q) => q.type === 'solid' && !q.broken), ...slides.map((m) => ({ x: m.pts[0].x, width: m.pts[m.pts.length - 1].x - m.pts[0].x }))].sort((a, b) => a.x - b.x), out: Array<{ x0: number; x1: number }> = [];
  let to = ps[0]?.x ?? 0;
  for (const q of ps) { if (q.x > to + 8) out.push({ x0: to, x1: q.x }); to = Math.max(to, q.x + q.width); }
  return out;
}

// ───────────────────────────── the maker (direct/lay.ts) ─────────────────────────────

/** what the maker lends while the beats are laid */
export interface FeastLayHost {
  nextId(): number;
  platforms: Platform[];
  vines: Vine[];
  moss: MossRun[];
  petal(x: number, y: number): void;
  height: number;
  /** the way on (+1 right) */
  way: 1 | -1;
}
export const newFeastRow = (): FeastRow => ({ cubes: [], cream: [], bridges: [], cookies: [], drops: [], beetles: [], sniffs: [], ribbons: [], cloths: [], far: [], icing: [] });
export const feastEmpty = (r: FeastRow): boolean => Object.values(r).every((l) => (l as unknown[]).length === 0);

/** a beat's feast rows, laid as the engine's own records (platforms, vines, a slide), and noted in `row` */
export function layFeast(row: FeastRow, b: FeastBeat, h: FeastLayHost): void {
  const block = (x: number, y: number, width: number, o: Partial<Platform> = {}): number => {
    const id = h.nextId();
    h.platforms.push({ id, x, y, width, height: Math.max(h.height - y, 90), type: 'solid', style: 'log', art: 'kit', ...o } as Platform);
    return id;
  };
  for (const c of b.cloths ?? []) { block(c.x0, c.y, c.x1 - c.x0, { ground: true }); row.cloths.push({ ...c, bottom: h.height }); }
  for (const c of b.cubes ?? []) { const n = c.n ?? 1; row.cubes.push({ x: c.x, y: c.floor, n, id: block(c.x - CUBE.w / 2, c.floor - n * CUBE.h, CUBE.w) }); }
  for (const c of b.cream ?? []) { block(c.x0, c.floor - CREAM.up, c.x1 - c.x0, { soft: true }); row.cream.push({ x0: c.x0, x1: c.x1, y: c.floor }); }
  for (const j of b.jellies ?? []) {
    const gap = j.gap ?? JELLY.gap, ids: number[] = [];
    for (let i = 0; i < j.n; i++) ids.push(block(j.x0 + i * (JELLY.w + gap), j.y, JELLY.w, { type: 'bouncy', height: JELLY.h, swellV: PHYS.bounceV * JELLY.swell }));
    row.bridges.push({ x0: j.x0, y: j.y, n: j.n, gap, ids, foot: j.y + JELLY.h });
    if (j.petalOver !== undefined) h.petal(j.x0 + j.petalOver * (JELLY.w + gap) + JELLY.w / 2, j.y - PETAL_OVER);
  }
  const cookie = (x0: number, y: number, o: Partial<Platform> = {}): number => block(x0, y, COOKIE.w, { type: 'fragile', height: COOKIE.thin, ...o });
  for (const c of b.cookies ?? []) {
    const n = c.n ?? 1, step = COOKIE.w + (c.apart ?? 60), run = c.drop ? { x0: c.x0, x1: c.x0 + (n - 1) * step + COOKIE.w } : undefined;
    const first = h.way > 0 ? 0 : n - 1;
    for (let i = 0; i < n; i++) {
      const x0 = c.x0 + i * step;
      row.cookies.push({ x: x0 + COOKIE.w / 2, y: c.y, id: cookie(x0, c.y, run && i === first ? { creak: RUN.hold } : {}), ...(run ? { run } : {}) });
    }
  }
  for (const d of b.cookieDrops ?? []) {
    const dir = d.x1 > d.x0 ? 1 : -1, x = d.x0 + dir * (DROP.gap + COOKIE.w / 2), top = d.y + DROP.fall;
    const jelly = block(Math.min(d.x0, d.x1) + 2, top, Math.abs(d.x1 - d.x0) - 4, { type: 'bouncy', height: DROP.h, throwV: DROP_V });
    const id = cookie(x - COOKIE.w / 2, d.y);
    row.cookies.push({ x, y: d.y, id });
    row.drops.push({ x0: d.x0, x1: d.x1, y: d.y, cliff: d.cliff, cookie: id, jelly, foot: top + DROP.h, dir, ...(d.hint ? { hint: d.hint } : {}), ...(d.fly ? { fly: d.fly } : {}) });
  }
  for (const q of b.beetles ?? []) row.beetles.push({ x: q.x, y: q.floor, id: block(q.x - BEETLE.span / 2, q.floor - BEETLE.up, BEETLE.span), ...(q.flip ? { flip: true } : {}) });
  for (const s of b.sniffs ?? []) row.sniffs.push({ x: s.x, y: s.floor, take: s.take ?? ((Math.round(s.x / 97) % 3) as 0 | 1 | 2), id: block(s.x - SNIFF.w / 2, s.floor - SNIFF.h, SNIFF.w) });
  for (const r of b.ribbons ?? []) {
    const vineId = h.vines.reduce((m, v) => Math.max(m, v.id), 0) + 1;
    h.vines.push({ id: vineId, x: r.x, topY: r.top, bottomY: r.bottom, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb', rope: true } as Vine);
    row.ribbons.push({ ...r, vineId });
  }
  for (const f of b.farTable ?? []) row.far.push({ kind: f.kind, x: f.x, y: f.floor, h: f.h ?? 360, ...(f.flip ? { flip: true } : {}) });
  for (const m of b.icing ?? []) {
    const pts = m.pts.map((q) => ({ ...q }));
    h.moss.push({ pts, ends: ['ground', 'ground'], look: 'icing' });
    row.icing.push({ pts });
  }
}

/** does hard ground at `y` cover a..b with no break? */
const covers = (ps: readonly Platform[], y: number, a: number, b: number): boolean => {
  let x = a;
  for (const q of ps.filter((q) => Math.abs(q.y - y) < 1).sort((p, r) => p.x - r.x)) if (q.x <= x + 0.5 && q.x + q.width > x) x = q.x + q.width;
  return x >= b - 0.5;
};

/**
 * the feast's faults (none: it may be laid). `way`: the way on (+1 right). Every rule the module's head names: no step over a cube, no
 * cream without hard ground to be set down on, no gap in a jelly bridge, no cookie that could strand him, no cliff the drop does not clear,
 * no sniff near an edge
 */
export function feastFaults(row: FeastRow, platforms: readonly Platform[], o: { way: 1 | -1; flags: ReadonlyArray<{ x: number; y: number }>; holds?: ReadonlyArray<{ x: number; topY: number; bottomY: number }> }): string[] {
  const out: string[] = [];
  const D = o.way;
  const hard = platforms.filter((q) => !q.broken && q.type === 'solid' && !q.soft);
  const floorsBut = (id: number) => platforms.filter((q) => q.id !== id && !q.broken && q.type === 'solid');
  /** the highest hard top at x at or under y */
  const groundAt = (x: number, y: number, but = -1): number => hard.reduce((m, q) => (q.id !== but && x >= q.x && x <= q.x + q.width && q.y >= y - 1 && q.y < m ? q.y : m), Infinity);
  /** nothing thick over x0..x1 between y0 and y1 (a ceiling) */
  const clear = (x0: number, x1: number, y0: number, y1: number, but: readonly number[]) => !platforms.some((q) => !but.includes(q.id) && !q.broken && q.type === 'solid' && q.x < x1 && q.x + q.width > x0 && q.y < y1 && q.y + q.height > y0);
  const box = (at: string, id: number, x: number, w: number, y: number, top: number) => {
    if (!covers(floorsBut(id), y, x - w / 2, x + w / 2)) out.push(`${at}: no floor under all of it (a gap or an edge)`);
    if (!clear(x - w / 2, x + w / 2, top - 100, y - 1, [id])) out.push(`${at}: inside another piece, or no room to stand on it`);
  };

  for (const c of row.cubes) {
    const at = `the sugar cubes at ${c.x}`, top = c.y - c.n * CUBE.h;
    if (!(c.n >= 1 && c.n <= CUBE.most)) out.push(`${at}: ${c.n} high (1 to ${CUBE.most})`);
    if (!covers(floorsBut(c.id), c.y, c.x - CUBE.w / 2, c.x + CUBE.w / 2)) out.push(`${at}: no floor under all of it`);
    // (the way on is never up more than one cube, from whatever stands before it)
    const before = groundAt(c.x - D * (CUBE.w / 2 + 12), top, c.id);
    if (before - top > CUBE.h + 2) out.push(`${at}: a step of ${before === Infinity ? 'a gap' : `${before - top} px`} on the way on, over one cube (${CUBE.h})`);
    if (!clear(c.x - CUBE.w / 2, c.x + CUBE.w / 2, top - 100, top - 1, [c.id])) out.push(`${at}: no room to stand on it`);
  }
  for (const c of row.cream) {
    const at = `the cream at ${c.x0}..${c.x1}`, w = c.x1 - c.x0;
    if (w < CREAM.min || w > CREAM.max) out.push(`${at}: ${w} px long (${CREAM.min} to ${CREAM.max})`);
    if (!covers(platforms.filter((q) => !q.soft && !q.broken && q.type === 'solid'), c.y, c.x0 - 60, c.x1 + 60)) out.push(`${at}: no hard floor under it and 60 px past both ends (where a wiggle sets him down)`);
    // (nor anything standing there: a slot narrower than he is held a bot hopping between a shell and the cream's lip, 5-66)
    if (!clear(c.x0 - 60, c.x0, c.y - 90, c.y - 1, []) || !clear(c.x1, c.x1 + 60, c.y - 90, c.y - 1, [])) out.push(`${at}: another piece stands within 60 px of its end (he is set down there, and a slot under 60 px holds him)`);
    if (row.cream.some((d) => d !== c && Math.abs(d.y - c.y) < 1 && d.x0 < c.x1 + 60 && d.x1 > c.x0 - 60)) out.push(`${at}: another cream within 60 px of its end`);
  }
  for (const b of row.bridges) {
    const x1 = b.x0 + b.n * JELLY.w + (b.n - 1) * b.gap, at = `the jelly bridge at ${b.x0}..${x1}`;
    if (b.n < 2 || b.n > 4) out.push(`${at}: ${b.n} jellies (2 to 4)`);
    if (b.gap < 4 || b.gap > JELLY.most) out.push(`${at}: ${b.gap} px between its jellies (4 to ${JELLY.most}: he must never fall between them)`);
    // (each stands on the low floor under it: never hung in the air)
    if (!covers(platforms.filter((q) => q.type === 'solid' && !q.broken), b.foot, b.x0, x1)) out.push(`${at}: no floor under its jellies at ${b.foot} (${JELLY.h} px under their tops)`);
    // (its two banks: right up to it, level or a little over it, the far one long and hard)
    const bank = (e: number, d: 1 | -1, len: number, name: string) => {
      const q = hard.find((k) => { const near = d < 0 ? e - (k.x + k.width) : k.x - e; return near >= -0.5 && near <= JELLY.most && k.y <= b.y + 40 && k.y >= b.y - 110; });
      if (!q) out.push(`${at}: no hard bank within ${JELLY.most} px of its ${name} end, from 110 over its tops to 40 under`);
      else if (!covers(hard, q.y, d < 0 ? q.x + q.width - len : q.x, d < 0 ? q.x + q.width : q.x + len)) out.push(`${at}: its ${name} bank is under ${len} px long (a bounce at a full run comes down past it)`);
    };
    bank(b.x0, -1, D > 0 ? 120 : JELLY.bank, 'left');
    bank(x1, 1, D > 0 ? JELLY.bank : 120, 'right');
    if (!clear(b.x0 - 60, x1 + 60, b.y - Math.ceil(riseOf(PHYS.bounceV * JELLY.swell)) - 100, b.y - 1, b.ids) && platforms.some((q) => !b.ids.includes(q.id) && q.type === 'solid' && !q.broken && q.x < x1 && q.x + q.width > b.x0 && q.y < b.y - 1)) out.push(`${at}: something solid hangs over it (his head meets it)`);
    if (row.bridges.some((c) => c !== b && c.x0 < x1 + 40 && c.x0 + c.n * (JELLY.w + c.gap) > b.x0 - 40 && Math.abs(c.y - b.y) < 200)) out.push(`${at}: another bridge at its end (one bridge is one row)`);
  }
  // (THE COOKIES, the lead's ruling 12-22: Matt's regrow stands, so the way on must work with every one of them gone)
  const drops = new Set(row.drops.map((d) => d.cookie));
  for (const c of row.cookies) {
    if (drops.has(c.id) || c.run) continue;
    const at = `the cookie at ${c.x}`;
    const left = Math.max(...hard.filter((q) => q.x + q.width <= c.x && q.y >= c.y - 80 && q.y <= c.y + 110 && q.x + q.width > c.x - 1400).map((q) => q.x + q.width), -Infinity);
    const right = Math.min(...hard.filter((q) => q.x >= c.x && q.y >= c.y - 80 && q.y <= c.y + 110 && q.x < c.x + 1400).map((q) => q.x), Infinity);
    if (!Number.isFinite(left) || !Number.isFinite(right)) { out.push(`${at}: no hard ledge either side of it`); continue; }
    const steps = [left, ...row.cookies.filter((k) => k.x > left && k.x < right && Math.abs(k.y - c.y) <= 110).flatMap((k) => [k.x - COOKIE.w / 2, k.x + COOKIE.w / 2]).sort((a, b) => a - b), right];
    for (let i = 0; i < steps.length; i += 2) if (steps[i + 1] - steps[i] > COOKIE.most) { out.push(`${at}: a gap of ${Math.round(steps[i + 1] - steps[i])} px in its row (${COOKIE.most} at most)`); break; }
    const lift = strandless(left, right, c.y, platforms, D);
    if (lift) out.push(`${at}: ${lift}`);
  }
  out.push(...runFaults(row, platforms, o));
  for (const d of row.drops) {
    const lo = Math.min(d.x0, d.x1), hi = Math.max(d.x0, d.x1), at = `the cookie drop at ${d.x0}..${d.x1}`;
    if (d.dir !== D) out.push(`${at}: its cliff is not the way on`);
    const ends = (x: number, y: number, side: 1 | -1, len: number) => covers(hard, y, side < 0 ? x - len : x, side < 0 ? x : x + len);
    if (!ends(d.x0, d.y, -d.dir as 1 | -1, 160)) out.push(`${at}: no hard ledge 160 px long ending at ${d.x0} at the cookie's height`);
    if (!ends(d.x1, d.cliff, d.dir, 260)) out.push(`${at}: no hard cliff top 260 px long from ${d.x1}`);
    const face = hard.some((q) => (d.dir > 0 ? Math.abs(q.x - d.x1) < 1 : Math.abs(q.x + q.width - d.x1) < 1) && q.y <= d.cliff + 1 && q.y + q.height >= d.y + DROP.fall + 40);
    if (!face) out.push(`${at}: the cliff's face does not run down to the jelly`);
    if (!covers(platforms.filter((q) => q.type === 'solid' && !q.broken), d.foot, lo, hi)) out.push(`${at}: no floor under its jelly at ${d.foot} (${DROP.fall + DROP.h} px under the ledge)`);
    if (!clear(lo + 1, hi - 1, d.cliff - 160, d.y - 1, [d.cookie, d.jelly])) out.push(`${at}: something solid in the way of the throw`);
    out.push(...dropFaults(d));
  }
  for (const b of row.beetles) box(`the beetle at ${b.x}`, b.id, b.x, BEETLE.w, b.y, b.y - BEETLE.up);
  if (row.sniffs.length > SNIFF.most) out.push(`the sniffs: ${row.sniffs.length} in the level (${SNIFF.most} at most)`);
  for (const s of row.sniffs) {
    const at = `the cake at ${s.x}`, a = s.x - SNIFF.w / 2 - SNIFF.clear, z = s.x + SNIFF.w / 2 + SNIFF.clear;
    box(at, s.id, s.x, SNIFF.w, s.y, s.y - SNIFF.h);
    if (!covers(hard.filter((q) => q.id !== s.id), s.y, a, z)) out.push(`${at}: no hard floor ${SNIFF.clear} px both sides of it (a sniff is never beside an edge)`);
    if (!clear(a, z, s.y - 90, s.y - 1, [s.id])) out.push(`${at}: another piece within ${SNIFF.clear} px of it`);
    if (platforms.some((q) => q.type !== 'solid' && !q.broken && q.x < z && q.x + q.width > a && q.y > s.y - 120 && q.y < s.y + 200)) out.push(`${at}: a cookie or a jelly within ${SNIFF.clear} px of it`);
    if (row.sniffs.some((r) => r !== s && Math.abs(r.x - s.x) < SNIFF.apart && Math.abs(r.y - s.y) < 200)) out.push(`${at}: another cake within ${SNIFF.apart} px (never twice in a row)`);
    if (o.flags.some((f) => Math.abs(f.x - s.x) < SNIFF.w / 2 + 40 && Math.abs(f.y - s.y) < 4)) out.push(`${at}: a flag stands in it`);
  }
  for (const r of row.ribbons) {
    const at = `the ribbon at ${r.x}`;
    if (!(r.bottom - r.top >= 120)) out.push(`${at}: ${r.bottom - r.top} px long (120 or more)`);
    if (!hard.some((q) => Math.abs(q.y - r.top) <= 4 && Math.min(Math.abs(q.x - r.x), Math.abs(q.x + q.width - r.x)) <= RIBBON.ledge && !(r.x > q.x && r.x < q.x + q.width))) out.push(`${at}: no ledge ending within ${RIBBON.ledge} px of it at its top`);
    const g = groundAt(r.x, r.bottom);
    if (!(g - r.bottom <= RIBBON.foot)) out.push(`${at}: no floor within ${RIBBON.foot} px under its foot`);
  }
  return out;
}

/** a cookie run over a real drop (RUN): what would let him stand safe with the way on gone, or make the drop a guess */
export function runFaults(row: FeastRow, platforms: readonly Platform[], o: { way: 1 | -1; flags: ReadonlyArray<{ x: number; y: number }>; holds?: ReadonlyArray<{ x: number; topY: number; bottomY: number }> }): string[] {
  const out: string[] = [], D = o.way;
  const hard = platforms.filter((q) => !q.broken && q.type === 'solid' && !q.soft);
  const runs = [...new Map(row.cookies.filter((c) => c.run).map((c) => [`${c.run!.x0},${c.y}`, { ...c.run!, y: c.y }])).values()];
  for (const r of runs) {
    const mine = row.cookies.filter((c) => c.run && c.run.x0 === r.x0 && c.y === r.y).sort((a, b) => a.x - b.x), ids = new Set(mine.map((c) => c.id));
    const at = `the cookie run at ${r.x0}..${r.x1} over a real drop`;
    if (mine.length > RUN.most) out.push(`${at}: ${mine.length} cookies (${RUN.most} at most)`);
    const apart = Math.max(0, ...mine.slice(1).map((c, i) => c.x - mine[i].x - COOKIE.w));
    if (apart > COOKIE.most) out.push(`${at}: a gap of ${apart} px in it (${COOKIE.most} at most)`);
    /** the hard ledge past one end of the run (d: outward), no further off than a hop, from `hi` to `lo` */
    const ledge = (e: number, d: 1 | -1, hi: number, lo: number) => hard.find((q) => { const g = d > 0 ? q.x - e : e - q.x - q.width; return g >= -0.5 && g <= COOKIE.most && q.y >= hi && q.y <= lo; });
    const long = (q: Platform, d: 1 | -1) => { const e = d > 0 ? q.x : q.x + q.width; return covers(hard, q.y, d > 0 ? e : e - RUN.ledge, d > 0 ? e + RUN.ledge : e); };
    const e0 = D > 0 ? r.x0 : r.x1, e1 = D > 0 ? r.x1 : r.x0, back = -D as 1 | -1;
    const near = ledge(e0, back, -Infinity, r.y + COOKIE.climb), far = ledge(e1, D, r.y - COOKIE.climb, r.y + 110);
    if (!near || !long(near, back)) { out.push(`${at}: no hard ledge ${RUN.ledge} px long within ${COOKIE.most} px before it`); continue; }
    if (!far || !long(far, D)) { out.push(`${at}: no hard ledge ${RUN.ledge} px long within ${COOKIE.most} px past it, a plain hop up at most (${COOKIE.climb})`); continue; }
    // (its own near ledge: out of reach from every cookie, so nobody goes back to it and finds the way on gone)
    const up = r.y - near.y;
    if (up < RUN.up) out.push(`${at}: its near ledge is ${Math.round(up)} px over it: he could hop back up to it and stand there with the way on gone (${RUN.up} or more)`);
    else if (up > RUN.down) out.push(`${at}: its near ledge is ${Math.round(up)} px over it: the drop onto it is a guess (${RUN.down} at most)`);
    // (nothing else near it to stand on or hold, over or under it, but a low floor under all of it he climbs out of ON: Easy's)
    const a = Math.min(near.x + near.width, far.x + far.width), z = Math.max(near.x, far.x), lip = D > 0 ? z : a;
    const other = platforms.filter((q) => !q.broken && q !== near && q !== far && !ids.has(q.id) && q.x < z + 0.5 && q.x + q.width > a - 0.5 && q.y > near.y + 1 && !(hard.includes(q) && Math.abs(q.y - far.y) < 1 && (D > 0 ? q.x >= z - 0.5 : q.x + q.width <= a + 0.5)));
    const low = other.filter((q) => q.y >= r.y + COOKIE.low - 1);
    const over = other.find((q) => !low.includes(q));
    if (over) out.push(`${at}: another piece at ${Math.round(over.x)}, ${Math.round(over.y)} by it: he stands there with the way on gone, or is back up by it`);
    if (low.length) {
      const why = strandless(a, z, r.y, platforms, D, true);
      if (why) out.push(`${at}: he stands safe under it with the way on gone: ${why}`);
    }
    for (const q of [near, far]) if (!low.length && q.y + q.height < r.y + RUN.up) out.push(`${at}: a ledge beside it does not run down past it: he could come to stand under it, the way on gone`);
    const v = o.holds?.find((h) => h.x > a - 40 && h.x < z + 40 && Math.abs(h.x - lip) > 40 && h.bottomY > near.y && h.topY < r.y + RUN.up);
    if (v) out.push(`${at}: something to hold hangs at ${v.x}: he is back up by it, the way on gone`);
    // (the drop onto it: walked or run off the ledge, thumb on or let go at the edge, he comes down on a cookie)
    const edge = D > 0 ? near.x + near.width : near.x, tops = mine.map((c) => (c.x - edge) * D);
    for (const v0 of [0, 95, 190, PHYS.maxRun]) for (const thumb of [1, 0] as const) {
      if (v0 === 0 && !thumb) continue;
      const b = { x: v0 ? 0 : -20, y: 0, vx: v0, vy: 0 };
      while (b.x - STAND < 0) { b.vx = Math.min(PHYS.maxRun, b.vx + PHYS.groundAcc / 30); b.x += b.vx / 30; }
      while (b.y < up) airStep(b, 1 / 30, thumb);
      if (!tops.some((c) => Math.abs(b.x - c) <= COOKIE.w / 2 + STAND)) { out.push(`${at}: off the ledge at ${v0} px/s${thumb ? '' : ', thumb let go,'} he comes down ${Math.round(b.x)} px out, past its cookies`); break; }
    }
    if (!o.flags.some((f) => (edge - f.x) * D > 0 && (edge - f.x) * D <= RUN.flag && hard.some((q) => Math.abs(q.y - f.y) < 1 && f.x >= q.x && f.x <= q.x + q.width))) out.push(`${at}: no flag on hard ground within ${RUN.flag} px before its edge`);
  }
  return out;
}

/**
 * the way on from left to right (`way` +1) with every cookie between gone, and the way back: a low hard floor or jellies under all of it,
 * COOKIE.low or more under the cookies, whose last stretch before the far ledge a plain hop (COOKIE.climb) or the jelly's plain bounce
 * climbs. Each is flown on the engine's own air step on both settings. Null: nobody can be stranded; else why
 */
export function strandless(left: number, right: number, y: number, platforms: readonly Platform[], way: 1 | -1, on = false): string | null {
  const under = platforms.filter((q) => !q.broken && !q.soft && (q.type === 'solid' || q.type === 'bouncy') && q.y >= y + COOKIE.low - 1 && q.x < right && q.x + q.width > left);
  const topAt = (x: number) => under.filter((q) => x >= q.x - STAND && x <= q.x + q.width + STAND).sort((p, r) => p.y - r.y)[0];
  let last: Platform | undefined;
  for (let x = left + 4; x <= right - 4; x += 4) {
    const q = topAt(x);
    if (!q) return `nothing under it at ${x} but the drop: with it gone he could not go on (a low floor or a jelly under the whole row)`;
    if (last && Math.abs(q.y - last.y) > COOKIE.climb) return `the low floor under it steps ${Math.abs(q.y - last.y)} px at ${x}`;
    last = q;
  }
  // (out at the far end, and back out at the near one, each on both settings)
  for (const [e, d] of [[right, 1], [left, -1]] as const) {
    if (on && d !== way) continue; // (`on`: only the way on is asked for, RUN: nobody goes back up)
    const lip = platforms.filter((q) => !q.broken && !q.soft && q.type === 'solid' && Math.abs(q.y - y) <= 110 && Math.abs((d > 0 ? q.x : q.x + q.width) - e) < 1).sort((a, b) => a.y - b.y)[0];
    const from = topAt(e - d * 24);
    if (!lip || !from) return 'no ledge to climb out onto';
    for (const easy of [false, true]) if (!hopsOut(from, lip.y, e, d, easy)) return `with it gone he cannot climb out ${d === way ? 'on' : 'back'} at ${e}: ${Math.round(from.y - lip.y)} px up${easy ? ' (Easy)' : ''}`;
  }
  return null;
}
/** a hop (or a jelly's plain bounce) from the low floor beside the face at x `e`, steered at it: does he get onto its top at y `lip`? */
function hopsOut(from: Platform, lip: number, e: number, d: 1 | -1, easy: boolean): boolean {
  const b = { x: e - d * (HALF + 30), y: from.y, vx: 0, vy: from.type === 'bouncy' ? -PHYS.bounceV : -PHYS.jumpV };
  for (let t = 0; t < 3; t += 1 / 30) {
    airStep(b, 1 / 30, d, true);
    if ((b.x + d * HALF - e) * d > 0 && b.y > lip) {
      if (b.y <= lip + FORGIVE[easy ? 'easy' : 'normal'].mantle && b.vy >= -120) return true;
      b.x = e - d * HALF; b.vx = 0;
    }
    if (b.vy > 0 && b.y >= lip - 1 && (b.x - e) * d + STAND > 0) return true;
    if (b.vy > 0 && b.y > from.y) return false;
  }
  return false;
}

// ───────────────────────────── one run of it ─────────────────────────────

/** everything the feast remembers in a run: one object, made by newFeast(row), its own clock in it */
export interface FeastState {
  /** the look's clock (the jellies' slow quiver) */
  t: number;
  /** each beetle's own breath (s) */
  breath: number[];
  jellies: JellyState[][];
  /** each drop's big jelly, how long he has been by it, and stood still by it */
  big: JellyState[];
  by: Array<{ t: number; still: number }>;
  /** each cookie: where he first stood on it (its crack), and how long ago it broke */
  cookies: Array<{ crack: number; broke: number }>;
  sniff: SniffState;
  /** thrown over a cliff: the speed across the throw gives him till he is down */
  fling: { i: number; vx: number; over: boolean } | null;
}
export const newFeast = (r: FeastRow): FeastState => ({
  t: 0,
  breath: r.beetles.map(() => 0),
  jellies: r.bridges.map((b) => Array.from({ length: b.n }, newJelly)),
  big: r.drops.map(newJelly),
  by: r.drops.map(() => ({ t: 0, still: 0 })),
  cookies: r.cookies.map(() => ({ crack: NaN, broke: Infinity })),
  sniff: newSniff(r.sniffs.length),
  fling: null,
});

/** what w5Play lends it each frame (W5Host's own fields) */
export interface FeastHost {
  player: PlayerState;
  steer: -1 | 0 | 1;
  /** the moment for a line has passed: its card comes down, up or still waiting */
  passTip?(text: string): void;
  /** a fresh tap or flick this frame (a Jump pressed as he touches a cake is his: no sniff begins) */
  poke?: boolean;
  tip(key: string, text: string, seconds: number, who?: undefined, at?: { x0: number; x1: number; y: number }): void;
  /** a story line for this very moment, by its speaker (the sniffs, LET IT BREAK's two): once a stage, as tip. `again`: said each time it is
   *  asked till it has been shown (true back: it was, in an earlier play, and is not said) */
  say?(key: string, text: string, who: 'Dot' | 'Pokey', seconds: number, again?: true): boolean | void;
  sfx(kind: 'puff' | 'crack' | 'free' | 'wiggle' | 'cake'): void;
}
export interface RoomBox { x0: number; x1: number; y0: number; y1: number }

const SEE = 560;

export class FeastPlay {
  st: FeastState;
  private readonly pl = new Map<number, Platform>();
  private readonly tops: number[];
  /** the level's real drops, for the far things to keep out of (none looked for where it has none) */
  readonly holes: ReadonlyArray<{ x0: number; x1: number }>;

  constructor(readonly row: FeastRow, platforms: readonly Platform[]) {
    this.st = newFeast(row);
    this.holes = row.far.length ? holesOf(platforms, row.icing) : [];
    const ids = new Set([...row.bridges.flatMap((b) => b.ids), ...row.cookies.map((c) => c.id), ...row.drops.map((d) => d.jelly), ...row.beetles.map((b) => b.id)]);
    for (const q of platforms) if (ids.has(q.id)) this.pl.set(q.id, q);
    this.tops = row.beetles.map((b) => shellTop(b, 0));
    this.place();
  }

  plat(id: number): Platform | undefined { return this.pl.get(id); }
  /** the shells where their breath has them */
  private place() {
    this.row.beetles.forEach((b, i) => {
      this.tops[i] = shellTop(b, this.st.breath[i]);
      const q = this.pl.get(b.id);
      if (q) q.y = this.tops[i];
    });
  }

  /** a drop's jelly heaves while its cookie lies broken in it */
  heaving(i: number): boolean { return !!this.pl.get(this.row.drops[i].cookie)?.broken; }

  /** he landed on a bouncy platform: how hard it throws him, times the plain bounce (engine.ts bounceOff); 1 for any that is not ours */
  thrown(id: number, x: number): number {
    for (let b = 0; b < this.row.bridges.length; b++) {
      const i = this.row.bridges[b].ids.indexOf(id);
      if (i < 0) continue;
      const r = landJelly(this.st.jellies[b], i);
      this.st.jellies[b] = r.b;
      return r.k;
    }
    const d = this.row.drops.findIndex((q) => q.jelly === id);
    if (d < 0) return 1;
    this.st.big[d] = { hit: 0, due: Infinity };
    if (!this.heaving(d)) return 1;
    this.st.fling = { i: d, vx: dropCarry(this.row.drops[d], x), over: false };
    return DROP_V / PHYS.bounceV;
  }

  /** the sniff has him: his thumb is not his (a Jump ends it: breakOff) */
  get held(): boolean { return !!this.st.sniff.on; }
  /** a Jump press during the sniff: it is over, and the press is his */
  breakOff() { if (this.st.sniff.on) this.st.sniff = { ...this.st.sniff, on: null, since: 0 }; }
  /** how he is drawn in the sniff: leaning in (0..1) and the way he faces, or null; `tug` 0..1 as she pulls */
  get sniffing(): { lean: number; tug: number; dir: 1 | -1; t: number; cake: SniffCake } | null {
    const o = this.st.sniff.on;
    if (!o) return null;
    const lean = o.t < SNIFF.lean ? Math.min(1, o.t / 0.16) : Math.max(0, 1 - (o.t - SNIFF.lean) / 0.16);
    return { lean, tug: Math.max(0, Math.min(1, (o.t - SNIFF.lean) / SNIFF.tug)), dir: o.dir, t: o.t, cake: this.row.sniffs[o.i] };
  }

  /** what Dot's card keeps clear of now (engine.ts guideView `wants`): the jellies, and a drop's cookie and jelly, while he is by them, so he
   *  sees where he comes down */
  guideWants(p: { x: number; y: number }, out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void {
    const by = (x0: number, x1: number, y0: number, y1: number) => { if (p.x > x0 - 160 && p.x < x1 + 160 && p.y > y0 - 420 && p.y < y1 + 40) out.push({ x0: Math.max(x0, p.x - 260), x1: Math.min(x1, p.x + 260), y0, y1 }); };
    for (const b of this.row.bridges) by(b.x0, b.x0 + b.n * (JELLY.w + b.gap), b.y - 16, b.foot);
    for (const d of this.row.drops) by(Math.min(d.x0, d.x1), Math.max(d.x0, d.x1), d.y - 8, d.foot);
  }

  /** Dot's guide has shown this line long enough to read (engine.ts takeShown): a sniff's line is said only now */
  heard(text: string) { if (text === SNIFF_LINES[this.st.sniff.n]) this.st.sniff = { ...this.st.sniff, n: this.st.sniff.n + 1 }; }
  /** a respawn, or set down somewhere new: he is let go, the jellies are still. (A cake sniffed stays sniffed; the cookies are the engine's) */
  letGo() {
    this.st.fling = null;
    this.breakOff();
    this.st.jellies = this.row.bridges.map((b) => Array.from({ length: b.n }, newJelly));
    this.st.big = this.row.drops.map(newJelly);
    this.st.by = this.row.drops.map(() => ({ t: 0, still: 0 }));
  }

  /** ROOM-RESTART (5-9's one-screen rooms): every row wholly or partly in the box as a fresh stage has it. Called on every frame for a room he
   *  is not in, so what is under way outside the box (his sniff, his throw, the look's clock) runs on untouched */
  restartRoom(box: RoomBox, _t: number): void {
    const f = newFeast(this.row), R = this.row;
    const inBox = (x0: number, x1: number, y: number) => x1 > box.x0 && x0 < box.x1 && y >= box.y0 && y <= box.y1;
    R.bridges.forEach((b, i) => { if (inBox(b.x0, b.x0 + b.n * (JELLY.w + b.gap), b.y)) this.st.jellies[i] = f.jellies[i]; });
    R.drops.forEach((d, i) => { if (inBox(Math.min(d.x0, d.x1), Math.max(d.x0, d.x1), d.y)) { this.st.big[i] = f.big[i]; this.st.by[i] = f.by[i]; } });
    R.cookies.forEach((c, i) => { if (inBox(c.x - COOKIE.w / 2, c.x + COOKIE.w / 2, c.y)) this.st.cookies[i] = f.cookies[i]; });
    const cakes = R.sniffs.map((s) => inBox(s.x - 1, s.x + 1, s.y));
    const on = this.st.sniff.on, fling = this.st.fling;
    if (on && cakes[on.i]) this.breakOff();
    if (fling) { const d = R.drops[fling.i]; if (inBox(Math.min(d.x0, d.x1), Math.max(d.x0, d.x1), d.y)) this.st.fling = null; }
    if (cakes.some(Boolean)) this.st.sniff = { ...this.st.sniff, done: this.st.sniff.done.map((d, i) => d && !cakes[i]), since: Infinity, n: cakes.every(Boolean) ? 0 : this.st.sniff.n };
    R.beetles.forEach((b, i) => { if (inBox(b.x - BEETLE.w / 2, b.x + BEETLE.w / 2, b.y)) this.st.breath[i] = 0; });
    // (the look's clock is the whole feast's: it starts again only with all of it)
    const ends = [...R.bridges.map((b) => [b.x0, b.x0 + b.n * (JELLY.w + b.gap), b.y]), ...R.drops.map((d) => [Math.min(d.x0, d.x1), Math.max(d.x0, d.x1), d.y]), ...R.cookies.map((c) => [c.x - 1, c.x + 1, c.y]), ...R.sniffs.map((c) => [c.x - 1, c.x + 1, c.y]), ...R.beetles.map((b) => [b.x - 1, b.x + 1, b.y])];
    if (ends.length && ends.every(([a, z, y]) => inBox(a, z, y))) this.st.t = 0;
    this.place();
  }

  step(dt: number, h: FeastHost): void {
    const p = h.player, R = this.row, s = this.st;
    const ahead = (x: number, y: number) => Math.abs(x - p.x) < SEE && Math.abs(y - p.y) < 260;
    s.t += dt;
    s.breath = s.breath.map((b) => b + dt);
    s.jellies = s.jellies.map((b) => b.map((j) => stepJelly(j, dt)));
    s.big = s.big.map((j) => stepJelly(j, dt));

    // the shells breathe, and carry whoever stands on one
    const was = [...this.tops];
    this.place();
    R.beetles.forEach((b, i) => {
      if (p.grounded && Math.abs(p.y - was[i]) < 1.5 && Math.abs(p.x - b.x) < BEETLE.span / 2 + STAND) p.y = this.tops[i];
    });

    // the cookies: the engine breaks them and grows them back; here, where each cracks and its crumbs
    R.cookies.forEach((c, i) => {
      const q = this.pl.get(c.id), k = s.cookies[i];
      if (!q) return;
      if (q.broken) {
        // (it broke: Dot's word about cookies is over, and what comes next has the screen; the lead, 12-22: it was up through the whole throw)
        if (k.broke === Infinity) h.passTip?.(FEAST_TEACH.cookie);
        k.broke = k.broke === Infinity ? 0 : k.broke + dt;
      }
      else {
        k.broke = Infinity;
        if (q.fragileTimer === undefined) k.crack = NaN;
        else if (Number.isNaN(k.crack)) { k.crack = Math.max(-COOKIE.w / 2 + 14, Math.min(COOKIE.w / 2 - 14, p.x - c.x)); h.sfx('crack'); }
      }
    });

    // the first of each as it comes into view
    const teach = (q: { x: number; x1?: number; y: number } | undefined, text: string) => { if (q) h.tip('tip:' + text, text, 3.6, undefined, { x0: q.x, x1: q.x1 ?? q.x, y: q.y }); };
    const jb = R.bridges.find((b) => ahead(b.x0, b.y) && notBehind(b.x0, b.x0 + b.n * (JELLY.w + b.gap), p));
    teach(jb && { x: jb.x0, x1: jb.x0 + jb.n * (JELLY.w + jb.gap), y: jb.y }, FEAST_TEACH.jelly);
    teach(R.cookies.find((c) => ahead(c.x, c.y) && notBehind(c.x, c.x, p)), FEAST_TEACH.cookie);
    teach(R.beetles.find((b) => ahead(b.x, b.y) && notBehind(b.x, b.x, p)), FEAST_TEACH.shell);

    // LET IT BREAK: the throw carries him on over the cliff unless he steers away; the level's hint and its line as he sails over
    if (s.fling) {
      const f = s.fling, d = R.drops[f.i];
      if (p.grounded || p.climbing || p.hanging || p.isVineSwinging || h.steer === -d.dir) s.fling = null;
      else {
        if (p.vx * d.dir < f.vx * d.dir) p.vx = f.vx;
        if (!f.over && p.y < d.cliff - 8) {
          f.over = true;
          h.sfx('free');
          if (d.fly) h.say?.('drop:fly', d.fly, 'Dot', 3.6);
        }
      }
    }
    R.drops.forEach((d, i) => {
      const lo = Math.min(d.x0, d.x1), hi = Math.max(d.x0, d.x1), k = s.by[i];
      if (p.x < lo - 260 || p.x > hi || p.y < d.cliff + 40 || p.y > d.y + DROP.fall + 60) return;
      k.t += dt;
      k.still = p.grounded && Math.abs(p.vx) < 10 && h.steer === 0 ? k.still + dt : 0;
      if (d.hint && (k.t >= DROP.hint || k.still >= DROP.stood)) h.say?.('drop:hint', d.hint, 'Dot', 4);
    });

    // the sniff (off the ground for any reason, it is over; a press this frame is his, so none begins on it)
    if (s.sniff.on && !p.grounded) this.breakOff();
    const r = stepSniff(s.sniff, R.sniffs, p, h.poke ? 0 : h.steer, dt);
    s.sniff = r.s;
    if (r.x !== undefined) { p.x = r.x; p.vx = 0; if (r.s.on) p.facing = r.s.on.dir; }
    if (r.began) h.sfx('puff');
    if (r.tugged) {
      h.sfx('wiggle');
      const line = SNIFF_LINES[s.sniff.n];
      if (line && h.say?.('tip:' + line, line, s.sniff.n === 1 ? 'Pokey' : 'Dot', 2.6, true)) this.heard(line);
    }
  }
}

