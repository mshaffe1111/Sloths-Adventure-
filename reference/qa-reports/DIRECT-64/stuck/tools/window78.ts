await import('../../../../../src/game/headlessDom.ts');
const { RealPlay } = await import('../../../../../src/game/realPlay.ts'); const { setDifficulty } = await import('../../../../../src/game/difficulty.ts'); const { CROSSINGS, FLIGHTS, footOf, TOWER78, towerRow } = await import('../../../../../src/game/direct/level78.ts');
for (const s of ['normal', 'easy'] as const) for (const i of CROSSINGS) {
  setDifficulty(s); const sim = new RealPlay('7-8', 1), e = sim.e as any, w = e.pieces.find((q: any) => q.kind === 'ways'), r = towerRow(s), prev = FLIGHTS[i - 1], fl = r.changes.find((c) => c.from === `window ${i}`)!, side = fl.side;
  // he stands on the floor of the window, his friend still where he pushed the last stone from: the face that calls him up not trodden on
  const y = fl.floor; sim.stand(side > 0 ? 700 : 820, y); w.respawn(e.pieceHost); const run = w.runs[0], from = r.stands.find((q) => q.id === `s${i - 1}`)!;
  Object.assign(run, { at: from.id, doing: 'waits', x: from.x, y: from.floor }); run.stones.forEach((q: any, k: number) => { if (k < i) q.good = true; }); run.shut = run.shut.map((_: any, k: number) => (r.changes[k] === fl || k > r.changes.indexOf(fl) ? 0 : 1));
  r.lifts.forEach((l, k) => { if (l.through.includes(from.id)) run.liftY[k] = from.floor; });
  r.treads.forEach((t: any, k: number) => { if (t.floor < y + 30) run.treads[k].done = false; });
  const face = r.treads.filter((t: any) => Math.abs((t.y ?? t.floor) - y) < 40).map((t: any) => JSON.stringify(t).slice(0, 160)); const log: string[] = [];
  let last = '', yes = 0;
  // (on to the face, and straight on through the window, by a run; then on to the side floor, away from the lift; then wild for 3 minutes)
  let sealed = -1, r2 = 5; const rnd = () => (r2 = (r2 * 1103515245 + 12345) % 2147483648) / 2147483648; const mid = 880;
  sim.p.x = side > 0 ? 640 : 830; void mid;
  const pause = Number(process.argv[2] ?? 0); for (let f = 0; f < 70 + pause; f++) { sim.frame(f < pause ? {} : { right: side > 0, left: side < 0 }); const q = `${run.at}/${run.doing}`; if (q !== last || f % 15 === 0) { log.push(`${(f / 30).toFixed(1)}s ${Math.round(sim.p.x)},${Math.round(sim.p.y)} friend ${q} lift ${run.liftY.map(Math.round)}`); last = q; } }
  // (he waits so long, looks round, and walks back the way he came, no jump)
  const w8 = Number(process.argv[3] ?? 60); for (let f = 0; f < w8 + 40; f++) { sim.frame(f < w8 ? {} : { left: side > 0, right: side < 0 }); if (f % 20 === 0) log.push(`  back: ${(f / 30).toFixed(1)}s ${Math.round(sim.p.x)},${Math.round(sim.p.y)} friend ${run.at}/${run.doing}`); } log.push(`  then stood at ${Math.round(sim.p.x)},${Math.round(sim.p.y)}`);
  let low = 0, best = 1e9, dir = 1; for (let f = 0; f < 180 * 30;) { if (rnd() < 0.3) dir = -dir; const long = 8 + Math.floor(rnd() * 45), u = rnd(), fl2 = u < 0.3 ? [] : [0, 6 + Math.floor(rnd() * 12)]; for (let k = 0; k < long; k++, f++) { sim.frame({ left: dir < 0, right: dir > 0, jump: fl2.length > 0, press: fl2.includes(k), punch: k === 5 && u > 0.8 }); if (sim.p.grounded) { best = Math.min(best, sim.p.y); low = Math.max(low, sim.p.y); } } }
  log.push(`after 3 min wild: ${Math.round(sim.p.x)},${Math.round(sim.p.y)}, stood highest at ${best}, lowest ${low}; friend ${run.at}/${run.doing}`); void sealed; void yes;
  console.log(`== ${s} window ${i} y ${y} side ${side} face ${face}\n  ` + log.join('\n  '));
}
process.exit(0);
