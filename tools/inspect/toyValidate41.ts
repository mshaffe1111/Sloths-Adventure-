/**
 * validateStage on 4-1's toy rows (ENG-41A: 4-81 the panel ledge, 4-82 the claw pitch, 4-83 the horn), both settings: every line [] and EXIT 0.
 *   npx tsx tools/inspect/toyValidate41.ts
 */
import '../../src/game/headlessDom.ts';
import { layDirect } from '../../src/game/direct/lay.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { validateStage } from '../../src/game/levelCheck.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { PANEL_TOY, panelToyLayout } from '../../src/game/direct/panelHarness.ts';
import { CLAW_TOY, clawToyLayout } from '../../src/game/direct/clawHarness.ts';
import { HORN_TOY, hornToyLayout } from '../../src/game/direct/hornHarness.ts';
let bad = 0;
for (const [id, lay] of [[PANEL_TOY, panelToyLayout], [CLAW_TOY, clawToyLayout], [HORN_TOY, hornToyLayout]] as const) for (const s of ['normal', 'easy'] as const) {
  setDifficulty(s);
  const st = layDirect(threadFixtureLevel(id), lay(s), s);
  const r = validateStage(st);
  const errs = r.errors;
  if (errs.length) bad++;
  console.log(`${id} ${s}: validateStage ${JSON.stringify(errs)}`);
}
console.log(`EXIT ${bad ? 1 : 0}`);
