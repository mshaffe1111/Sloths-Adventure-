/**
 * THE VEILED LOOKOUT on one toy row (ENG-45A job 4; the lead 12-17: "a piece's test never depends on a level laying it"): a lookout
 * capuchin (capuchin.ts, job 'lookout') sits on the path watching a stretch, and a curtain of water (waterfalls.ts Waterfall.veil) pours
 * over the path inside that stretch. Seen in the open it stares, then screeches; standing behind the curtain he is hidden (W4Play
 * behindFall). It was proven on the old 4-5, the only stage that laid one, until 4-5 went direct without it (DIRECT-45).
 * `window.__play('4-56')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World
 * 4's own config (4-1's look). No direct row lays a capuchin or a veil: the toy's own World 4 extras (threadFixtureStage.ts TOYS `w4`).
 * Read by w4Runtime.test.ts ('a lookout'). (REL-48: its own file since 4-8's collared lookout, toy 4-60, took lookoutHarness.ts.)
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { W4Extras } from '../w4Play.ts';

export const VEILED_LOOKOUT_TOY = '4-56';
export const VEILED_LOOKOUT_ROW = {
  floor: 700, width: 2400, spawn: 200,
  /** the lookout on the path and the stretch it watches */
  monkey: { x: 1700, x0: 800, x1: 1650 },
  /** the curtain of water inside its watch */
  veil: { x: 1150, width: 120, top: 300 },
  exit: 2200,
} as const;

export function veiledLookoutToyLayout(_setting: Setting): DirectLayout {
  const T = VEILED_LOOKOUT_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [{ name: 'A the veiled lookout', x0: 0, x1: T.width, floors: [{ x0: 0, x1: T.width, y: T.floor, style: 'moss_stone' }] }],
  };
}

/** the toy's own World 4 extras: the lookout and the curtain of water in its watch */
export function veiledLookoutToyW4(): Partial<W4Extras> {
  const T = VEILED_LOOKOUT_ROW;
  return {
    monkeys: [{ job: 'lookout', x: T.monkey.x, y: T.floor, x0: T.monkey.x0, x1: T.monkey.x1 }],
    falls: [{ id: 1, x: T.veil.x, width: T.veil.width, top: T.veil.top, bottom: T.floor, veil: true }],
  };
}
