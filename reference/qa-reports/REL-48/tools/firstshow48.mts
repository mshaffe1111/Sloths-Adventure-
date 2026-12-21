// REL-48: where the second collared lookout (x 4290) first comes on screen, upright 390x844 and sideways 844x390, walking right on floor I
const W = process.argv[2] ?? '/home/user/Sloths-Adventure-';
await import(W + '/src/game/headlessDom.ts');
const { RealPlay } = await import(W + '/src/game/realPlay.ts');
const LK = 4290, HALF = 40;
for (const [shape, vw, vh] of [['upright', 390, 844], ['sideways', 844, 390]] as const) {
  const sim = new RealPlay('4-8', 1) as any;
  const e = sim.e;
  delete e.updateCamera; // (the engine's own camera: RealPlay turns it off as cosmetic, realPlay.ts COSMETIC)
  e.canvas.getBoundingClientRect = () => ({ width: vw, height: vh, left: 0, top: 0 });
  e.resizeCanvas();
  sim.stand(3640, 2000);
  for (let i = 0; i < 60; i++) sim.frame({});
  let first: any = null, whole: any = null;
  for (let i = 0; i < 30 * 8 && sim.p.x < 4200; i++) {
    sim.frame({ right: true });
    const c = e.camera, z = e.zoom ?? 1, x0 = c.x, x1 = c.x + c.viewportWidth / z;
    if (!first && x1 > LK - HALF) first = { px: Math.round(sim.p.x), t: +sim.t.toFixed(2), view: [Math.round(x0), Math.round(x1)] };
    if (!whole && x1 > LK + HALF) whole = { px: Math.round(sim.p.x), t: +sim.t.toFixed(2), view: [Math.round(x0), Math.round(x1)] };
  }
  console.log(shape, 'zoom', e.zoom, 'vw/zoom', Math.round(e.camera.viewportWidth / (e.zoom ?? 1)), 'first edge in', JSON.stringify(first), 'whole in', JSON.stringify(whole), 'end px', Math.round(sim.p.x));
}
