// read only: the slide-off toy shape (R-165.580): child Easy, draft 3-1 roll 1, at 0.5 s put in the air over the first sleeping rim's piece, running at it
const root = process.argv[2];
await import(root + '/src/game/headlessDom.ts');
const { readyDraft } = await import(root + '/tools/engine/draft.ts');
readyDraft('3-1');
const { firstTimer } = await import(root + '/tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import(root + '/tools/inspect/castBots.ts');
const { darkRims } = await import(root + '/src/game/gen2/dark.ts');
const { PHYS, JUMP_RISE, airStep, groundStep, STAND_SIDE, ASSIST } = await import(root + '/src/game/physics.ts');
const who = CAST_BOTS.child.easy!;
const DT = 1 / 30;
// his ground stopping distance at his run: the steer held his longest late lift-off (releaseMax[1] frames), then the slide
const stopIn = (frames: number) => { const g = { x: 0, y: 0, vx: PHYS.maxRun, vy: 0 }; for (let i = 0; i < frames; i++) groundStep(g, DT, 1); while (g.vx > 0) groundStep(g, DT, 0); return g.x; };
const lagMed = Math.max(who.releaseMax[0], Math.min(who.releaseMax[1], Math.round(Math.exp(who.release[0]))));
const past = (STAND_SIDE + ASSIST.landSide) * 44;
const stopDist = process.argv[3] ? 2 * +process.argv[3] : (stopIn(lagMed) - past);
console.log('stopIn', [1,2,3,4].map(stopIn).map(v=>v.toFixed(1)).join(' '), 'lagMed', lagMed, 'past', past.toFixed(1), 'land at', (stopDist/2).toFixed(1));
// his flight over a jump's rise at his run, the steer held
const a = { x: 0, y: 0, vx: PHYS.maxRun, vy: 0 };
let n = 0; while (a.y < JUMP_RISE) { airStep(a, DT, 1); n++; }
console.log('stopDist', stopDist.toFixed(1), 'flight', a.x.toFixed(1), 'frames', n, 'JUMP_RISE', JUMP_RISE.toFixed(1));
let rim: any, put = false;
const r = firstTimer('3-1', 1, { ...who }, { cap: 6, dotSetting: true, onFrame(sim: any, bb: any) {
  const t = bb.e.gameTime;
  if (!put && t > 0.5) {
    rim = darkRims(sim.stage).find((q: any) => q.light?.id !== undefined);
    rim.light.sleep = true; bb.glowRims = null;
    console.log('rim', rim.x, rim.y, rim.dir, 'piece', rim.piece.x, rim.piece.width, rim.piece.id);
    sim.fly(rim.x - rim.dir * (stopDist / 2 + a.x), rim.y - JUMP_RISE, rim.dir * PHYS.maxRun, 0);
    put = true; return;
  }
  if (!put || t > 1.6) return;
  const p = sim.p, gs = bb.glowStop, inp = bb.e.input?.state ?? {};
  console.log(`t ${t.toFixed(3)} x ${p.x.toFixed(1)} y ${p.y.toFixed(1)} vx ${p.vx.toFixed(1)} gr ${p.grounded} on ${bb.e.standingOnId} in ${inp.left ? 'L' : ''}${inp.right ? 'R' : ''} stop ${gs ? gs.since.toFixed(2) : '-'} relLeft ${bb.releaseLeft} lastSteer ${bb.lastSteer}`);
} });
console.log('end', r.end, 'unlit', JSON.stringify(r.dark?.unlit));
