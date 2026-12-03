// ENG-LINE31-a: the game's Play path for a listed stage (seedList.ts buildPlayStage): the proven seed's plan REPLAYED on each setting,
// and the replay's errors printed (a replay with errors falls back to the full search: the stage the player gets moves).
// Usage: VARIANTS=1,8 npx tsx <this> <stage>
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { provenPlan, provenSeedFor, seedListReady } from '../../../../src/game/gen2/seedList.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { listedRoll } from '../../../../src/game/stageGenerator.ts';
const id = process.argv[2];
const c: any = { ...generateAllLevels().find((l) => l.id === id)!, unlocked: true };
const listed: any = listedRoll(c);
console.log(`list ready ${seedListReady(id)}`);
for (const v of (process.env.VARIANTS ?? '8').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  const seed = provenSeedFor(id, v), r = provenPlan(id, seed);
  const st: any = buildGen2Stage({ config: c, kit: listed.kit(), seed, difficulty: d, replay: r! });
  console.log(`replay ${id} ${d} v${v} seed ${seed}: ${st.gen2.errors?.length ? 'ERRORS' : 'clean'}`);
  for (const e of st.gen2.errors ?? []) console.log(`   ${String(e).slice(0, 400)}`);
}
