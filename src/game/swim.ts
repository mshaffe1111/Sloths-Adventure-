/**
 * swim — Pokey swims (World 6 on: the story's Deep Mangrove, where he learns). Two kinds of water from World 6 on:
 *   deadly    dirty or fast (the stage's pit water and its rivers, painted with badWaterArt.ts): a fall into it still costs a life, as it
 *             always has (engine.ts); Dot: "Careful! That water's dirty and fast. Flick up and over."
 *   calm      clean, still water (calmWaterArt.ts, painted from Matt's World 6 water sheet): never costs a life. He floats at its top,
 *             treads water when still, swims left and right with the same thumb, dives a little with down, and gets out by moving into
 *             a bank (he climbs out onto it) or with a flick up (a full leap, never the short hop of a tap).
 * Today the calm water is 6-7's root well (gen2/worlds/w6Rooms.ts): a raft lift with `water` set (puzzleKit.ts) floats in it, and the
 * water's top rides just under the raft's plank, up to the well's lip. The first time he swims, a short moment plays (the `first` sheet:
 * a splash and a flail, then the grin) and he says what calm water is (Dot is away by 6-7).
 *
 * Carrying something (puzzlePlay.ts) he does not swim: it is heavy, so he walks the bottom (the well is shallower than he is tall).
 * Everything here is pure: the engine (engine.ts swimMove, swimCheck) applies it to Pokey once a 30 fps frame.
 */
import type { KitPlay } from './puzzlePlay.ts';
import { PHYS } from './physics.ts';
import type { Platform } from './types.ts';

/** a body of calm water: from x0 to x1, its top at surfaceY, its floor at bottomY */
export interface CalmPool {
  x0: number;
  x1: number;
  surfaceY: number;
  bottomY: number;
  /** ENG-SWIM: the numbers of OPEN water, carried by the row that lays it (openWater.ts OPEN_FEEL); unset, SWIM below, exactly (6-7's well) */
  feel?: SwimFeel;
}

/**
 * How open water swims (a pool's `feel`; ENG-SWIM). The same swimming (swimStep: steer, dive, flick, climb out by a bank), in numbers for
 * a lake and not a well: strokes with a glide between, a real dive, a kick up that comes out higher from deeper.
 */
export interface SwimFeel {
  /** the speed the glide falls to between strokes, and the top of a stroke (px/s) */
  base: number;
  top: number;
  /** getting to `base` from still (px/s^2), the pull of a stroke over it, and the water slowing the glide back to it */
  acc: number;
  pull: number;
  drag: number;
  /** a stroke starts this often (s), pulling for the first `pullFor` of it */
  every: number;
  pullFor: number;
  /** the glide on let-go: his speed falls by this share a second (1/s) */
  coast: number;
  /** holding down swims down at this (px/s), eased to at `downEase` (1/s) */
  down: number;
  downEase: number;
  /** let go under water he rises by himself at this (px/s), slower while he steers, eased at `riseAcc` (px/s^2) */
  rise: number;
  riseSteer: number;
  riseAcc: number;
  /** a flick up under water: up at this (px/s) until he is out or meets a roof */
  kick: number;
  /** out of the water: a leap from its top (px/s), the highest a kick from `deep` px or more under gives, and his speed across at least */
  leap: number;
  leapMax: number;
  deep: number;
  leapRun: number;
  /** leaping again within `againFor` s of falling back in: each a little higher by this (px/s), up to `againMax` in a row */
  again: number;
  againFor: number;
  againMax: number;
  /** falling in: the share of his fall kept (at most `plunge` px/s) and of his speed across */
  splash: number;
  plunge: number;
  keep: number;
  /** how long the plunge carries him down before the water lifts him (s) */
  plungeFor: number;
  /** how far ahead of his middle his nose is, stretched out swimming, and upright or on his back (px): he meets a bank with it */
  nose: number;
  noseRest: number;
  /** still this long (s) he turns onto his back and drifts the way he faces, at `drift` px/s */
  restAfter: number;
  drift: number;
  /** the first swim's surprise (s), and from when a thumb ends it */
  surprise: number;
  surpriseMin: number;
  /** how close to the top (px under his floating height) is still the top: a flick there leaps at once, a bank is climbed */
  near: number;
}

