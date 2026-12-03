// ENG-WALL31-g: the kit's finish probe (tools/engine/finishProbe.ts finishVerdict, called by seedlist.ts finishLines with no catch) on ONE
// kept listed seed, both settings, exactly as finishLines calls it: finishVerdict({ ...cfg, unlocked: true }, provenPlan(id, seed), d).
// A throw prints its whole stack (run with NODE_OPTIONS=--stack-trace-limit=100). usage: npx tsx finishone.mts <stage> <seed>...
const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { loadSeedList, provenPlan } = await import(root + '/src/game/gen2/seedList.ts');
const { finishVerdict } = await import(root + '/tools/engine/finishProbe.ts');
const [id, ...seeds] = process.argv.slice(2);
await loadSeedList(id);
const cfg = generateAllLevels().find((l: any) => l.id === id)!;
let threw = 0;
for (const s of seeds.map(Number)) for (const d of ['normal', 'easy'] as const) {
  const r = provenPlan(id, s);
  if (!r) { console.log(`${id} seed ${s} ${d}: no proven plan`); continue; }
  try { const v = finishVerdict({ ...cfg, unlocked: true }, r, d); console.log(`${id} seed ${s} ${d}: refuse ${v.refuse.length}${v.refuse.length ? ': ' + v.refuse.join(' | ') : ''}, climbDown ${v.climbDown}`); }
  catch (x: any) { threw++; console.log(`${id} seed ${s} ${d}: THROWS ${x?.constructor?.name}: ${String(x?.message).slice(0, 300)}\n${String(x?.stack).split('\n').filter((l) => /tools\/engine|realPlay|seedList\.ts|listed\.ts|engine\.ts/.test(l)).join('\n')}`); }
}
console.log(`${id}: seeds ${seeds.join(',')}: threw ${threw}`);
