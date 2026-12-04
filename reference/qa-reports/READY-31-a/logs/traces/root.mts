// trace rootBots' crossing for one roll: where he takes the root, where he leaves it, how the run ends
const [T, setting, fromS] = process.argv.slice(2); const from = +fromS;
await import(`${T}/src/game/headlessDom.ts`);
const { keptFoes } = await import(`${T}/src/game/gen2/pipeline.ts`);
const { withTestStage } = await import(`${T}/src/game/gen2/listed.ts`);
const { packPlan, plantSeedList } = await import(`${T}/src/game/gen2/seedList.ts`);
const { withFixtureConfig } = await import(`${T}/src/game/realPlay.ts`);
const { ROOT_TOY, rootBuilt, rootCfg, rootKit } = await import(`${T}/src/game/gen2/rootHarness.ts`);
const { firstTimer, FT_ADULT } = await import(`${T}/tools/inspect/firsttimer.ts`);
const who = { ...FT_ADULT, setting };
const { st, seed } = rootBuilt(setting, rootKit, from);
const dict: string[] = [];
const packed = packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...keptFoes(st)] }, dict);
const roots = st.ropes.filter((q: any) => q.look === 'root');
console.log('seed', seed, 'roots', roots.map((q: any) => `${Math.round(q.x0)}..${Math.round(q.x1)} g0 ${Math.round(q.g0)}`).join(' | '), 'exit', st.exitTotemX, st.exitTotemY);
withTestStage({ [ROOT_TOY]: { kit: () => rootKit, world: (s: any) => s, seeds: [] } }, () => {
  const undo = plantSeedList(ROOT_TOY, { dict, seeds: [seed], plans: [packed] });
  try {
    const root = roots[0];
    withFixtureConfig(rootCfg, () => {
      const fr: any[] = [];
      const r = firstTimer(ROOT_TOY, seed, who, { cap: 120, onFrame(sim: any) { const e = sim.e; const rope = sim.p.hanging ? e.ropes.find((q: any) => q.id === e.ropeId) : undefined; fr.push({ t: sim.t, x: Math.round(sim.p.x), y: Math.round(sim.p.y), on: rope?.look === 'root', hang: !!sim.p.hanging, g: !!sim.p.grounded }); } });
      const on = fr.filter((f) => f.on);
      console.log('run end', r.end, 'time', r.time, 'harms', r.harms?.length);
      console.log('on root frames', on.length, 'first', JSON.stringify(on[0]), 'last', JSON.stringify(on.at(-1)), 'root.x1 - last x', root.x1 - (on.at(-1)?.x ?? 0));
      const li = fr.indexOf(on.at(-1));
      console.log('after leaving:', fr.slice(li + 1, li + 40).filter((_, i) => i % 5 === 0).map((f) => `${f.t.toFixed(1)}s ${f.x},${f.y}${f.hang ? ' hang' : ''}${f.g ? ' g' : ''}`).join(' | '));
      console.log('end frame', JSON.stringify(fr.at(-1)));
    });
  } finally { undo(); }
});