export const SWIM = {
  /** water shallower than this is waded, not swum (px) */
  minDepth: 56,
  /** floating, his feet are this far under the top (the tread pose's waterline is this far over its feet: heroSwim.ts) */
  float: 46,
  /** falling in, he starts swimming once his feet are this far under the top */
  enter: 18,
  /** swimming speed and how quickly he gets to it and stops (px/s, px/s^2): about half a run, so the water feels like water */
  speed: 150,
  acc: 900,
  dec: 650,
  /** the bob back to floating: a soft spring, a little bouncy (per s^2, per s) */
  spring: 70,
  damp: 9,
  /** a fall into the water loses this share of its speed at the splash */
  splash: 0.35,
  /** holding down dives this much deeper (as the floor allows), and he comes up by himself after this long (s): no breath to watch */
  dive: 40,
  diveFor: 3,
  /** a flick up: a full jump out of the water (a leap, never cut short by a quick thumb) */
  leapV: PHYS.jumpV,
  /** moving into a bank whose top is up to this far over the water's top climbs out onto it */
  climbOut: 70,
  /** his half-width against a bank (engine.ts's wall half) and how close to it counts as touching */
  half: 19,
  touch: 8,
  /**
   * the first-swim moment, s: the splash and a beat under it (`firstPause`, the first frame of the `first` sheet: the flail), then the
   * sheet's 6 frames at 6 a second (the flail turns into the grin) and a beat on the grin. His line comes after the pause (`firstLine`)
   */
  firstFor: 2.1,
  firstPause: 0.5,
  firstLine: 0.6,
} as const;

/**
 * The first swim's lines (under 10 words each; new, each needs Matt's approval: STAGE-RULES §1 "Story"). 6-7 is in the second half of
 * World 6, where Dot is away (wayside.ts dotPresent), so they are Pokey's own: the guide shows them as his. The first comes as the moment
 * plays, telling the clean, calm water from the dirty kind; the second when it is over, how to get out.
 */
export const SWIM_LINES = {
  first: 'Clean, calm water. I can swim in this!', // (new, needs Matt's approval)
  out: 'Swim to the edge, or flick up and out.', // (new, needs Matt's approval)
} as const;
/** how long the first line shows before the second */
export const SWIM_FIRST_LINE = 3.2;

/**
 * The camera in calm water (engine.ts): it eases in on him, so a kid sees him swim (his arms, his head out of the water) even in a puzzle
 * room's pulled-back framing; further in for the first-swim moment. Times the usual zoom, reached at `ease` per second.
 */
export const SWIM_CAM = { first: 1.5, swim: 1.2, ease: 2.5 } as const;

/** the calm water of a stage's puzzle rooms: each raft lift with `water` set, filling the platform it is anchored on (6-7's well) */
export function kitPools(kit: KitPlay | null | undefined, platforms: readonly Platform[]): CalmPool[] {
  if (!kit) return [];
  const out: CalmPool[] = [];
  for (const r of kit.rooms) {
    for (const l of r.lifts) {
      if (l.spec.water === undefined) continue;
      const floor = platforms.find((p) => p.id === l.spec.at.on);
      if (!floor) continue;
      // (the water's top just under the plank: the raft floats; never over the well's lip)
      const surfaceY = Math.max(floor.y - l.spec.water, l.plat.y + RAFT_SITS);
      out.push({ x0: floor.x, x1: floor.x + floor.width, surfaceY, bottomY: floor.y });
    }
  }
  return out;
}
/** how far the raft's plank top stands over the water */
export const RAFT_SITS = 6;

/** the calm water at x, if it is deep enough to swim */
export function poolAt(pools: readonly CalmPool[], x: number): CalmPool | undefined {
  return pools.find((w) => x > w.x0 + 2 && x < w.x1 - 2);
}
export const deepEnough = (w: CalmPool) => w.bottomY - w.surfaceY >= SWIM.minDepth;

/** whether he starts swimming this frame: deep calm water, his feet far enough in, not rising out of it, and free hands */
export function startsSwim(w: CalmPool | undefined, feetY: number, vy: number, busy: boolean): w is CalmPool {
  return !!w && !busy && deepEnough(w) && feetY >= w.surfaceY + SWIM.enter && vy >= 0;
}

/** where he floats (his feet), diving `under` (0..1) of the way down, never through the floor */
export function floatY(w: CalmPool, under: number): number {
  return Math.min(w.bottomY - 3, w.surfaceY + SWIM.float + SWIM.dive * under);
}

