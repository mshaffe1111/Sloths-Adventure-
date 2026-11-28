// read only (ENG-SLIDE box 2, R-165.580): one frame trace of a 3-1 draft unlit row, around its crossing
// args: root bot setting seed rimX t0 t1
const [root, bot, setting, seedS, rimXS, t0S, t1S] = process.argv.slice(2);
const seed = +seedS, rimX = +rimXS, t0 = +t0S, t1 = +t1S;
await import(root + '/src/game/headlessDom.ts');
const { readyDraft } = await import(root + '/tools/engine/draft.ts');
readyDraft('3-1');
const { firstTimer } = await import(root + '/tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import(root + '/tools/inspect/castBots.ts');
const who = (CAST_BOTS as any)[bot][setting]!;
let shown = false;
const r = firstTimer('3-1', seed, who, { cap: 1200, dotSetting: true, onFrame(sim: any, bb: any) {
  const t = bb.e.gameTime; if (t < t0 || t > t1) return;
  const p = sim.p, g = bb.glowStop, inp = bb.e.input?.state ?? {};
  if (!shown) {
    shown = true;
    bb.glowRims ??= bb.glowRimsOf();
    const mine = bb.glowRims.filter((q: any) => Math.abs(q.x - rimX) < 2);
    console.log('setting', who.setting, 'glowRims at x', rimX, JSON.stringify(mine.map((q: any) => ({ piece: [q.piece.x, q.piece.x + q.piece.width, q.piece.y, q.piece.id], dir: q.dir, land: q.land, onto: [q.onto.x, q.onto.x + q.onto.width, q.onto.y], light: q.light && { id: q.light.id, x: q.light.x, y: q.light.y, sleep: q.light.sleep, clock: !!q.light.clock }, runOff: q.runOff, drop: q.drop }))));
    console.log('gaveUp', JSON.stringify([...bb.glowGaveUp].map((q: any) => q.x)));
  }
  const rims = (bb.glowRims ?? []).filter((q: any) => Math.abs(q.x - rimX) < 2);
  const wake = rims.map((q: any) => q.light?.id !== undefined ? bb.e.glowWake?.get(q.light.id) : 'n').map((w: any) => w === undefined ? 'asleep' : typeof w === 'number' ? w.toFixed(2) : w).join('/');
  console.log(`t ${t.toFixed(3)} x ${p.x.toFixed(1)} y ${p.y.toFixed(1)} vx ${p.vx.toFixed(1)} vy ${p.vy.toFixed(1)} gr ${p.grounded} on ${bb.e.standingOnId} cl ${!!p.climbing} sw ${!!p.isVineSwinging} face ${p.facing} in ${inp.left ? 'L' : ''}${inp.right ? 'R' : ''}${inp.jump ? 'J' : ''} stop ${g ? g.rim.x + '@' + g.since.toFixed(2) + (g.air ? 'A' : '') + (g.turn ?? '') : '-'} wake ${wake} relLeft ${bb.releaseLeft} lastSteer ${bb.lastSteer}`);
} });
console.log('end', r.end, 'time', r.time, 'unlit', JSON.stringify(r.dark?.unlit));
