/**
 * The TOY ROW for the glowworm thread and the amber eye pair (W3-KIT K3, K4; ENG-33A), before 3-3 is built: a short hand-made World 3
 * stage (direct/lay.ts, as 3-3 will be) with each piece once, on the real engine, for the tests, the bots, the draw check and the stills.
 * `?fixture=thread` or `window.__play('3-96')` in a DEV build only; in no world's list, never in a shipped build's menu.
 *
 *   A 'the swing'  three threads that only hang (dark, lit, gold and knotted), swinging on the toy's step clock: four steps, then a stop;
 *                  a half-shut eye pair far back that blinks;
 *   B 'the climb'  a ledge 260 px up (over any jump): the only way is a lit, knotted thread, climbed as a vine, swinging on the same beat;
 *   C 'the fuse'   a second wall with a DARK thread that cannot be taken until its fuse has lit it: the fuse is set off as he passes its
 *                  point and runs out along two hanging threads to the climb at a set speed, so he arrives before the light and waits;
 *                  an eye pair far back at the top that opens as he comes and slides away when he is near.
 */
import type { LevelConfig } from './types.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { ClockDef } from './stageKit.types.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { generateAllLevels } from './worldsData.ts';

export const THREAD_FIXTURE_ID = '3-96';

/** the floors' heights: the low floor, the ledge the lit thread climbs to, the top the fused thread climbs to */
export const TOY_Y = { low: 770, high: 510, top: 250 } as const;
/** where the toy's pieces stand (x): the tests and the stills read them here */
export const TOY_X = { hang: [520, 700, 880], eyesA: 1180, climb: 2074, fuse: 2800, burn: [2960, 3110], fused: 3274, eyesC: 3760, exit: 4000 } as const;
/** the toy's step clock: four footfalls 0.8 s apart, then a stop of 2.6 s (a thread swings as each 'on' begins) */
export const TOY_STEPS: ClockDef = {
  id: 'toy-steps',
  phases: [
    { name: 'warn', seconds: 0.1 }, { name: 'on', seconds: 0.1 }, { name: 'rest', seconds: 0.6 },
    { name: 'warn', seconds: 0.1 }, { name: 'on', seconds: 0.1 }, { name: 'rest', seconds: 0.6 },
    { name: 'warn', seconds: 0.1 }, { name: 'on', seconds: 0.1 }, { name: 'rest', seconds: 0.6 },
    { name: 'warn', seconds: 0.1 }, { name: 'on', seconds: 0.1 }, { name: 'rest', seconds: 3.2 },
  ],
  offset: 0,
  easyStretch: 1,
};
/** the toy fuse: its front runs at this speed (px/s), quicker on Easy */
export const TOY_FUSE = { speed: 150, easy: 1.25, near: 130 } as const;

const beat = { clock: TOY_STEPS.id } as const;

export function threadToyLayout(_setting: Setting): DirectLayout {
  const { low, high, top } = TOY_Y;
  return {
    width: 4300, height: 1000, spawn: { x: 140, floor: low }, exit: { x: TOY_X.exit, floor: top }, clocks: [TOY_STEPS],
    beats: [
      {
        name: 'A the swing', x0: 0, x1: 1500,
        floors: [{ x0: 0, x1: 1500, y: low }],
        dark: [{ x0: 0, x1: 1500, floor: low, glows: [{ x: 260, y: low - 110, awake: true }, { x: 1320, y: low - 110, awake: true }] }],
        threads: [
          { x: TOY_X.hang[0], top: low - 250, bottom: low - 96, look: 'dark', beat },
          { x: TOY_X.hang[1], top: low - 250, bottom: low - 70, look: 'lit', beat },
          { x: TOY_X.hang[2], top: low - 250, bottom: low - 84, look: 'gold', knots: 2, beat },
        ],
        eyes: [{ x: TOY_X.eyesA, y: low - 190, pose: 'half', every: 2.4 }],
      },
      {
        name: 'B the climb', x0: 1500, x1: 2700,
        floors: [{ x0: 1500, x1: 2100, y: low }, { x0: 2100, x1: 3300, y: high }],
        dark: [{ x0: 1500, x1: 2700, floor: low, glows: [{ x: 1760, y: low - 110, awake: true }, { x: 2420, y: high - 110, awake: true }] }],
        threads: [{ x: TOY_X.climb, top: high, bottom: low, look: 'lit', knots: 3, climb: true, beat }],
        flags: [{ x: 2360, floor: high }],
      },
      {
        name: 'C the fuse', x0: 2700, x1: 4300,
        floors: [{ x0: 3300, x1: 4300, y: top }],
        dark: [{ x0: 2700, x1: 4300, floor: high, glows: [{ x: 2760, y: high - 110, awake: true }, { x: 4080, y: top - 110, awake: true }] }],
        fuses: [{ id: 'toy', x: TOY_X.fuse, y: high - 150, speed: TOY_FUSE.speed, easy: TOY_FUSE.easy, on: { near: TOY_FUSE.near } }],
        threads: [
          { x: TOY_X.burn[0], top: high - 250, bottom: high - 110, look: 'dark', fuse: 'toy' },
          { x: TOY_X.burn[1], top: high - 250, bottom: high - 96, look: 'dark', fuse: 'toy', to: 'gold', knots: 1 },
          { x: TOY_X.fused, top, bottom: high, look: 'dark', knots: 3, climb: true, fuse: 'toy', needsLight: true },
        ],
        eyes: [{ x: TOY_X.eyesC, y: top - 62, appear: 440, leave: { near: 210, dx: 150, dy: -8 } }],
      },
    ],
  };
}

function devBuild(): boolean {
  try {
    return !!import.meta.env.DEV;
  } catch {
    return false;
  }
}

/** the toy's config: 3-2's (a hand-made World 3 stage), renamed, in no world's list */
export function threadFixtureLevel(): LevelConfig {
  return { ...generateAllLevels().find((l) => l.id === '3-2')!, id: THREAD_FIXTURE_ID, miniIndex: 9, unlocked: true } as LevelConfig;
}

/** the fixture config when the page asks for it (`?fixture=thread`), or null (always null in a shipped build) */
export const threadFixtureConfig = (which: string | null): LevelConfig | null => (devBuild() && which === 'thread' ? threadFixtureLevel() : null);
/** the fixture config for its id (window.__play), or null */
export const threadFixtureFor = (id: string): LevelConfig | null => (devBuild() && id === THREAD_FIXTURE_ID ? threadFixtureLevel() : null);

/** the toy as the engine's stage on a setting (the tests build it by this; the page through generateStage in a DEV build) */
export function buildThreadFixtureStage(config: LevelConfig, difficulty: Setting): GeneratedStage {
  return layDirect(config, threadToyLayout(difficulty));
}
