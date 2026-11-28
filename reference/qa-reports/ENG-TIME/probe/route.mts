const root = process.env.ROOT!;
await import(root + '/src/game/headlessDom.ts');
await import(root + '/tools/engine/draft.ts');
const { buildStage } = await import(root + '/tools/engine/libstage.ts');
const { darkRims, litAfter } = await import(root + '/src/game/gen2/dark.ts');
for (const d of ['normal', 'easy'] as const) for (const s of [1, 2, 3, 4]) {
  const st: any = buildStage('3-1', s, d);
  const R = st.gen2.tower.route; const rims = darkRims(st).filter((r: any) => r.light);
  let at = R.spawn; const steps: any[] = [];
  for (const g of R.legs) { steps.push([at, g.entry]); steps.push([g.entry, g.exit]); at = g.exit; }
  steps.push([at, R.exit]);
  let drops = 0, matched = 0; const lights = new Set(); let secs = 0;
  for (const [a, b] of steps) {
    if (b.y - a.y <= 8) continue; drops++;
    const lo = Math.min(a.x, b.x) - 60, hi = Math.max(a.x, b.x) + 60;
    const c = rims.filter((r: any) => r.y >= a.y - 8 && r.y <= b.y + 8 && r.x >= lo && r.x <= hi && r.land.y > r.y + 8 && r.land.y <= b.y + 8);
    if (c.length) matched++;
    for (const r of c) if (r.light.sleep && !r.light.clock && !lights.has(r.light)) { lights.add(r.light); secs += litAfter(r.light, r.x, r.y, r.dir); }
  }
  console.log(`3-1 ${d} seed ${s}: ${drops} route drops, ${matched} with a dark rim in their box, ${lights.size} sleeping lights, wake ${secs.toFixed(1)} s`);
}
