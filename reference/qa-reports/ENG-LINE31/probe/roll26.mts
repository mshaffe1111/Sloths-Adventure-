// ENG-LINE31-a: one stage built as the GAME builds it (lockall's path: generateStage on a layout variant) with the seed search's
// repairs kept: which seed each roll took, how many rerolls, and every reroll/swap note (why a roll was refused).
// Usage: VARIANTS=1,8 npx tsx <this> <stage>
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
const id = process.argv[2];
const c = generateAllLevels().find((l) => l.id === id)!;
for (const v of (process.env.VARIANTS ?? '8').split(',').map(Number)) for (const d of (process.env.SETTINGS ?? 'easy').split(',') as Array<'normal' | 'easy'>) {
  setLayoutVariant(v);
  const st: any = generateStage({ ...c, unlocked: true }, d);
  setLayoutVariant(null);
  console.log(`game ${id} ${d} v${v}: seed ${st.gen2?.seed} rerolls ${st.gen2?.rerolls} errors ${JSON.stringify(st.gen2?.errors ?? [])}`);
  for (const r of st.gen2?.repairs ?? []) console.log(`   ${r.kind} ${r.section ?? ''} ${String(r.note).slice(0, 300)}`);
}
