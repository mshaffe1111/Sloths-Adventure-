/**
 * validateStage on 4-2's toy rows (ENG-42A), both settings: every line [] and EXIT 0. `--without-leaf`: each judged as a stage before the
 * leaf may be needed (mini 6, mission 36: skills.ts), where a row that needs the leaf must FAIL.
 *   npx tsx tools/inspect/toyValidate42.ts [--without-leaf]
 */
import '../../src/game/headlessDom.ts';
import { layDirect } from '../../src/game/direct/lay.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { validateStage } from '../../src/game/levelCheck.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { LEAF_TOY, leafToyLayout } from '../../src/game/direct/leafHarness.ts';
const without = process.argv.includes('--without-leaf');
let bad = 0;
for (const [id, lay] of [[LEAF_TOY, leafToyLayout]] as const) for (const s of ['normal', 'easy'] as const) {
  setDifficulty(s);
  const cfg = { ...threadFixtureLevel(id), ...(without ? { miniIndex: 6 } : {}) };
  const st = layDirect(cfg, lay(s), s);
  const errs = validateStage(st).errors;
  if (errs.length) bad++;
  console.log(`${id} ${s}${without ? ' without the leaf' : ''}: validateStage ${JSON.stringify(errs)}`);
}
console.log(`EXIT ${bad ? 1 : 0}`);
