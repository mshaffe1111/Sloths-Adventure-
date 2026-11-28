const W = process.env.W!;
const R = `/home/user/wt/${W}`;
await import(`${R}/src/game/headlessDom.ts`);
const { onDarkToy } = await import(`${R}/src/game/gen2/darkHarness.ts`);
const { firstTimer } = await import(`${R}/tools/inspect/firsttimer.ts`);
const { CAST_BOTS } = await import(`${R}/tools/inspect/castBots.ts`);
await onDarkToy(() => {
  for (const plant of [false, true]) {
    if (process.env.T === '41') {
      let climbs = 0, onFloor = false, wasClimb = false;
      const r = firstTimer('3-1', 26, { ...CAST_BOTS.middle.normal!, noLandAhead: plant }, { cap: 30, onFrame(sim: any) {
        const p = sim.p;
        if (p.grounded && Math.abs(p.y - 1599) <= 4) onFloor = true;
        const c = !!p.climbing && Math.abs(p.x - 244) <= 12 && p.y > 1188 && p.y < 1599;
        if (c && !wasClimb && onFloor) climbs++;
        wasClimb = c;
      } });
      console.log(`${W} 41 plant ${plant}: trunk climbs from the floor ${climbs}; rescues ${r.rescues}; stuck ${JSON.stringify(r.stuck.map((s: any) => s.what))}`);
    } else {
      let atLip = 0, put = false;
      const r = firstTimer('3-1', 15, { ...CAST_BOTS.expert.normal!, noLipEnd: plant }, { cap: 40, onFrame(sim: any) {
        const p = sim.p;
        if (!put && sim.e.gameTime > 0.5) { put = true; sim.stand(Number(process.env.X ?? 602), 7063); p.facing = -1; p.vx = 0; }
        if (put && p.grounded && Math.abs(p.y - 7063) <= 4 && p.x >= 355 && p.x <= 380) atLip += 1 / 30;
      } });
      console.log(`${W} 38 plant ${plant}: atLip ${atLip.toFixed(1)} end ${r.end} t ${r.time} stuck ${JSON.stringify(r.stuck.map((s: any) => `${s.x}:${s.what}`))}`);
    }
  }
});
