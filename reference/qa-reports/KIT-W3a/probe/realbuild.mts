// KIT-W3a box y (the lead's order on TAIL-DARKSLOW's late note): ONE real 3-1 row build the game's way (generateStage -> pipeline.ts
// provenGen2Stage: the asked seed, then up to PROVEN.walk 24 tries, each a full buildGen2Stage; all refused -> it throws), timed, with
// the tries it took (st.gen2.proven.tried when it walked; 1 when the asked seed built; the walk when it threw).
// Usage: SEED=1 D=normal npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
import { PROVEN } from '../../../../src/game/gen2/pipeline.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
const seed = Number(process.env.SEED ?? 1), d = (process.env.D ?? 'normal') as 'normal' | 'easy';
const config = { ...generateAllLevels().find((c) => c.id === STAGE_31 && !c.secret)!, unlocked: true };
const t0 = Date.now();
let line: string;
setLayoutVariant(seed);
try {
  const st: any = generateStage(config, d);
  const tried = st.gen2?.proven?.tried ?? 1;
  line = `BUILT on seed ${st.gen2?.proven?.used ?? seed}, ${tried} tries, ${st.platforms.length} platforms`;
} catch (e) {
  const m = (e as Error).message;
  line = `THREW after ${/no seed of (\d+)/.exec(m)?.[1] ?? '?'} tries (PROVEN.walk ${PROVEN.walk}): ${m.slice(0, 300)}`;
} finally {
  setLayoutVariant(null);
}
console.log(`REALBUILD counts: 3-1 ${d} seed ${seed}: ${((Date.now() - t0) / 1000).toFixed(1)} s; ${line}`);
