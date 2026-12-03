// probe (scratch only, never pushed): for 3-1 Normal builds, dump the towerCatches input of the first call in which rule 4d (toWall) lays
const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { buildGen2Stage } = await import(root + '/src/game/gen2/pipeline.ts');
const { listedStage } = await import(root + '/src/game/gen2/listed.ts');
const { dialsSetting } = await import(root + '/src/game/settingDials.ts');
const { writeFileSync } = await import('node:fs');
const id = '3-1', A = Number(process.argv[2] || 1), B = Number(process.argv[3] || 5), out = process.argv[4];
const row = listedStage(id)!; const cfg = generateAllLevels().find((l: any) => l.id === id)!;
let dumped = false; let mism = 0;
for (let seed = A; seed <= B; seed++) {
  const hits: any[] = []; const cands: any[] = [];
  (globalThis as any).__on4d = (h: any) => { const set = (globalThis as any).__diff; const dial = dialsSetting(); if (dial !== set) mism++; hits.push({ ...h, set }); if (set === 'normal') { const a = (globalThis as any).__tcArgs; if (!cands.includes(a)) cands.push(a); } };
  try { buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal' }); } catch (x: any) { console.log(`seed ${seed} THROWS ${String(x.message).slice(0, 120)}`); }
  const { towerCatches } = await import(root + '/src/game/gen2/tower.ts');
  console.log('cands', cands.length);
  for (const a of cands) { if (dumped || !out) break; try { (globalThis as any).__on4d = undefined; towerCatches(a.flow, a.platforms, a.vines, a.floorY, a.width, a.gaps, (q: any) => a.levels[a.platforms.findIndex((z: any) => z.id === q.id)] ?? 0, (q: any) => a.sealed.includes(q.id), a.keepOut, a.turns); writeFileSync(out, JSON.stringify(a)); dumped = true; console.log('dumped a clean call of seed', seed); } catch (x: any) { console.log('cand refused:', String(x.message).slice(0, 160)); } }
  console.log(`seed ${seed} 4d fired: normal ${hits.filter((h) => h.set === 'normal').length}, easy ${hits.filter((h) => h.set === 'easy').length}: ${hits.filter((h) => h.set === 'normal').map((h) => `${h.w0}-${h.w1}@${h.y}`).join(' ')}`);
}
console.log(`dial-vs-budget mismatches ${mism}`); console.log('EXIT 0');
