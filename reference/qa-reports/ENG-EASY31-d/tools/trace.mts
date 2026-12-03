// probe (scratch, never pushed): 3-1 Normal builds of the given seeds; each attempt's Normal check, Easy gate verdict (pipeline.ts ~5393) and
// clock line (~5478) printed in order, then the build's rerolls. Run on two trees and compare per seed: the first line that differs names
// the path through which the roll moved.
const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { buildGen2Stage } = await import(root + '/src/game/gen2/pipeline.ts');
const { listedStage } = await import(root + '/src/game/gen2/listed.ts');
const id = '3-1'; const seeds = process.argv[2].split(',').map(Number);
const row = listedStage(id)!; const cfg = generateAllLevels().find((l: any) => l.id === id)!;
for (const seed of seeds) {
  const tr: string[] = []; (globalThis as any).__trace = tr;
  let tail = '';
  try { const n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal' }); tail = `rerolls ${n.gen2.rerolls}`; } catch (x: any) { tail = `THROWS ${String(x.message).slice(0, 120)}`; }
  for (const l of tr) console.log(`seed ${seed} ${l}`);
  console.log(`seed ${seed} END ${tail}`);
}
console.log('EXIT 0');
