// ENG-INTRO31-b: which stages the engine.ts down rule reaches, BY DATA (never by memory): every listed stage, both settings, layouts
// 1..N, built the way the game builds it (lockall's path). A place is reached where a climb trunk (tree_climb, not a rope) passes a
// piece he stands on, going on below his feet: the piece's top strictly inside (topY + 14, bottomY - 10) and the trunk's x on the
// piece (within the grab reach, 30 px, of its ends). Those are the only places the new rule changes what down does.
//   npx tsx reference/qa-reports/ENG-INTRO31-b/downReach.mts [--layouts 16] [--stages 1-1,3-1]
import '../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../src/game/stageGenerator.ts';
import { easyStage } from '../../../src/game/easyMode.ts';
import { withGoals } from '../../../src/game/goals.ts';
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const N = Number(arg('--layouts') ?? 16);
const only = arg('--stages')?.split(',');
const levels = generateAllLevels().filter((c) => !c.secret && (!only || only.includes(c.id)));
const REACH = 30;
let total = 0;
for (const c of levels) {
  const hits: string[] = [];
  let builds = 0, risen = 0;
  for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= N; v++) {
    setLayoutVariant(v);
    let st: any;
    try { st = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal')); }
    catch { setLayoutVariant(null); continue; }
    setLayoutVariant(null);
    builds++;
    for (const vn of st.vines ?? []) {
      if (vn.vineType !== 'tree_climb' || vn.rope) continue;
      if (vn.risen) risen++;
      for (const p of st.platforms ?? []) {
        if (p.broken || p.y <= vn.topY + 14 || p.y >= vn.bottomY - 10 || vn.x < p.x - REACH || vn.x > p.x + p.width + REACH) continue;
        hits.push(`${setting} ${v}: trunk x ${Math.round(vn.x)} (${Math.round(vn.topY)}-${Math.round(vn.bottomY)}${vn.risen ? ', risen' : ''}${vn.field ? ', field' : ''}${vn.pair ? ', pair' : ''}) passes piece ${p.id} ${p.type}${p.style ? '/' + p.style : ''} x ${Math.round(p.x)}-${Math.round(p.x + p.width)} y ${Math.round(p.y)}`);
      }
    }
  }
  total += hits.length;
  console.log(`${c.id} builds=${builds} risen=${risen} reached=${hits.length}`);
  for (const l of hits.slice(0, 6)) console.log('   ' + l);
  if (hits.length > 6) console.log(`   ... ${hits.length - 6} more`);
}
console.log(`TOTAL reached=${total} over ${levels.length} stages`);
