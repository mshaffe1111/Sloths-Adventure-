/**
 * A page's bar toy (tools/engine/barshoot.mjs, the stills; ENG-34A): loaded before the game's entry, it lists the bar's toy row
 * (src/game/direct/barHarness.ts, the row barRows.test.ts and barBots play) as a DIRECT level under the slot id the page names
 * (globalThis __BAR_SLOT, set before any script runs), so the game's own build lays and plays it as the tests do. A slot that is already a
 * direct level of the game is refused. What it laid goes on globalThis __BAR_TOY for the shooter's check that the page built what the
 * tests play. Nothing in the game imports this; no stage is named in this file: it is handed one.
 */
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { layDirect } from '../../src/game/direct/lay.ts';
import { barCfg, barLevel } from '../../src/game/direct/barHarness.ts';
import { difficulty } from '../../src/game/difficulty.ts';

const g = globalThis as { __BAR_SLOT?: string; __BAR_TOY?: unknown };
const slot = g.__BAR_SLOT;
if (slot) {
  if (Object.hasOwn(DIRECT_LEVELS, slot)) throw new Error(`barBoot: ${slot} is a direct level of the game: lend the toy a slot no direct level plays`);
  const level = barLevel();
  DIRECT_LEVELS[slot] = { ...level, id: slot };
  const st = layDirect(barCfg, level.layouts[0][difficulty()], difficulty());
  g.__BAR_TOY = { setting: difficulty(), vines: st.vines.length, pods: st.pods?.length ?? 0, caps: st.platforms.filter((p) => p.pad?.bar).length, tempo: !!st.tempo };
}