export interface SwimBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
}
export interface SwimPad {
  steer: -1 | 0 | 1;
  down: boolean;
  jump: boolean;
}
export interface SwimState {
  /** seconds he has held a dive (he comes up by himself after SWIM.diveFor, until down is let go) */
  diveT: number;
  /** seconds left of the first-swim moment: no steering until it is over */
  firstLeft: number;
  /** open water (CalmPool.feel): seconds into this stroke (unset: not stroking), strokes so far, seconds with no thumb, and how far under a
   *  kick up began (unset: not kicking) */
  stroke?: number;
  strokes?: number;
  idle?: number;
  kick?: number;
  /** the side his nose is against something under water, this frame (unset: neither) */
  blocked?: -1 | 1;
  /** ... and that is a wall he could never climb out onto: it stands too far out of the water */
  wall?: boolean;
  /** leaps in a row (1: the first), and seconds in the water since he last fell in */
  leaps?: number;
  /** how far his nose is ahead of him now (px): it reaches out as he stretches, so turning by a bank never puts it in the bank */
  nose?: number;
  inFor?: number;
}

/**
 * One frame of swimming: steering, the bob to the top (or the dive), and the ways out. Moves `b` (x, y, vx, vy, facing) and says what
 * happened: 'swim' (still in), 'leap' (a flick up: he is in the air at a full jump), 'out' (moving into a bank: he is standing on its top,
 * at `bank`).
 */
export function swimStep(b: SwimBody, st: SwimState, w: CalmPool, pad: SwimPad, dt: number, platforms: readonly Platform[]): { kind: 'swim' | 'leap' | 'out'; bank?: Platform } {
  if (w.feel) return openStep(b, st, w, w.feel, pad, dt, platforms);
  const beat = st.firstLeft > 0;
  st.firstLeft = Math.max(0, st.firstLeft - dt);
  const steer = beat ? 0 : pad.steer;
  if (!beat && pad.jump) {
    b.vy = -SWIM.leapV;
    st.diveT = 0;
    return { kind: 'leap' };
  }
  if (steer !== 0) {
    b.facing = steer;
    // out onto a bank he swims into: its face in front of him, its top a short climb over the water's (not under his feet)
    const bank = bankAhead(platforms, b.x, steer, w);
    if (bank) {
      b.x = steer > 0 ? bank.x + SWIM.half - 4 : bank.x + bank.width - SWIM.half + 4;
      b.y = bank.y;
      b.vx = steer * 60;
      b.vy = 0;
      st.diveT = 0;
      return { kind: 'out', bank };
    }
    const turning = Math.sign(b.vx) === -steer;
    b.vx += steer * SWIM.acc * (turning ? 1.6 : 1) * dt;
    if (Math.abs(b.vx) > SWIM.speed) b.vx = Math.sign(b.vx) * SWIM.speed;
  } else {
    const dec = SWIM.dec * dt;
    b.vx = Math.abs(b.vx) <= dec ? 0 : b.vx - Math.sign(b.vx) * dec;
  }
  // the dive: down held, until he has been under long enough; then up by himself until down is let go
  const diving = !beat && pad.down && st.diveT < SWIM.diveFor;
  st.diveT = pad.down ? st.diveT + dt : 0;
  const target = floatY(w, diving ? 1 : 0);
  b.vy += ((target - b.y) * SWIM.spring - b.vy * SWIM.damp) * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  // (never through the floor, never up out of the water by the bob alone)
  if (b.y > w.bottomY - 2) {
    b.y = w.bottomY - 2;
    b.vy = Math.min(0, b.vy);
  }
  if (b.y < w.surfaceY + SWIM.enter) {
    b.y = w.surfaceY + SWIM.enter;
    b.vy = Math.max(0, b.vy);
  }
  return { kind: 'swim' };
}

/** the bank in front of him (way `dir`) he can climb out onto: a solid face he touches, its top over his feet and close over the water */
export function bankAhead(platforms: readonly Platform[], x: number, dir: 1 | -1, w: CalmPool, half: number = SWIM.half): Platform | undefined {
  return platforms.find((p) => {
    if (p.broken || p.type !== 'solid') return false;
    const gap = dir > 0 ? p.x - (x + half) : x - half - (p.x + p.width);
    if (gap < -SWIM.touch || gap > SWIM.touch) return false;
    return p.y < w.surfaceY + SWIM.float - 4 && p.y >= w.surfaceY - SWIM.climbOut && p.y + p.height > w.surfaceY;
  });
}

