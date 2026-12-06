// World 3's root row (gen2/rootHarness.ts: laid by gen2 on World 3's real kit, the row rootBots.test.ts plays) through the route model:
//   npx tsx rootrow.mts <tree>
const T = process.argv[2];
await import(`${T}/src/game/headlessDom.ts`);
const { rootBuilt, rootKit } = await import(`${T}/src/game/gen2/rootHarness.ts`);
const { findRoute, RUN } = await import(`${T}/tools/inspect/route.ts`);
const { findBeats, sampleRoute } = await import(`${T}/tools/inspect/beats.ts`);
for (const setting of ['normal', 'easy']) {
  const { st, seed } = rootBuilt(setting, rootKit, 1);
  const r = findRoute(st);
  const br = findBeats(st, r, sampleRoute(r));
  const roots = (st.ropes ?? []).filter((q: any) => q.look === 'root');
  const creeps = r.segs.filter((s: any) => s.kind === 'creep');
  const under = roots.map((q: any) => r.segs.filter((s: any) => s.kind === 'walk' && Math.abs(s.y0 - q.g0) < 6 && Math.min(s.x0, s.x1) < q.x1 && Math.max(s.x0, s.x1) > q.x0).reduce((a: number, s: any) => a + Math.min(Math.max(s.x0, s.x1), q.x1) - Math.max(Math.min(s.x0, s.x1), q.x0), 0));
  console.log(`root row ${setting} seed ${seed}: quick ${br.total.toFixed(1)} s (moves ${r.segs.reduce((a: number, s: any) => a + s.dt, 0).toFixed(1)} s), traced ${r.traced}; roots ${roots.map((q: any) => `${q.x0}..${q.x1} at ${q.speed} px/s`).join(', ')}; ocelots ${st.enemies.filter((e: any) => e.type === 'ocelot').length}; crept ${creeps.map((s: any) => `${Math.round(s.x0)}->${Math.round(s.x1)} in ${s.dt.toFixed(1)} s`).join(', ') || 'none'}; px still WALKED under each root ${under.map((u: number) => Math.round(u)).join(', ')}; dark stops ${br.beats.filter((b: any) => /dark rim/.test(b.what)).length}`);
}
