/**
 * The walking giant's TOY ROW (a test HARNESS: tools/engine/generalitycheck.ts exempts *Harness.ts; it names a toy id, so it may not be
 * engine code). A hand-made direct level (direct/lay.ts) that is no stage of the game: one flat floor, a giant that walks a script on
 * the first stretch (a long listen, a short sniff, a look back and, on Normal, the half-step), then a second giant's CLOSING on the
 * next: it stands, he holds still, it sniffs, walks off and its last stamp breaks the packed wall before the exit.
 * Read by gaitRow.test.ts (the real engine, frame by frame), gaitFlight.test.ts (the flown fairness numbers), tools/inspect/gaitBots.test.ts
 * (the bots' "step when it steps"), each through gaitPlayHarness.ts withGaitToy, and by the page for the stills and the draw check
 * (tools/engine/gaitBoot.ts lends it a slot). Both settings; Easy is never harder (gait.ts checkGait).
 */
import type { DirectLayout, DirectLevel, Giant } from './lay.ts';
import type { GaitSet } from '../gait.ts';
import { cfg as toyCfg } from '../gen2/toyWorld.ts';
import type { LevelConfig } from '../types.ts';

// (3-95 is the frog line's page toy and 3-96 the thread's, threadFixtureStage.ts: this row keeps its own id)
export const GAIT_TOY = '3-94';
export const gaitCfg: LevelConfig = { ...toyCfg(GAIT_TOY, 'sprint'), unlocked: true };

/** the floor's top, the world's size */
/** (its stride: four of them, one foot's own step, are three quarters of how tall it stands, so its walk reads as a walk: gaitDraw.ts) */
export const TOY = { floor: 770, width: 6200, height: 1400, stride: 56, tall: 300, firmEvery: 6 } as const;
/** the first stretch (he travels right, behind it), the closing's stretch, the wall, the exit */
export const WALK = { from: 700, to: 3300, x: 1400, far: 2600 } as const;
export const CLOSE = { from: 3700, to: 5000, x: 5000 - 4 * TOY.stride, wall: { x0: 5000, x1: 5056, top: TOY.floor - 420 } } as const;
/** the floor, in four pieces at one height: the draw check stands him in the middle of each (tools/perf/run.mjs: a spot a platform), so
 *  one spot is at the walker's heels as it sets off and one is under the closing giant where it stands */
export const FLOORS = [[0, 1500], [1500, 3900], [3900, 4700], [4700, TOY.width]] as const;

/** the settings' numbers (the board's lists, 3-3.md: grace 0.5 s Normal, 1.0 s Easy; a stop announced 0.5 / 0.8 s ahead; Easy's rhythm
 *  steady, with no half-step; the closing's hold 6 s Normal, 4 s Easy) */
export const NORMAL: GaitSet = {
  stepS: 0.8, announce: 0.5, grace: 0.5, tell: 0.5, shut: 0.2, spare: 1, after: 1, hold: 6,
  beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.4, kind: 'sniff' }, { steps: 4, stop: 3, kind: 'look' }, { steps: 1, stop: 1.8, kind: 'listen', half: true }],
};
export const EASY: GaitSet = {
  stepS: 0.9, announce: 0.8, grace: 1, tell: 0.8, shut: 0.3, spare: 1, after: 1.2, hold: 4,
  beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.8, kind: 'sniff' }, { steps: 4, stop: 2.8, kind: 'look' }],
};

/** the two giants are one creature, a stretch each: one beat */
export const TOY_BEAT = 'giant';
const walker: Giant = { beat: TOY_BEAT, x: WALK.x, floor: TOY.floor, dir: 1, stride: TOY.stride, far: WALK.far, tall: TOY.tall, firmEvery: TOY.firmEvery, from: WALK.from, to: WALK.to, normal: NORMAL, easy: EASY };
/** the closing: it walks in two steps and stands; after his hold and its sniff, four footfalls to the wall, the fourth the stamp */
const closer: Giant = {
  beat: TOY_BEAT, x: CLOSE.x - 2 * TOY.stride, floor: TOY.floor, dir: 1, stride: TOY.stride, far: 2 * TOY.stride, tall: TOY.tall, from: CLOSE.from, to: CLOSE.to,
  normal: { ...NORMAL, beats: [{ steps: 2, stop: 0 }] }, easy: { ...EASY, beats: [{ steps: 2, stop: 0 }] },
  closing: { sniff: 1.6, steps: 4, out: 6, wall: CLOSE.wall },
};

const layout = (): DirectLayout => ({
  width: TOY.width, height: TOY.height, spawn: { x: 300, floor: TOY.floor }, exit: { x: TOY.width - 400, floor: TOY.floor },
  beats: [
    { name: 'follow', x0: 0, x1: 3500, floors: FLOORS.map(([x0, x1]) => ({ x0, x1, y: TOY.floor })), giants: [walker] },
    { name: 'closing', x0: 3500, x1: TOY.width, giants: [closer] },
  ],
});
export const GAIT_LEVEL: DirectLevel = { id: GAIT_TOY, layouts: [{ normal: layout(), easy: layout() }] };
