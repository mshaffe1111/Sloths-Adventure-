/**
 * How far he can be from a take-off at each height, FLOWN on the engine's own air step (ENG-AIRREACH; the lead's ruling 12-21): the level
 * check's air test (airPath.ts, levelCheck.ts airLedge / airClimb) refuses a way on only where no flight of his could be. Until now it
 * read the closed-form reach (physics.ts reachJump, made to be short: a press at the lip, no hang, the second jump's old launch) plus
 * 8 px, 36 to 54 px short of what the engine flies, and refused three real doubles on 1-1. No pad and no margin here: every number is a flight.
 *
 * What is flown (each as engine.ts plays it, 30 frames a second, Jump held):
 *  - he runs off the end at PHYS.maxRun, his middle as far past it as he still stands (STAND_SIDE, and ASSIST.landSide with the help);
 *  - the jump is pressed there, or on any frame after it that is still a jump off the ground (FORGIVE.coyote, and ASSIST.coyote);
 *  - a second jump on every frame after, as strong as the help makes it, added to his rise (secondJumpV): on every stage, taught there yet
 *    or not, since he has it in play (what a stage may ASK of him is the link rules' question, levelCheck.ts doubleAllowed, not the air's);
 *  - the leaf held open wherever it opens (where the stage counts the glide);
 *  - the thumb is off the glass in the air: he keeps his speed (steering on, the engine bleeds a little of it every other frame);
 *  - off a climb: the leap, from just under where the vault takes over, with the late press the climb leaves him (the coyote time he had
 *    as he took hold is still his when he lets go) and the second jump.
 * What lands is the engine's too (onFloor, the lip's hoist): see `Landing` below.
 *
 * Sideways he moves the same every frame of a flight, so the furthest flight at a height is the one longest in the air: the table is
 * filled from a few hundred short flights, once a move set. Past DEEP every flight falls at PHYS.maxFall, three frames to a whole
 * number of px, so a deeper height is the table's own last stretch carried on: the same numbers a longer flight gives (airBound.test.ts).
 */
import type { Difficulty } from './difficulty.ts';
import { airStep, ASSIST, FORGIVE, HERO_WIDTH, PHYS, secondJumpV, SIM_DTS, STAND_SIDE, type AirBody } from './physics.ts';
import { glideBrake, glideStep, newGlide } from './glide.ts';
import { VAULT } from './vineTop.ts';

/** what he may use: the setting, the early-stage help the engine gives there (0..1, engine.ts assistNow), the leaf */
export interface AirMoves { setting: Difficulty; assist: number; glide: boolean }

/** the furthest flights from one kind of take-off, by whole px of height over it (d, negative under it); -1: never that high */
export interface AirFlights {
  /** the highest height with an answer */
  top: number;
  /** how far past the take-off his middle can be at height d (falling through it, or taken onto a piece whose top is there) */
  at(d: number): number;
  /** the widest gap, end to end, he crosses onto a piece whose top is at height d; `block`: a solid 50 px tall or more (its lip hoists him) */
  gap(d: number, block: boolean): number;
}
export interface AirBound { ledge: AirFlights; climb: AirFlights; /** how far past a piece's end his middle still lands on it, falling onto it */ land: number; bytes: number }

const DT = SIM_DTS[0];
/** half his body against a wall's face (engine.ts "Solid ground blocks": half) and the slowest rise a lip still takes him from */
const FACE_HALF = 19, HOIST_VY = -120, WALL_UNDER = 6;
/** a foot this far over a top is falling onto it, not walking off beside it (engine.ts onFloor: playerPrevFeet < plat.y - 2) */
const FROM_OVER = 2;
/** the leap off a climb, sideways (engine.ts Natural Exit C: 330 px/s) */
const CLIMB_LEAP = 330;
/** feet this near a whole px are on either side of it by the last bits of a float: the frame that carries him further counts */
const EXACT = 1e-6;
/** the table: from TOP px over the take-off to DEEP px under it. By DEEP every flight has had both its jumps, spent its leaf and falls at
 *  full speed */
const TOP = 420, DEEP = 1200, SIZE = TOP + DEEP + 1;
/** three frames of the fastest fall are a whole number of px: past DEEP the flights repeat every PERIOD px */
const PERIOD_FRAMES = 3, PERIOD = Math.round(PHYS.maxFall * DT * PERIOD_FRAMES);

/** one frame as the engine flies it, the leaf included (the thumb off the glass) */
function step(b: AirBody, g: ReturnType<typeof newGlide> | null, held: boolean): void {
  if (!g) { airStep(b, DT, 0, held); return; }
  // (airStep's gravity, then the leaf's brake, then the move: engine.ts's order)
  const x = b.x, y = b.y;
  airStep(b, DT, 0, held);
  b.vy = glideBrake(b.vy, glideStep(g, { has: true, airborne: true, held, vy: b.vy }, DT), DT);
  b.x = x + b.vx * DT;
  b.y = y + b.vy * DT;
}

/** a way off: his body as it starts, Jump held already or not, and the frames of his coyote time gone before he first moves (off a climb: one) */
interface Start { b: AirBody; held: boolean; gone: number }

