await import('../../../../../src/game/headlessDom.ts');
const { RealPlay } = await import('../../../../../src/game/realPlay.ts'); const { setDifficulty } = await import('../../../../../src/game/difficulty.ts');
for (const s of ['normal', 'easy'] as const) for (const X of [1110, 1330, 1550]) for (const d of [-1, 1]) { setDifficulty(s); const sim = new RealPlay('6-8', 1); sim.safe = false; sim.stand(X, 2054); const L: string[] = []; let out = '';
  for (let f = 0; f < 600 && !out; f++) { sim.p.hp = sim.p.maxHp; const beyond = d < 0 ? sim.p.x < 985 : sim.p.x > 1712; sim.frame(f < 32 ? { down: true } : beyond ? { up: true, jump: true, press: f % 20 === 0 } : { left: d < 0, right: d > 0 }); if (f % 40 === 0) L.push(`${Math.round(sim.p.x)},${Math.round(sim.p.y)}${sim.p.hanging ? 'h' : ''}`); if (sim.died) out = 'put back at a flag'; if (sim.p.grounded && f > 40 && (sim.p.x < 1005 || sim.p.x > 1695)) out = `stands at ${Math.round(sim.p.x)},${Math.round(sim.p.y)} after ${(f / 30).toFixed(1)} s`; }
  console.log(s, X, d < 0 ? 'left' : 'right', out || 'NOT', L.join(' ')); }
process.exit(0);
