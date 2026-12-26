await import('../../../../src/game/headlessDom.ts');
const { RealPlay } = await import('../../../../src/game/realPlay.ts'); const { setDifficulty } = await import('../../src/game/difficulty.ts');
for (const set of ['easy', 'normal'] as const) { setDifficulty(set); const r0 = new RealPlay('4-9', 1), doors = (r0.stage as any).spire.doors.filter((d: any) => d.to), rings = [[13960, 1590], [19990, 1320], [26020, 1050], [32050, 780]];
  for (const [i, [edge, y]] of rings.entries()) { const wall = doors[i].to - 110; let best = 9999, on = 0, all = 0;
    for (const off of [6, 0, -4, -8, -12, -16]) for (const g of [10, 13, 16, 18, 20, 21, 22, 23, 24, 26, 28, 32]) for (const cut of [1, 8]) { const s = new RealPlay('4-9', 1); s.stand(edge + 90, y); let j = -1; all++;
      for (let n = 0; n < 200; n++) { if (j < 0 && s.p.x < edge + off) j = n; const k = j < 0 ? -1 : n - j; s.frame({ left: true, jump: k >= 0 && (k < g - cut || k >= g), press: k === 0 || k === g }); if (s.p.x < wall + 24 && s.p.x > wall - 300) best = Math.min(best, s.p.y); if (s.p.grounded && s.p.x < wall + 5 && s.p.y < y + 60) { on++; break; } if (s.p.grounded && s.p.y > y + 200) break; } }
    console.log(set, `door ${i + 1}: wall's right face x ${wall}, top y ${doors[i].y - Number(process.argv[2])}; ${all} leaps left off the next ring: on the wall ${on}, highest feet there y ${best === 9999 ? '-' : Math.round(best)}`); } }
process.exit(0);
