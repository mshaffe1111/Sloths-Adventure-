// ENG-LINE31-p, the lead's listRules gap (NEXT STEP 3 of ENG-LINE31-o): every registry-listed stage (listed.ts LISTED), every listed seed,
// both settings: listRules.ts lureBreaches on the stage as Play builds it (seedList.ts buildPlayStage, then the row's whole finish,
// listed.ts playFinish), as asPlayedBreaches judges it. One line per stage/seed/setting: its breach count and lines.
// Run from a checkout's root: npx tsx reference/qa-reports/ENG-LINE31-p/listLure.mts > out.txt
import '../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { LISTED, playFinish } from '../../../src/game/gen2/listed.ts';
import { buildPlayStage, hasSeedList, loadSeedList, provenSeeds } from '../../../src/game/gen2/seedList.ts';
import { lureBreaches } from '../../../tools/engine/listRules.ts';
const levels = generateAllLevels();
let stages = 0, rows = 0, breaches = 0;
for (const id of Object.keys(LISTED).sort()) {
  const row = LISTED[id], cfg = levels.find((l) => l.id === id);
  if (!cfg) { console.log(`${id}: no config`); continue; }
  if (hasSeedList(id)) await loadSeedList(id);
  const seeds = provenSeeds(id);
  stages++;
  console.log(`${id}: ${seeds.length} seeds`);
  for (const seed of seeds) for (const d of ['normal', 'easy'] as const) {
    rows++;
    let out: string[];
    try { out = lureBreaches(playFinish(row, structuredClone(buildPlayStage(cfg, row.kit(), seed, d)), d), d, cfg.worldIndex); }
    catch (e) { console.log(`${id} ${seed} ${d}: THREW ${(e as Error).message.slice(0, 100)}`); continue; }
    breaches += out.length;
    if (out.length) console.log(`${id} ${seed} ${d}: ${out.length} | ${out.join(' | ')}`);
  }
}
console.log(`TOTAL: ${stages} stages, ${rows} seed-settings, ${breaches} lure breaches`);
