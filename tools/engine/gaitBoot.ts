/**
 * A page's walking-giant toy (tools/engine/gaitshoot.mjs, the stills; tools/perf/run.mjs PERF_BOOT, the draw check): loaded before the
 * game's entry, it lists the giant's toy row (src/game/direct/gaitHarness.ts, the row gaitRow.test.ts and the bots play) as a DIRECT level
 * under the slot id the page names (globalThis __GAIT_SLOT, set before any script runs), so the game's own build lays and plays it as
 * the tests do. The toy's own id is no stage the page can start, so the slot lends it one; a slot that is already a direct level of the
 * game is refused. What it laid goes on globalThis __GAIT_TOY for the shooter's check that the page built what the tests play. Nothing
 * in the game imports this; no stage is named in this file: it is handed one.
 */
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { layDirect } from '../../src/game/direct/lay.ts';
import { DARK_LEVEL, GAIT_LEVEL, NOSE_LEVEL, NOSE_SAYS_LEVEL, REST_LEVEL, SAYS_LEVEL, gaitCfg } from '../../src/game/direct/gaitHarness.ts';
import { difficulty } from '../../src/game/difficulty.ts';

const g = globalThis as { __GAIT_SLOT?: string; __GAIT_ROW?: string; __GAIT_TOY?: unknown };
const slot = g.__GAIT_SLOT;
if (slot) {
  if (Object.hasOwn(DIRECT_LEVELS, slot)) throw new Error(`gaitBoot: ${slot} is a direct level of the game: lend the toy a slot no direct level plays`);
  // (__GAIT_ROW 'rest': the rest-and-wake row, one body over three stretches; 'says': that row with words laid in its closing;
  //  'dark': the dark row, three bodies of one creature that come out of the dark and go into it; 'nose': the nose row, the closing
  //  nose to nose; 'nosesays': that row with words laid at its end; unset: the giant's first toy row)
  const level = g.__GAIT_ROW === 'rest' ? REST_LEVEL : g.__GAIT_ROW === 'says' ? SAYS_LEVEL : g.__GAIT_ROW === 'dark' ? DARK_LEVEL : g.__GAIT_ROW === 'nose' ? NOSE_LEVEL : g.__GAIT_ROW === 'nosesays' ? NOSE_SAYS_LEVEL : GAIT_LEVEL;
  DIRECT_LEVELS[slot] = { ...level, id: slot };
  const st = layDirect(gaitCfg, level.layouts[0][difficulty()]);
  g.__GAIT_TOY = { setting: difficulty(), gaits: st.gaits!.map((d) => ({ x: d.x, from: d.from, to: d.to, wall: d.closing?.wall ?? null })), platforms: st.platforms.length };
}
