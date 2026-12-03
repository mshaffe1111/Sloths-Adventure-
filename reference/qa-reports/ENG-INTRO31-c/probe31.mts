// ENG-INTRO31-c probe (scratch merge only): 3-1's introduce on layouts 1..N, Normal and Easy, the way the game builds it, and every
// roll the introduce refusal turned away (repairs naming 'introduce'), with the stage's introduceMisses on what shipped (must be none).
import '../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../src/game/stageGenerator.ts';
import { introduceMisses } from '../../../src/game/gen2/pipeline.ts';
const N = Number(process.argv[2] ?? 4), ids = (process.argv[3] ?? '3-1').split(',');
for (const c of generateAllLevels().filter((q) => ids.includes(q.id))) for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= N; v++) {
  setLayoutVariant(v);
  let st: any;
  try { st = generateStage({ ...c, unlocked: true }, setting); } catch (e) { console.log(`${c.id} ${setting} ${v}: THROWS ${(e as Error).message.slice(0, 1200)}`); setLayoutVariant(null); continue; }
  setLayoutVariant(null);
  const g = st.gen2 ?? {};
  const intro = g.tower?.intro, risen = (st.vines ?? []).filter((q: any) => q.risen).length;
  const refused = (g.repairs ?? []).filter((r: any) => /introduce/.test(r.note ?? '')).length;
  console.log(`${c.id} ${setting} ${v}: seed ${g.seed} rerolls ${g.rerolls} risen ${risen} intro ${intro ? `vine ${intro.vine} x ${intro.x} floor ${intro.y}` : 'none'} | introduce refusals in its repairs ${refused} | misses on the shipped build ${introduceMisses(st).length}`);
  for (const r of (g.repairs ?? []).filter((r: any) => /introduce/.test(r.note ?? '')).slice(0, 3)) console.log('   ' + r.note.slice(0, 260));
}
console.log('EXIT-PROBE');
