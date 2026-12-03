// read only: one frame trace of the child Easy, draft 3-1 roll 74, near the rim at x 514 y 4917 (R-165.580)
const root = process.argv[2], roll = +(process.argv[3] ?? 74), t0 = +(process.argv[4] ?? 77.3), t1 = +(process.argv[5] ?? 78.2);
await import(root + '/src/game/headlessDom.ts');
const { readyDraft } = await import(root + '/tools/engine/draft.ts');
readyDraft('3-1');
const { firstTimer } = await import(root + '/tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import(root + '/tools/inspect/castBots.ts');
const who = CAST_BOTS.child.easy!;
console.log('who.release', JSON.stringify((who as any).release), 'releaseMax', JSON.stringify((who as any).releaseMax), 'speed?', (who as any).speedMult);
const r = firstTimer('3-1', roll, { ...who }, { cap: t1 + 1, dotSetting: true, onFrame(sim: any, bb: any) {
  const t = bb.e.gameTime; if (t < t0 || t > t1) return;
  const p = sim.p, g = bb.glowStop, inp = bb.e.input?.state ?? {};
  console.log(`t ${t.toFixed(3)} x ${p.x.toFixed(1)} vx ${p.vx.toFixed(1)} gr ${p.grounded} on ${bb.e.standingOnId} in ${inp.left ? 'L' : ''}${inp.right ? 'R' : ''} stop ${g ? g.rim.x + '@' + g.since.toFixed(2) : '-'} relLeft ${bb.releaseLeft} armed ${bb.releaseArmed} lastSteer ${bb.lastSteer} w ${p.width}`);
} });
console.log('end', r.end, 'unlit', JSON.stringify(r.dark?.unlit));
