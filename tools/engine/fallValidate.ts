/**
 * ENG-FALL (the lead's ruling A, 12-11): fallJoints moves pieces on the FINISHED stage, after the roll's own checks, so the finished,
 * post-fix builds are judged here: validateStage with every rule on (walk-under slots included) over the stages named, layouts a-b, both
 * settings, built as the game builds them. Every build must read []. Exit 1 on any error.
 *   npx tsx tools/engine/fallValidate.ts --stages 1-1,4-1,4-6 --layouts 1-16
 */
import '../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../src/game/stageGenerator.ts';
import { easyStage } from '../../src/game/easyMode.ts';
import { withGoals } from '../../src/game/goals.ts';
import { validateStage } from '../../src/game/levelCheck.ts';
import { withSetting } from '../../src/game/settingDials.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const only = arg('--stages')?.split(',');
const [lo, hi] = (arg('--layouts') ?? '1-16').split('-').map(Number);
const t0 = Date.now();
let builds = 0, bad = 0;
for (const c of generateAllLevels().filter((q) => !q.secret && (!only || only.includes(q.id)))) for (const s of ['normal', 'easy'] as const) for (let v = lo; v <= hi; v++) {
  setLayoutVariant(v);
  try {
    const st = s === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
    builds++;
    // (on its own setting's dials, as the game plays it; a gen2 stage reads its own from its budget)
    const errors = withSetting(s, () => validateStage(st)).errors;
    console.log(`${c.id} ${s} L${v}: ${JSON.stringify(errors)}`);
    if (errors.length) bad++;
  } catch (e) { bad++; console.log(`${c.id} ${s} L${v}: ERROR ${String((e as Error).message).slice(0, 160)}`); }
  finally { setLayoutVariant(null); }
}
console.log(`fallValidate: ${builds} builds (layouts ${lo}-${hi}, both settings) in ${Math.round((Date.now() - t0) / 1000)} s; ${bad} with errors`);
process.exit(bad || !builds ? 1 : 0);
