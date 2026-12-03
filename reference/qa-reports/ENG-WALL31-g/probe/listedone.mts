// ENG-WALL31-g: R-165.690's listedBreaches on ONE listed seed, as seedlist.ts --check calls it (the list's plan and its judge listJudge),
// and the two builds its naming step could make: the SEARCH (listRules.ts:227, what it builds) and the REPLAY of the listed plan (what
// threw). usage: npx tsx listedone.mts <stage> <seed>
const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { loadSeedList, provenList, provenPlan, seedListBreaches } = await import(root + '/src/game/gen2/seedList.ts');
const { buildGen2Stage } = await import(root + '/src/game/gen2/pipeline.ts');
const { listedStage, playFinish } = await import(root + '/src/game/gen2/listed.ts');
const { QUIET_MAX } = await import(root + '/src/game/gen2/seedList.ts');
const { listedBreaches, listJudge } = await import(root + '/tools/engine/listRules.ts');
const [id, sA] = process.argv.slice(2); const seed = Number(sA);
await loadSeedList(id);
const cfg = generateAllLevels().find((l: any) => l.id === id)!;
const row = listedStage(id)!; const kit = row.kit; const L = provenList(id)!; const i = L.seeds.indexOf(seed);
// (seedlist.ts:43-44: played = playFinish(row, st, d); also = listJudge(cfg, played, QUIET_MAX, kit))
const also = listJudge(cfg, (st: any, d: any) => playFinish(row, st, d), QUIET_MAX, kit);
const r = listedBreaches(cfg, kit, [seed], 0, { dict: L.dict, plans: [L.plans[i]] }, also);
console.log(`listedBreaches(${id} [${seed}]): refused ${r.refused.length}; lines ${r.lines.length}:\n  ${r.lines.join('\n  ')}`);
try { seedListBreaches(cfg, kit, [seed], 0, { dict: L.dict, plans: [L.plans[i]] }, also); console.log('seedListBreaches: no throw'); } catch (x: any) { console.log('seedListBreaches THROWS', String(x?.message).slice(0, 160)); }
for (const d of ['normal', 'easy'] as const) {
  try { buildGen2Stage({ config: cfg, kit: kit(), seed, difficulty: d, also }); console.log(`search ${d}: builds`); } catch (x: any) { console.log(`search ${d}: THROWS ${String(x?.message).slice(0, 160)}`); }
  try { buildGen2Stage({ config: cfg, kit: kit(), seed, difficulty: d, replay: provenPlan(id, seed) }); console.log(`replay ${d}: builds`); } catch (x: any) { console.log(`replay ${d}: THROWS ${String(x?.message).slice(0, 160)}`); }
}