/** how far under he is, 0 (floating) to 1 (dived as deep as the dive goes), for the drawing */
export function underOf(w: CalmPool, y: number): number {
  return Math.max(0, Math.min(1, (y - (w.surfaceY + SWIM.float)) / SWIM.dive));
}

/** open water: his body in it, from `up` over his feet to `foot` over them (he lies along the water, never stands in it) */
export const SWIM_BODY = { up: 52, foot: 4 } as const;
/** pinned under a roof with no thumb, he slides out from under it toward its nearer end at this (px/s) */
export const ROOF_SLIP = 70;

/** one frame of OPEN water (CalmPool.feel): the same thumb, the same ways out (swimStep), in the row's numbers */
function openStep(b: SwimBody, st: SwimState, w: CalmPool, F: SwimFeel, pad: SwimPad, dt: number, platforms: readonly Platform[]): { kind: 'swim' | 'leap' | 'out'; bank?: Platform } {
  const top = w.surfaceY + SWIM.float;
  const thumb = pad.steer !== 0 || pad.down || pad.jump;
  // the surprise never takes the thumb away: he is carried in on his own speed, and any thumb ends it once it has been seen
  if (st.firstLeft > 0) st.firstLeft = thumb && st.firstLeft < F.surprise - F.surpriseMin ? 0 : Math.max(0, st.firstLeft - dt);
  const depth = b.y - top;
  st.inFor = (st.inFor ?? 0) + dt;
  const noseWas = st.nose ?? F.noseRest;
  const long = pad.steer !== 0 || Math.abs(b.vx) > 70 ? F.nose : F.noseRest;
  const nose = pad.steer !== 0 && pad.steer !== b.facing ? SWIM.half : Math.max(SWIM.half, noseWas + Math.max(-260 * dt, Math.min(260 * dt, long - noseWas)));
  st.nose = nose;
  // --- across: strokes, each a pull and a glide; let go, one long glide, then a slow drift
  if (pad.steer !== 0) {
    b.facing = pad.steer;
    st.idle = 0;
    const bank = depth < F.near ? bankAhead(platforms, b.x, pad.steer, w, nose) : undefined;
    if (bank) {
      b.x = pad.steer > 0 ? bank.x + SWIM.half - 4 : bank.x + bank.width - SWIM.half + 4;
      b.y = bank.y;
      b.vx = pad.steer * Math.min(F.base, Math.max(60, Math.abs(b.vx)));
      b.vy = 0;
      st.stroke = st.kick = undefined;
      return { kind: 'out', bank };
    }
    const along = b.vx * pad.steer;
    st.stroke = st.stroke === undefined || along < 0 ? 0 : st.stroke + dt;
    if (st.stroke === 0) st.strokes = (st.strokes ?? 0) + 1;
    if (st.stroke >= F.every) {
      st.stroke -= F.every;
      st.strokes = (st.strokes ?? 0) + 1;
    }
    const v = along < F.base ? Math.min(F.base, along + F.acc * (along < 0 ? 1.6 : 1) * dt)
      : st.stroke < F.pullFor ? (along > F.top ? along - F.drag * dt : Math.min(F.top, along + F.pull * dt)) : Math.max(F.base, along - F.drag * dt);
    b.vx = v * pad.steer;
  } else {
    st.stroke = undefined;
    st.idle = pad.down || pad.jump ? 0 : (st.idle ?? 0) + dt;
    b.vx *= Math.exp(-F.coast * dt);
    if (st.idle > F.restAfter && depth < F.near && Math.abs(b.vx) < F.drift + 8) b.vx += (b.facing * F.drift - b.vx) * Math.min(1, dt * 2);
  }
  // --- up and down: a flick, a dive, or the water lifting him
  if (pad.jump) {
    if (depth <= F.near) {
      b.y = Math.min(b.y, top);
      return leapOut(b, st, F, st.kick ?? 0, pad.steer);
    }
    st.kick = Math.max(st.kick ?? 0, depth);
  }
  // (against a side under water, a bank's or a sandbar's, the thumb held toward it takes him up it, whatever else the thumb does: getting out
  //  never needs a trick. A child's thumb slips down the glass as it pushes, and held him down there against the bank. But against a wall with no way
  //  out over it, a thumb held down is meant: the way on is a hole in it, lower: ENG-W6TIDE's find)
  const up = pad.steer !== 0 && st.blocked === pad.steer && !(st.wall && pad.down);
  const down = pad.down && !up;
  if (st.kick !== undefined && down) st.kick = undefined;
  if (st.kick !== undefined) {
    b.vy += (-F.kick - b.vy) * Math.min(1, dt * 14);
    if (depth < 12) {
      b.y = Math.min(b.y, top);
      return leapOut(b, st, F, st.kick, pad.steer);
    }
  } else if (st.inFor < F.plungeFor && b.vy > 0 && !down && !up) b.vy *= Math.exp(-2.5 * dt);
  else if (down) b.vy += (F.down - b.vy) * Math.min(1, dt * F.downEase);
  else if (depth > F.near) {
    const want = -(up ? F.base : pad.steer !== 0 ? F.riseSteer : F.rise), a = F.riseAcc * (up ? 3 : 1) * dt;
    b.vy += Math.max(-a, Math.min(a, want - b.vy));
  } else b.vy += (-depth * SWIM.spring - b.vy * SWIM.damp) * dt;
  // --- move, and the solid things in the water: roots' sides, undersides and tops, the banks and the bed
  let nx = b.x + b.vx * dt;
  let ny = b.y + b.vy * dt;
  let roof: Platform | undefined;
  st.blocked = undefined;
  st.wall = undefined;
  for (const p of platforms) {
    const l = b.facing < 0 ? nose : SWIM.half, r = b.facing > 0 ? nose : SWIM.half;
    if (p.broken || p.type !== 'solid' || nx + r <= p.x || nx - l >= p.x + p.width || ny - SWIM_BODY.foot <= p.y || ny - SWIM_BODY.up >= p.y + p.height) continue;
    // (in over it or under it already: its top or its underside stops him. Else its side does, his nose first)
    const under = b.y - SWIM_BODY.up >= p.y + p.height - 2, over = b.y - SWIM_BODY.foot <= p.y + 2;
    if (!under && !over) {
      nx = nx < p.x + p.width / 2 ? p.x - r : p.x + p.width + l;
      st.blocked = nx < p.x + p.width / 2 ? 1 : -1;
      st.wall = p.y < w.surfaceY - SWIM.climbOut;
      b.vx = 0;
    } else if (over) {
      ny = p.y + SWIM_BODY.foot;
      b.vy = Math.min(0, b.vy);
    } else {
      ny = p.y + p.height + SWIM_BODY.up;
      b.vy = Math.max(0, b.vy);
      st.kick = undefined;
      roof = p;
    }
  }
  // (held under a roof with no thumb: he slides out by himself, so nobody is ever stuck under one)
  if (roof && pad.steer === 0 && !pad.down) nx += (Math.abs(b.vx) > 20 ? Math.sign(b.vx) : nx < roof.x + roof.width / 2 ? -1 : 1) * ROOF_SLIP * dt;
  b.x = nx;
  b.y = Math.min(ny, w.bottomY - 2);
  if (b.y === w.bottomY - 2) b.vy = Math.min(0, b.vy);
  // (the bob never lifts him out: only a flick does)
  if (b.y < w.surfaceY + SWIM.enter) {
    b.y = w.surfaceY + SWIM.enter;
    b.vy = Math.max(0, b.vy);
  }
  return { kind: 'swim' };
}

