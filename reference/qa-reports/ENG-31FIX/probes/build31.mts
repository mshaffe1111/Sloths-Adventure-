// ENG-31FIX probe: 3-1 as the game builds it (the list's layouts), each setting: does it build, and the refusal's whole text
//   npx tsx reference/qa-reports/ENG-31FIX/probes/build31.mts <from> <to> [normal|easy|both]
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
const [from, to, which] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 4), process.argv[4] ?? 'both'];
const cfg = { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true };
let ok = 0, bad = 0;
for (const d of (which === 'both' ? ['normal', 'easy'] : [which]) as Array<'normal' | 'easy'>) for (let v = from; v <= to; v++) {
  setLayoutVariant(v);
  const t0 = Date.now();
  try {
    const st: any = generateStage(cfg, d);
    ok++;
    console.log(`3-1 ${d} ${v}: built seed ${st.gen2?.seed} platforms ${st.platforms.length} errors ${st.gen2?.errors?.length ?? 0} (${Date.now() - t0} ms)`);
  } catch (e) { bad++; console.log(`3-1 ${d} ${v}: THROWS ${String((e as Error).message).slice(0, 900)}`); }
  setLayoutVariant(null);
}
console.log(`BUILD31 counts: ${ok + bad} builds, built ${ok}, threw ${bad}`);