function flyAll(m: AirMoves, s: Start): AirFlights & { bytes: number } {
  const help = m.assist, forgive = FORGIVE[m.setting];
  const side = (STAND_SIDE + ASSIST.landSide * help) * HERO_WIDTH;
  const catchUnder = 14 + ASSIST.catchDrop * help;
  const v2 = PHYS.doubleV * (1 + ASSIST.doubleJump * help);
  const at = new Float64Array(SIZE).fill(-1), thin = new Float64Array(SIZE).fill(-1), block = new Float64Array(SIZE).fill(-1);
  /** x at the first whole height (px UNDER the take-off) no higher than `from`, if no lower than `to`; every lower one is filled below */
  const put = (into: Float64Array, from: number, to: number, x: number) => {
    const t = Math.max(from, -TOP);
    if (t <= to && t <= DEEP && x > into[t + TOP]) into[t + TOP] = x;
  };
  const note = (prev: number, b: AirBody) => {
    // (onto a lip from as far under it as the hoist takes him, engine.ts forgive.mantle; blockBeside: a wall to him from 6 px under)
    if (b.vy >= HOIST_VY) put(block, Math.ceil(b.y - forgive.mantle - EXACT), Math.ceil(b.y - WALL_UNDER) - 1, b.x + FACE_HALF);
    if (b.vy < 0) return;
    const to = Math.floor(b.y);
    put(at, Math.floor(prev - EXACT) + 1, to, b.x);
    // (falling onto it from over it: his foot may miss the end by forgive.landPx; from no more than the catch under it: within `side`)
    const over = Math.floor(prev + FROM_OVER - EXACT) + 1, under = Math.ceil(prev - catchUnder - EXACT);
    put(thin, over, to, b.x + side + forgive.landPx);
    put(thin, under, to, b.x + side);
    // (a block's face is a wall to him first: fallen further past its top than the hoist takes him, it pushes him off instead)
    put(block, over, to, b.x + side + forgive.landPx);
    put(block, Math.max(under, Math.ceil(b.y - forgive.mantle - EXACT)), to, b.x + side);
  };
  const flyOn = (b: AirBody, g: ReturnType<typeof newGlide> | null, second: boolean): void => {
    // (until he has fallen at full speed for a whole PERIOD: from there the flight only repeats itself, and so does a second jump taken later)
    for (let full = 0; full <= PERIOD_FRAMES; full = b.vy >= PHYS.maxFall ? full + 1 : 0) {
      if (second) flyOn({ ...b, vy: secondJumpV(b.vy, v2) }, g && { ...g }, false);
      const prev = b.y;
      step(b, g, true);
      note(prev, b);
    }
  };
  const b = { ...s.b }, g = m.glide ? newGlide() : null;
  const vx = b.vx;
  if (!s.held) put(at, 0, 0, b.x);
  // the press: before he moves, or after any frame the coyote time still holds (engine.ts: set as he stands, less a frame each frame)
  let left = forgive.coyote + ASSIST.coyote * help + 0.001;
  for (let k = 0; k < s.gone; k++) left = Math.max(0, left - DT);
  for (; left > 0; left = Math.max(0, left - DT)) {
    const c = { ...b, vy: -PHYS.jumpV }, h = g && { ...g };
    const p = c.y;
    step(c, h, true);
    note(p, c);
    flyOn(c, h, true);
    const prev = b.y;
    step(b, g, s.held);
    note(prev, b);
  }
  // a flight at one height goes on to every lower one, at least as far; and PERIOD px lower at least PERIOD_FRAMES frames further
  const carry = vx * DT * PERIOD_FRAMES;
  let top = -TOP;
  for (let i = 0; i < SIZE; i++) {
    for (const a of [at, thin, block]) {
      if (i > 0 && a[i - 1] > a[i]) a[i] = a[i - 1];
      if (i >= PERIOD && a[i - PERIOD] >= 0 && a[i - PERIOD] + carry > a[i]) a[i] = a[i - PERIOD] + carry;
    }
    // (his middle where a piece took him: its end less how far past it he may be)
    at[i] = Math.max(at[i], thin[i] - side - forgive.landPx, block[i] < 0 ? -1 : block[i] - side - forgive.landPx);
    if (at[i] < 0 && block[i] < 0) top = i + 1 - TOP;
  }
  const read = (a: Float64Array, d: number): number => {
    if (d > TOP) return -1;
    if (-d <= DEEP) return a[TOP - d];
    const n = Math.ceil((-d - DEEP) / PERIOD);
    return a[TOP - d - n * PERIOD] + n * carry;
  };
  return { top: -top, at: (d) => read(at, d), gap: (d, b) => read(b ? block : thin, d), bytes: 3 * SIZE * 8 };
}

/** every flight of a move set (a few hundred short ones: the caller keeps it, levelCheck.ts airReachFor) */
export function flyBound(m: AirMoves): AirBound {
  const side = (STAND_SIDE + ASSIST.landSide * m.assist) * HERO_WIDTH;
  const ledge = flyAll(m, { b: { x: side, y: 0, vx: PHYS.maxRun, vy: 0 }, held: false, gone: 0 });
  // (a climb: the leap from VAULT.over px under its top, engine.ts Natural Exit C; nearer the top any way off is the vault, which is lower
  //  and slower at every height, as the sideways hop is)
  const climb = flyAll(m, { b: { x: 0, y: VAULT.over, vx: CLIMB_LEAP, vy: -PHYS.treeLeapV }, held: true, gone: 1 });
  return { ledge, climb, land: side + FORGIVE[m.setting].landPx, bytes: ledge.bytes + climb.bytes };
}
