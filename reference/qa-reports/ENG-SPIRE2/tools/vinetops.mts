// ENG-SPIRE2 job 3: vineTopFaults (vineTop.ts) over every stage the lock builds (generateAllLevels, not secret: 102), each built as the
// game builds it (lockall.ts's way: Easy through easyStage), on layouts 1..N (default 4, the lock's --layouts 4) x both settings, plus
// 4-9. Changes no stage. Prints one line per stage with a find, and the counts line.
// npx tsx reference/qa-reports/ENG-SPIRE2/tools/vinetops.mts [layouts]
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
import { easyStage } from '../../../../src/game/easyMode.ts';
import { withGoals } from '../../../../src/game/goals.ts';
import { vineTopFaults } from '../../../../src/game/vineTop.ts';
const N = Number(process.argv[2] ?? 4);
const levels = generateAllLevels().filter((c) => !c.secret);
const ids = new Set(levels.map((c) => c.id));
const all = ids.has('4-9') ? levels : [...levels, generateAllLevels().find((c) => c.id === '4-9')!];
let builds = 0, vines = 0;
const finds: Record<string, Set<string>> = {};
for (const c of all) {
  for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= N; v++) {
    setLayoutVariant(v);
    let st: any;
    try { st = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal')); }
    catch (e) { console.log(`${c.id} ${setting} ${v}: build error ${(e as Error).message.slice(0, 100)}`); setLayoutVariant(null); continue; }
    setLayoutVariant(null);
    builds++;
    vines += (st.vines ?? []).filter((q: any) => q.vineType === 'tree_climb').length;
    for (const f of vineTopFaults(st.vines ?? [], st.platforms ?? [])) (finds[c.id] ??= new Set()).add(`${setting} L${v}: ${f}`);
  }
}
for (const [id, fs] of Object.entries(finds)) { console.log(`FIND ${id}: ${fs.size}`); for (const f of fs) console.log(`  ${f}`); }
console.log(`vinetops: ${all.length} stages (4-9 ${ids.has('4-9') ? 'among them' : 'added'}), ${builds} builds, ${vines} climbing vines read, stages with a find: ${Object.keys(finds).length} (${Object.keys(finds).join(', ') || 'none'})`);
