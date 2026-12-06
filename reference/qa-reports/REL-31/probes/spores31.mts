// REL-31 probe: on every listed 3-1 layout, both settings, count the trunks whose top is a floor (vinePair.ts wayDownTrunk: what
// lessons.ts:446 asks the climb-down lesson at). Run from the repo root: npx tsx <this file>
import path from 'node:path';
const R = process.cwd();
await import(path.join(R, 'src/game/headlessDom.ts'));
const { generateAllLevels } = await import(path.join(R, 'src/game/worldsData.ts'));
const { generateStage, setLayoutVariant } = await import(path.join(R, 'src/game/stageGenerator.ts'));
const { easyStage } = await import(path.join(R, 'src/game/easyMode.ts'));
const { withGoals } = await import(path.join(R, 'src/game/goals.ts'));
const { wayDownTrunk } = await import(path.join(R, 'src/game/vinePair.ts'));
const SL = await import(path.join(R, 'src/game/gen2/seedList.ts'));
const c = generateAllLevels().find((x: any) => x.id === '3-1');
const ok = await SL.loadSeedList('3-1');
const seeds = SL.provenSeeds('3-1');
console.log(`list loaded: ${ok}, ${seeds.length} seeds`);
let minN = 1e9, maxN = 0, zero: string[] = [];
const tally: Record<string, number[]> = { normal: [], easy: [] };
for (let v = 0; v < seeds.length; v++) for (const s of ['normal', 'easy'] as const) {
  setLayoutVariant(v);
  const st: any = s === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
  setLayoutVariant(null);
  const zs: any[] = st.zones ?? st.proto?.zones ?? []; const n = zs.filter((z: any) => (z.kind ?? z.type) === 'spore').length; if (v === 0 && s === 'normal') console.log('zone kinds:', [...new Set(zs.map((z: any) => z.kind ?? z.type))].join(','), 'keys:', Object.keys(st).join(','));
  tally[s].push(n); minN = Math.min(minN, n); maxN = Math.max(maxN, n);
  if (!n) zero.push(`${s} v${v} seed ${seeds[v]}`);
}
for (const s of ['normal', 'easy']) console.log(`${s}: ${tally[s].length} layouts, spore zones min ${Math.min(...tally[s])} max ${Math.max(...tally[s])}, layouts with none: ${tally[s].filter((n) => !n).length}`);
console.log(`layouts with NO spore zone: ${zero.length ? zero.join('; ') : 'none'}`);
