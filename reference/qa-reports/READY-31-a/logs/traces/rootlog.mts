// where the first-timer spends his time on the root row before the root (x 14463): arrival time per 1000 px, and every stand >= 0.8 s
const [T] = process.argv.slice(2);
await import(`${T}/src/game/headlessDom.ts`);
const { keptFoes } = await import(`${T}/src/game/gen2/pipeline.ts`);
const { withTestStage } = await import(`${T}/src/game/gen2/listed.ts`);
const { packPlan, plantSeedList } = await import(`${T}/src/game/gen2/seedList.ts`);
const { withFixtureConfig } = await import(`${T}/src/game/realPlay.ts`);
const { ROOT_TOY, rootBuilt, rootCfg, rootKit } = await import(`${T}/src/game/gen2/rootHarness.ts`);
const { firstTimer, FT_ADULT } = await import(`${T}/tools/inspect/firsttimer.ts`);
const who = { ...FT_ADULT, setting: 'normal' };
const { st, seed } = rootBuilt('normal', rootKit, 1);
const dict: string[] = [];
const packed = packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...keptFoes(st)] }, dict);
console.log('sections', st.gen2.sections.map((s: any) => `${s.template}@${Math.round(s.x0)}`).join(' '));
withTestStage({ [ROOT_TOY]: { kit: () => rootKit, world: (s: any) => s, seeds: [] } }, () => {
  const undo = plantSeedList(ROOT_TOY, { dict, seeds: [seed], plans: [packed] });
  try {
    withFixtureConfig(rootCfg, () => {
      const fr: any[] = [];
      firstTimer(ROOT_TOY, seed, who, { cap: 110, onFrame(sim: any) { const e = sim.e; fr.push({ t: sim.t, x: sim.p.x, y: sim.p.y, g: !!sim.p.grounded, h: !!sim.p.hanging, tip: e.dotRun?.line?.id ?? e.tipShown ?? undefined, paused: !!e.isPaused }); } });
      const arr: string[] = []; let next = 1000;
      for (const f of fr) { while (f.x >= next) { arr.push(`${next}:${f.t.toFixed(1)}`); next += 1000; } if (next > 15000) break; }
      console.log('arrive', arr.join(' '));
      const stands: string[] = []; let i = 0;
      while (i < fr.length) { let j = i; while (j + 1 < fr.length && Math.abs(fr[j + 1].x - fr[i].x) < 2 && Math.abs(fr[j + 1].y - fr[i].y) < 2) j++; const d = fr[j].t - fr[i].t; if (d >= 0.8 && fr[i].x < 14463) stands.push(`${fr[i].t.toFixed(1)}s x${Math.round(fr[i].x)} y${Math.round(fr[i].y)} ${d.toFixed(1)}s${fr[i].h ? ' hang' : fr[i].g ? ' ground' : ' air'}${fr[i].paused ? ' PAUSED' : ''}`); i = j + 1; }
      console.log('stands (>=0.8 s, before the root):', stands.length, 'total', stands.reduce((a, s) => a + parseFloat(s.split(' ').at(-1 - (s.includes('PAUSED') ? 2 : 1))), 0).toFixed(1));
      for (const s of stands) { const x = +s.split(' x')[1].split(' ')[0]; const z = (st.zones ?? []).filter((q: any) => q.kind === 'dark' && x >= q.x0 - 10 && x <= q.x1 + 10); const ls = z.flatMap((q: any) => (q.lights ?? []).filter((l: any) => Math.abs(l.x - x) < 260).map((l: any) => `${Math.round(l.x)},${Math.round(l.y)}${l.sleep ? ' asleep' : ''}${l.clock ? ' clock' : ''}`)); console.log('  ', s, '| dark', z.length, 'lights near', ls.join(' ; ')); }
    });
  } finally { undo(); }
});
