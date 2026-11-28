// read only (ENG-SLIDE box 2, R-165.580): an unlit row's jump: where pressed, its second press, where he lands, what lights it; darkGaps
const [root, bot, setting, seedS, rimXS, t0S, t1S] = process.argv.slice(2);
const seed = +seedS, rimX = +rimXS, t0 = +t0S, t1 = +t1S;
await import(root + '/src/game/headlessDom.ts');
const { readyDraft } = await import(root + '/tools/engine/draft.ts');
readyDraft('3-1');
const { firstTimer } = await import(root + '/tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import(root + '/tools/inspect/castBots.ts');
const { darkGaps, darkRims } = await import(root + '/src/game/gen2/dark.ts');
const who = (CAST_BOTS as any)[bot][setting]!;
console.log('who', bot, who.setting, 'dblShare', who.dblShare, 'dbl2Q', JSON.stringify(who.dbl2Q));
let prev: any = null, landed = false, gapsDone = false;
const r = firstTimer('3-1', seed, who, { cap: 1200, dotSetting: true, onFrame(sim: any, bb: any) {
  const t = bb.e.gameTime;
  if (!gapsDone) { gapsDone = true; const g = darkGaps(sim.stage, who.setting); console.log('darkGaps', g.length, JSON.stringify(g.slice(0, 3))); }
  if (t < t0 || t > t1 || landed) { prev = { gr: sim.p.grounded, vy: sim.p.vy, x: sim.p.x, y: sim.p.y }; return; }
  const p = sim.p, inp = bb.e.input?.state ?? {};
  if (prev && prev.gr && !p.grounded && p.vy < 0) console.log(`JUMP t ${t.toFixed(3)} from x ${prev.x.toFixed(1)} y ${prev.y.toFixed(1)}: ${Math.abs(prev.x - rimX).toFixed(1)} px from the rim; edge ${JSON.stringify(bb.edge ?? null)?.slice(0, 300)}`);
  if (prev && !prev.gr && !p.grounded && p.vy < prev.vy - 200) console.log(`SECOND PRESS t ${t.toFixed(3)} x ${p.x.toFixed(1)} y ${p.y.toFixed(1)} (vy ${prev.vy.toFixed(1)} -> ${p.vy.toFixed(1)}), ${Math.abs(p.x - rimX).toFixed(1)} px from the rim`);
  if (prev && !prev.gr && p.grounded && t > t0 + 0.2) {
    landed = true;
    const pc = sim.platforms.find((q: any) => q.id === bb.e.standingOnId);
    console.log(`LANDED t ${t.toFixed(3)} x ${p.x.toFixed(1)} y ${p.y.toFixed(1)} on id ${bb.e.standingOnId} ${pc ? `${pc.x}-${pc.x + pc.width} y ${pc.y}` : '?'}`);
    const zl = (sim.stage.zones ?? []).filter((z: any) => z.kind === 'dark').flatMap((z: any) => z.lights ?? []);
    for (const l of zl) {
      const d = Math.hypot(l.x - p.x, l.y - p.y);
      if (d < 320) console.log(`  light id ${l.id} at ${l.x},${l.y} r ${l.r ?? '?'} sleep ${!!l.sleep} dist ${d.toFixed(0)} woke ${l.id !== undefined ? bb.e.glowWake?.get(l.id) ?? 'asleep' : 'always'}`);
    }
    const mine = darkRims(sim.stage).filter((q: any) => q.piece.id === bb.e.standingOnId).map((q: any) => `${q.dir > 0 ? 'right' : 'left'} rim x ${q.x} light ${q.light?.id}`);
    console.log('  the landing piece is a dark-rim piece:', JSON.stringify(mine));
  }
  prev = { gr: p.grounded, vy: p.vy, x: p.x, y: p.y };
} });
console.log('end', r.end, 'time', r.time, 'unlit', JSON.stringify(r.dark?.unlit));
