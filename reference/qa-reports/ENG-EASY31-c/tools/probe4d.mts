// SCRATCH (kitprobe = ce9cb7d33 + two probe lines: pipeline.ts sets __layDiff = budget.difficulty before towerCatches; tower.ts toWall
// records each run-on it lays with that setting). For each 3-1 seed's NORMAL build (its search lays Easy too, to gate each plan): how
// many 4d run-ons were laid in NORMAL's own lays and in EASY's gate lays. 'NORMAL LAY RUNS 4d' = any firing with d 'normal'.
const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { buildGen2Stage } = await import(root + '/src/game/gen2/pipeline.ts');
const { listedStage } = await import(root + '/src/game/gen2/listed.ts');
const A = Number(process.argv[2] || 1), B = Number(process.argv[3] || 200);
const row = listedStage('3-1')!; const cfg = generateAllLevels().find((l: any) => l.id === '3-1')!;
let normalSeeds = 0, normalFires = 0;
for (let seed = A; seed <= B; seed++) {
  (globalThis as any).__wallOn = [];
  let ok = true;
  try { buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal' }); } catch { ok = false; }
  const laid = (globalThis as any).__wallOn as Array<{ x: number; y: number; w: number; d: string }>;
  const nN = laid.filter((c) => c.d === 'normal').length, nE = laid.filter((c) => c.d === 'easy').length;
  if (nN) { normalSeeds++; normalFires += nN; }
  console.log(`seed ${seed}${ok ? '' : ' (Normal throws)'} ${nN ? 'NORMAL LAY RUNS 4d' : 'normal lay: no 4d'}: normal ${nN} (${laid.filter((c) => c.d === 'normal').map((c) => `${c.x}+${c.w}@${c.y}`).join(' ')}), easy gate ${nE}`);
}
console.log(`COUNTS 3-1 seeds ${A}-${B}: Normal's own lay ran rule 4d on ${normalSeeds} seeds (${normalFires} run-ons)`);
