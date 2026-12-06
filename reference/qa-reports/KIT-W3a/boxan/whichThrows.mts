// KIT-W3a-an: which listed 3-1 seed makes `seedlist 3-1 --check` THROW (every roll refused) instead of naming it. Each seed, each setting,
// the check's own search (listJudge as seedlist.ts builds it); a throw is caught and printed by seed.  npx tsx whichThrows.mts [seed ...]
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
import { buildGen2Stage } from '/home/user/Sloths-Adventure-/src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '/home/user/Sloths-Adventure-/src/game/gen2/listed.ts';
import { listJudge } from '/home/user/Sloths-Adventure-/tools/engine/listRules.ts';
import { QUIET_MAX, loadSeedList, provenSeeds } from '/home/user/Sloths-Adventure-/src/game/gen2/seedList.ts';
const row = listedStage('3-1')!, cfg = generateAllLevels().find((l) => l.id === '3-1')!;
const played = (st: ReturnType<typeof buildGen2Stage>, d: 'normal' | 'easy') => playFinish(row, st, d);
const also = listJudge(cfg, played, QUIET_MAX, row.kit);
await loadSeedList('3-1');
const seeds = process.argv.slice(2).length ? process.argv.slice(2).map(Number) : provenSeeds('3-1');
let threw = 0;
for (const seed of seeds) for (const difficulty of ['normal', 'easy'] as const) {
  try { const st = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty, also }); const e = st.gen2.errors ?? []; console.log(`3-1 seed ${seed} ${difficulty}: ${e.length ? 'ERRORS ' + e[0] : 'built'}`); }
  catch (err) { threw++; console.log(`3-1 seed ${seed} ${difficulty}: THREW ${(err as Error).message.slice(0, 260)}`); }
}
console.log(`WHICHTHROWS counts: ${threw} throws over ${seeds.length} seeds x 2 settings`);
