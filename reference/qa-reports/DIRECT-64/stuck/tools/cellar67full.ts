await import('../../../../../src/game/headlessDom.ts');
const { RealPlay } = await import('../../../../../src/game/realPlay.ts'); const { setDifficulty } = await import('../../../../../src/game/difficulty.ts');
for (const s of ['normal', 'easy'] as const) for (const [X, Y] of [[2690, 1980], [2999, 2282], [2929, 2112], [2459, 2282], [2300, 1980]]) { setDifficulty(s); const sim = new RealPlay('6-7', 1), w = (sim.stage as any).wheels as any[]; sim.safe = false;
  for (const id of ['first', 'high']) { const q = w.find((z) => z.id === id); sim.stand(q.x + 90, q.floor); for (let i = 0; i < 60; i++) sim.frame({ left: true }); for (let i = 0; i < 900; i++) sim.frame({}); }
  sim.stand(X, Y); const L: string[] = []; let out = -1; const top = [[2465, 1742], [2465, 1930], [2200, 1930], [2200, 1655], [2330, 1640]], goal = X < 2392 ? top.slice(2) : Y === 1980 ? [[X, 1742], ...top] : [[X < 2600 ? 2480 : X, 2100], [3080, 2075], [3080, 1742], ...top]; let g = 0;
  // (he looks where he is: up over the stumps, left along under the bank to the opening, up)
  for (let f = 0; f < 1500 && out < 0; f++) { const p = sim.p; if (g < goal.length - 1 && Math.abs(p.x - goal[g][0]) < 25 && Math.abs(p.y - goal[g][1]) < 30) g++; const [gx, gy] = goal[g]; const v = Math.abs(p.y - gy) > 20 && g > 0; sim.frame({ left: !v && p.x > gx + 8, right: !v && p.x < gx - 8, up: p.y > gy + 8, down: p.y < gy - 8, ...(g >= goal.length - 2 && f % 40 === 0 ? { press: true, jump: true } : {}) }); if (f % 90 === 0) L.push(`${Math.round(p.x)},${Math.round(p.y)}${p.swim ? 's' : ''}`); if (sim.p.grounded && !sim.p.swim && sim.p.y <= 1640) out = f; }
  console.log(s, X, Y, out >= 0 ? `OUT after ${(out / 30).toFixed(0)} s` : 'in', `${Math.round(sim.p.x)},${Math.round(sim.p.y)}`, L.join(' ')); }
process.exit(0);
