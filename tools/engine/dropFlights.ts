/**
 * dropFlights: a single FLICK down a drop, FLOWN on the real engine (ENG-DROP-a, 12-03). engine.ts at a fixed step (1/30 s, or 1/25 s for a
 * slow phone) through realPlay.ts on a bare world, the game's own InputEngine on him as touchRig.ts wires it (a flick: the press lifted at
 * once, held 220 ms by the input): reference/specs/sims/flight.ts's `dist` flight with the far top `drop` px DOWN.
 *
 * World: floor A (top y FLOOR, right lip x LIP); the far bank B from LIP + width, its top `drop` px lower, 600 px deep (a bank: the lip's
 * hoist works on it, as on every bank a stage lays).
 * EVERY TIME: he runs right at full speed from well back; each frame on which a flick is read while he stands on A with his centre from
 * the band's take-off spot (bands.md s1 / reach.ts TAKEOFF: 70 px before the lip on Easy, 55 on Normal) to the lip is one try, at every
 * phase of the run-up (0.5 px steps over one frame's run). A width is landed EVERY TIME when every try ends standing on B.
 * THE HELP: Easy keeps the first stage's help on every stage (engine.ts assistNow); Normal flies the first stage with no early-stage help
 * left (physics.ts easeAssist 0): the least help any stage gets, so a width landed there is landed on every stage.
 * Read by tests and tools, never by the game.
 */
import '../../src/game/headlessDom.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import { InputEngine } from '../../src/game/inputEngine.ts';
import { difficulty, setDifficulty, type Difficulty } from '../../src/game/difficulty.ts';
import { easeAssist, PHYS } from '../../src/game/physics.ts';
import { TAKEOFF } from '../../src/game/gen2/reach.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import type { Platform } from '../../src/game/types.ts';

const FLOOR = 5000;
const LIP = 3000;
/** the frame rates flown: the game's 30 fps and a slow phone's 25 (bands.md s1: a slow phone loses about 3 px of apex) */
export const FPS = [30, 25] as const;
/** a flick: the press lifted at once, kept down 220 ms by the input (flight.ts HOLD_MS.flick) */
const FLICK_MS = 220;
/** he starts this far before the lip: every take-off spot the band names comes after at least one whole frame of full run */
const RUN_UP = 160;

const solid = (id: number, x: number, y: number, width: number, height: number): Platform => ({ id, x, y, width, height, type: 'solid' }) as Platform;

/** the stage Normal is flown on: the first with no early-stage help left (computed, never named) */
export function helpZeroStage(): string {
  const c = generateAllLevels().find((l) => !l.secret && easeAssist((l.worldIndex - 1) * 10 + l.miniIndex) === 0);
  if (!c) throw new Error('dropFlights: no stage without early-stage help');
  return c.id;
}

interface Rig { r: RealPlay; inp: InputEngine }
const rigs = new Map<Difficulty, Rig>();
/** one engine per setting, built on that setting (the engine and its input read Easy once, as they start) */
function rigFor(setting: Difficulty): Rig {
  let g = rigs.get(setting);
  if (!g) {
    const was = difficulty();
    setDifficulty(setting);
    try {
      const r = new RealPlay(helpZeroStage(), 1);
      const inp = new InputEngine();
      inp.source = 'pad';
      r.e.input = inp as never;
      g = { r, inp };
      rigs.set(setting, g);
    } finally {
      setDifficulty(was);
    }
  }
  return g;
}

/** one try: 'skip' when the flick on frame f1 is not read on A inside the take-off window (`past`: he is already past the lip) */
function tryOnce(g: Rig, setting: Difficulty, width: number, drop: number, phase: number, f1: number, step: number): boolean | 'skip' | 'past' {
  const { r, inp } = g;
  r.bare([solid(1, 100, FLOOR, LIP - 100, 600), solid(2, LIP + width, FLOOR + drop, 900, 600)]);
  r.stand(LIP - RUN_UP - phase, FLOOR);
  inp.clearAll();
  Object.assign(r.p, { vx: PHYS.maxRun, facing: 1 });
  inp.triggerTouchMove('right');
  for (let f = 0; f < 240; f++) {
    if (f === f1) {
      const at = r.p.x - LIP;
      if (at > 0) return 'past';
      if (!r.p.grounded || at < -TAKEOFF[setting]) return 'skip';
      inp.triggerTouchUp(0, FLICK_MS);
      inp.releaseTouchUp();
    }
    r.p.invincibleTimer = 1e9;
    r.e.update(step);
    if (f < f1) continue;
    if (r.p.grounded && r.standingOn === 2) return true;
    // (flight.ts fly's own guard: the press has 4 frames to lift him before a foot still on A counts as a miss)
    if (f > f1 + 4 && r.p.grounded) return false;
    if (r.p.y > FLOOR + drop + 300) return false;
  }
  return false;
}

export interface Every { landed: boolean; tries: number; misses: number }
/** is a gap `width` px wide, its far top `drop` px down, landed EVERY TIME by a flick at this frame rate (see the header) */
export function everyTime(setting: Difficulty, drop: number, width: number, fps: (typeof FPS)[number]): Every {
  const g = rigFor(setting), step = 1 / fps;
  const was = difficulty();
  setDifficulty(setting);
  try {
    let tries = 0, misses = 0;
    for (let phase = 0; phase < PHYS.maxRun * step; phase += 0.5) {
      for (let f1 = 0; f1 < 60; f1++) {
        const t = tryOnce(g, setting, width, drop, phase, f1, step);
        if (t === 'past') break;
        if (t === 'skip') continue;
        tries++;
        if (!t) misses++;
      }
    }
    return { landed: tries > 0 && misses === 0, tries, misses };
  } finally {
    setDifficulty(was);
  }
}

/** landed every time at BOTH frame rates */
export const everyBoth = (setting: Difficulty, drop: number, width: number): boolean => FPS.every((fps) => everyTime(setting, drop, width, fps).landed);

/** the widest gap (whole px, 60..420) landed every time at both frame rates down this drop; 59 when not even 60 is. Searched by halves (a
 *  wider gap is never easier), then proven: it lands and one px wider does not (a throw if the halving met a gap that is not so) */
export function widestEvery(setting: Difficulty, drop: number): number {
  let lo = 60, hi = 421;
  if (!everyBoth(setting, drop, lo)) return lo - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (everyBoth(setting, drop, m)) lo = m;
    else hi = m;
  }
  if (lo < 420 && everyBoth(setting, drop, lo + 1)) throw new Error(`dropFlights: ${setting} drop ${drop}: ${lo + 1} lands every time though the halving stopped at ${lo}`);
  return lo;
}

/** the first width from `from` up (at most `upTo`) NOT landed every time at either frame rate, with the misses that fail it */
export function firstMiss(setting: Difficulty, drop: number, from: number, upTo = from + 150): { width: number; fps: number; misses: number; tries: number } | undefined {
  for (let w = from; w <= upTo; w++) {
    for (const fps of FPS) {
      const e = everyTime(setting, drop, w, fps);
      if (!e.landed) return { width: w, fps, misses: e.misses, tries: e.tries };
    }
  }
  return undefined;
}
