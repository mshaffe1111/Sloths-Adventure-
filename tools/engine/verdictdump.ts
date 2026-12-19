// Every stage's level-check verdict (validateStage's errors), built the way the game builds it (lockall.ts's build: N layouts x both
// settings), one line per build, so a check change can be diffed before vs after: identical lines = no stage's verdict moved.
//   npx tsx tools/engine/verdictdump.ts --layouts 16 [--worlds 1,2] > out.txt
import '../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../src/game/stageGenerator.ts';
import { easyStage } from '../../src/game/easyMode.ts';
import { withGoals } from '../../src/game/goals.ts';
import { validateStage } from '../../src/game/levelCheck.ts';
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const N = Number(arg('--layouts') ?? 16);
const worlds = arg('--worlds')?.split(',').map(Number);
const levels = generateAllLevels().filter((c) => !c.secret && (!worlds || worlds.includes(c.worldIndex)));
let builds = 0, lanes = 0, failing = 0;
for (const c of levels) {
  for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= N; v++) {
    setLayoutVariant(v);
    let line: string;
    try {
      const st = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
      const errs = validateStage(st).errors;
      lanes += (st.zones ?? []).filter((z) => z.kind === 'wind').length;
      if (errs.length) failing++;
      line = JSON.stringify(errs);
    } catch (e) { line = 'THROW ' + String((e as Error).message).slice(0, 120); }
    setLayoutVariant(null);
    builds++;
    console.log(`${c.id} ${setting} ${v} ${line}`);
  }
  process.stderr.write(`${c.id} `);
}
console.log(`COUNTS builds=${builds} stages=${levels.length} windLanes=${lanes} buildsWithErrors=${failing}`);
