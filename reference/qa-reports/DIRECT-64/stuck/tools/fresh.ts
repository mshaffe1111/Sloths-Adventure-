// a fresh game each time, he stands at x y and goes wild for `secs`: what happens. id setting x y [runs] [secs] [first way: L|R|-]
await import('../../../../../src/game/headlessDom.ts');
const { chairToy } = await import('../../../../../src/game/direct/chairsToy.ts'); const { toyLayoutOf } = await import('../../../../../src/game/threadFixtureStage.ts'); const { RealPlay } = await import('../../../../../src/game/realPlay.ts'); const { setDifficulty } = await import('../../../../../src/game/difficulty.ts');
const [id, s, X, Y, n = '4', secs = '40', first = '-'] = process.argv.slice(2), lay = toyLayoutOf(id);
for (let k = +(process.env.FROM ?? 0); k < +n + +(process.env.FROM ?? 0); k++) {
  setDifficulty(s as never);
  const sim = lay ? chairToy(id, lay as never, s as never) : new RealPlay(id, 1); let r = 7 + k * 7919; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648;
  sim.stand(+X, +Y); { const e = sim.e as any; for (const q of e.pieces) q.respawn?.(e.pieceHost); e.crumbledWhole(); sim.stand(+X, +Y); } const tr: string[] = []; let f = 0, dir = first === 'L' ? -1 : 1, died = 0;
  if (first !== '-') for (; f < 45; f++) { sim.frame(dir < 0 ? { left: true } : { right: true }); if (f % 9 === 0) tr.push(`${Math.round(sim.p.x)},${Math.round(sim.p.y)}`); }
  if (first !== '-') tr.push('|');
  let lastT = f; const N = +secs * 30;
  while (f < N) { if (rnd() < 0.3) dir = -dir; const long = 8 + Math.floor(rnd() * 45), u = rnd(), fl = u < 0.3 ? [] : u < 0.45 ? [0] : [0, 6 + Math.floor(rnd() * 12)], w = rnd(), hit = rnd() < 0.1;
    for (let i = 0; i < long; i++, f++) { sim.frame({ left: dir < 0, right: dir > 0, up: w < 0.18, down: w > 0.18 && w < 0.26, jump: fl.length > 0, press: fl.includes(i), punch: hit && i === 3 }); if (sim.died) { died++; sim.died = false; } }
    if (f - lastT > N / 12) { tr.push(`${Math.round(sim.p.x)},${Math.round(sim.p.y)}`); lastT = f; } }
  console.log(`${id} ${s} #${k}: ${tr.join(' ')} died ${died}`);
}
process.exit(0);
