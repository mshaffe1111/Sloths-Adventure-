// ENG-SPIRE3: every stage's level-check output (validateStage: errors, the reached platform ids, the stats), built as the game builds it
// (verdictdump.ts's build: N layouts x both settings), one line per build: base vs head diffed. npx tsx tools/engine/lcdump.ts --layouts 16
import '../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../src/game/stageGenerator.ts';
import { easyStage } from '../../src/game/easyMode.ts';
import { withGoals } from '../../src/game/goals.ts';
import { validateStage } from '../../src/game/levelCheck.ts';
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const N = Number(arg('--layouts') ?? 16);
const only = arg('--stages')?.split(',');
const levels = generateAllLevels().filter((c) => !c.secret && (!only || only.includes(c.id)));
let builds = 0, failing = 0;
const t0 = Date.now();
for (const c of levels) {
  for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= N; v++) {
    setLayoutVariant(v);
    let line: string;
    try {
      const st = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
      const r = validateStage(st);
      if (r.errors.length) failing++;
      const { climbEdges, swingEdges, ...rest } = r.stats;
      line = `errors=${JSON.stringify(r.errors)} reach=${JSON.stringify([...r.reachableIds].sort((a, b) => a - b))} stats=${JSON.stringify(rest)} edges=${JSON.stringify({ climbEdges, swingEdges })}`;
    } catch (e) { line = 'THROW ' + String((e as Error).message).slice(0, 120); }
    setLayoutVariant(null);
    builds++;
    console.log(`${c.id} ${setting} ${v} ${line}`);
  }
  process.stderr.write(`${c.id} `);
}
console.log(`COUNTS builds=${builds} stages=${levels.length} buildsWithErrors=${failing} seconds=${Math.round((Date.now() - t0) / 1000)}`);