/** out of the water: higher from a deeper kick, his speed across kept (a steering thumb never leaps slower than a run) */
function leapOut(b: SwimBody, st: SwimState, F: SwimFeel, from: number, steer: -1 | 0 | 1): { kind: 'leap' } {
  // (again and again on the spot: each quick leap a little higher, up to three)
  st.leaps = (st.inFor ?? 9) <= F.againFor && st.leaps ? Math.min(F.againMax, st.leaps + 1) : 1;
  b.vy = -Math.min(F.leapMax + F.again, F.leap + (F.leapMax - F.leap) * Math.min(1, from / F.deep) + F.again * (st.leaps - 1));
  if (steer !== 0) b.vx = steer * Math.max(F.leapRun, b.vx * steer);
  st.kick = st.stroke = undefined;
  st.idle = 0;
  return { kind: 'leap' };
}

/** the calm water's depth he may start to swim in at x: to the first solid top under the water there (a shallow shelf is waded, not swum) */
export function depthAt(w: CalmPool, x: number, platforms: readonly Platform[]): number {
  let y = w.bottomY;
  for (const p of platforms) if (!p.broken && p.type === 'solid' && p.y > w.surfaceY && p.y < y && x > p.x - 4 && x < p.x + p.width + 4) y = p.y;
  return y - w.surfaceY;
}
