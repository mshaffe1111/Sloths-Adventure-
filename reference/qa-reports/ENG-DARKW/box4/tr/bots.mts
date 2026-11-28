const W = process.env.W!;
const R = `/home/user/wt/${W}`;
await import(`${R}/src/game/headlessDom.ts`);
const { onDarkToy } = await import(`${R}/src/game/gen2/darkHarness.ts`);
const { firstTimer } = await import(`${R}/tools/inspect/firsttimer.ts`);
const { CAST_BOTS } = await import(`${R}/tools/inspect/castBots.ts`);
await onDarkToy(() => {
  if (process.env.T === '38') {
    let atLip = 0, first = -1; const ys: string[] = [];
    let last = '';
    const r = firstTimer('3-1', 15, { ...CAST_BOTS.expert.normal!, noLipEnd: true }, { cap: 125, onFrame(sim: any) {
      const p = sim.p, t = sim.e.gameTime;
      if (p.grounded && Math.abs(p.y - 7063) <= 4 && p.x >= 355 && p.x <= 380) { atLip += 1 / 30; if (first < 0) first = t; }
      const k = `${Math.round(p.y / 300)}`; if (k !== last && p.grounded) { last = k; ys.push(`${t.toFixed(1)}s:${Math.round(p.x)},${Math.round(p.y)}`); }
    } });
    console.log(`${W} 38 atLip ${atLip.toFixed(1)} firstAtLip ${first.toFixed(1)} end ${r.end} t ${r.time} stuck ${JSON.stringify(r.stuck.map((s: any) => `${s.x}:${s.what}`))} path ${ys.slice(0, 40).join(' ')}`);
  } else {
    const r = firstTimer('3-1', 26, { ...CAST_BOTS.middle.normal!, noLandAhead: true }, { cap: 30, onFrame(sim: any) {
      const p = sim.p, t = sim.e.gameTime;
      if (Math.round(t * 30) % 15 === 0) (globalThis as any).P = [...((globalThis as any).P ?? []), `${t.toFixed(1)}:${Math.round(p.x)},${Math.round(p.y)}${p.grounded ? 'g' : ''}${p.climbing ? 'c' : ''}`];
    } });
    console.log(`${W} 41 end ${r.end} rescues ${r.rescues} stuck ${JSON.stringify(r.stuck.map((s: any) => `${s.x}:${s.what}`))} path ${((globalThis as any).P ?? []).join(' ')}`);
  }
});
