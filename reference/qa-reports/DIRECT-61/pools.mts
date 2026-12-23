// the two knee-deep pools: put him in one anywhere, a thumb that only holds right and flicks now and then: is he out, and how soon?
import '../../../src/game/headlessDom.ts';
const { RealPlay } = await import('../../../src/game/realPlay.ts');
const { setDifficulty } = await import('../../../src/game/difficulty.ts');
for (const d of ['normal', 'easy'] as const) for (const [a, b] of [[340, 830], [1270, 1840]]) for (const flick of [0, 25, 45]) {
  setDifficulty(d); const secs: number[] = []; let held = 0, swam = 0;
  for (let x = a + 30; x < b - 20; x += 40) { const g: any = new (RealPlay as any)('6-1', 1); g.safe = false; g.stand(x, 1640); let out = -1; for (let i = 0; i < 450 && out < 0; i++) { g.frame({ right: true, press: !!flick && i % flick === 5, jump: !!flick && i % flick >= 5 && i % flick < 17 }); if (g.p.swim) swam++; if (g.p.grounded && g.p.x > b && g.p.y < 1600) out = i; } if (out < 0) held++; else secs.push(out / 30); }
  console.log(d, `pool ${a}-${b}`, flick ? `a flick every ${(flick / 30).toFixed(1)} s` : 'only holding right', 'held', held, 'out in', Math.min(...secs).toFixed(1), 'to', Math.max(...secs).toFixed(1), 's, swam', swam);
}
