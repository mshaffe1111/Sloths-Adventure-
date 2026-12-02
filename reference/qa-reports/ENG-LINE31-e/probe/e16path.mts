// probe: rootBots.test.ts's play() on one roll (args: ROOT_DIR SETTING FROM [rushed] [nolit]); prints the root, the ocelot(s), the seed,
// and every frame the row's watcher is alerted while he is under the root's span (who, its x, his x, lit, onRoot)
const R = process.argv[2];
const setting = process.argv[3] as 'normal' | 'easy';
const from = +process.argv[4];
const rushed = process.argv.includes('rushed'), noLit = process.argv.includes('nolit');
await import(R + 'src/game/headlessDom.ts');
const { keptFoes } = await import(R + 'src/game/gen2/pipeline.ts');
const { withTestStage } = await import(R + 'src/game/gen2/listed.ts');
const { packPlan, plantSeedList } = await import(R + 'src/game/gen2/seedList.ts');
const { withFixtureConfig } = await import(R + 'src/game/realPlay.ts');
const { ROOT_TOY, rootBuilt, rootCfg, rootKit } = await import(R + 'src/game/gen2/rootHarness.ts');
const { firstTimer, FT_ADULT } = await import(R + 'tools/inspect/firsttimer.ts');
const who: any = { ...FT_ADULT, setting, ...(rushed ? { noRootWait: true } : {}) };
const { st, seed } = rootBuilt(setting, rootKit, from);
const root = st.ropes!.find((q: any) => q.look === 'root')!;
console.log('seed', seed, 'root', JSON.stringify({ x0: root.x0, x1: root.x1, g0: root.g0, y: (root as any).y, speed: (root as any).speed }));
for (const e of st.enemies) console.log('enemy', e.type, JSON.stringify(e).slice(0, 300));
const floor = st.platforms.filter((p: any) => p.x < root.x1 && p.x + p.width > root.x0 && Math.abs(p.y - root.g0) < 60);
for (const p of floor) console.log('floor', p.id, p.type, p.x, p.x + p.width, p.y);
const dict: string[] = [];
const packed = packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...keptFoes(st)] }, dict);
const ALERT = new Set(['tell', 'act', 'hunt']);
withTestStage({ [ROOT_TOY]: { kit: () => rootKit, world: (s: any) => s, seeds: [] } }, () => {
  const undo = plantSeedList(ROOT_TOY, { dict, seeds: [seed], plans: [packed] });
  try {
    withFixtureConfig(rootCfg, () => {
      let planted = false, n = 0, last = '';
      const r = firstTimer(ROOT_TOY, seed, who, { cap: 120, onFrame(sim: any) {
        const e = sim.e;
        if (noLit && !planted && e.cast) { planted = true; const step = e.cast.step.bind(e.cast); e.cast.step = (h: any, ...a: any[]) => step({ ...h, lit: false }, ...a); }
        const rope = sim.p.hanging ? e.ropes.find((q: any) => q.id === e.ropeId) : undefined;
        const all = (e.cast?.members ?? []);
        const members = all.filter((m: any) => Math.abs(m.s.y - root.g0) < 40 && m.s.minX < root.x1 && m.s.maxX > root.x0);
        const under = sim.p.x >= root.x0 - 400 && sim.p.x <= root.x1 + 60;
        const al = members.filter((m: any) => ALERT.has(m.s.phase));
        if (under && al.length) {
          n++;
          const line = `t ${sim.t.toFixed(2)} x ${Math.round(sim.p.x)} y ${Math.round(sim.p.y)} onRoot ${rope?.look === 'root'} hang ${!!sim.p.hanging} lit ${!!e.castHero?.lit} | ` +
            al.map((m: any) => `${m.def.kind}#${m.def.id ?? ''} ${m.s.phase} @${Math.round(m.s.x)},${Math.round(m.s.y)} f${m.s.facing} patrol ${Math.round(m.s.minX)}-${Math.round(m.s.maxX)}`).join(' ; ');
          if (n <= 6 || n % 20 === 0) console.log(line);
        }
        if (sim.p.x > 12200 && sim.p.x < 13460 && Math.round(sim.t * 30) % 3 === 0) console.log(`P t ${sim.t.toFixed(2)} x ${Math.round(sim.p.x)} y ${Math.round(sim.p.y)} vx ${Math.round(sim.p.vx)} vy ${Math.round(sim.p.vy)} g ${!!sim.p.grounded} h ${!!sim.p.hanging} | ${all.map((m: any) => `${m.s.phase}@${Math.round(m.s.x)}f${m.s.facing}`).join(" ")}`);
        const tag = all.map((m: any) => `${m.def.kind} ${m.s.phase}`).join(',');
        if (tag !== last && under) { console.log(`  [t ${sim.t.toFixed(2)} x ${Math.round(sim.p.x)} y ${Math.round(sim.p.y)} cast: ${all.map((m: any) => `${m.def.kind} ${m.s.phase} @${Math.round(m.s.x)},${Math.round(m.s.y)} patrol ${Math.round(m.s.minX)}-${Math.round(m.s.maxX)}`).join(' ; ')}]`); last = tag; }
      } });
      console.log('seen frames', n, 'harms', JSON.stringify(r.harms).slice(0, 300), 'end', JSON.stringify((r as any).end ?? (r as any).outcome ?? '').slice(0, 200));
    });
  } finally { undo(); }
});
