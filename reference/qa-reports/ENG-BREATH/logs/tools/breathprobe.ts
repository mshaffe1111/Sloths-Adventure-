// ENG-BREATH probe: every stage built as the game builds it (lockall.ts's way), both settings, layouts 1..N; per stage the breathing rows
// breathAim.ts aims (pads by 'beat', not 'bites', no bar: breathsAhead's filter), counted as distinct clocks and as pads.
//   npx tsx reference/qa-reports/ENG-BREATH/logs/tools/breathprobe.ts [layouts]
import '../../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../../src/game/stageGenerator.ts';
import { easyStage } from '../../../../../src/game/easyMode.ts';
import { withGoals } from '../../../../../src/game/goals.ts';
const N = Number(process.argv[2] ?? 4);
const rows: Array<[string, number, number]> = [];
for (const c of generateAllLevels().filter((c) => !c.secret)) {
  let clocks = 0, pads = 0;
  for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= N; v++) {
    setLayoutVariant(v);
    let st: any;
    try { st = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal')); } catch { setLayoutVariant(null); continue; }
    setLayoutVariant(null);
    const b = (st.platforms ?? []).filter((q: any) => q.pad?.by === 'beat' && q.pad.on !== 'bites' && !q.pad.bar);
    clocks += new Set(b.map((q: any) => q.pad.clock)).size; pads += b.length;
  }
  if (pads) rows.push([c.id, clocks / (2 * N), pads / (2 * N)]);
}
rows.sort((a, b) => b[1] - a[1] || b[2] - a[2]);
console.log(`stages with breathing rows (mean over ${2 * N} builds: rows = distinct clocks, pads): ${rows.length}`);
for (const [id, c, p] of rows) console.log(`${id}\trows ${c.toFixed(2)}\tpads ${p.toFixed(2)}`);
