// job 12: the camera, frame by frame, as he walks right (right held, a jump every 45 frames), on 1-1, 3-9 and two World 4 toys (4-82 the
// claw toy with its overhang and rock; 4-83 the horn toy, no rock), upright 390x844 and sideways 844x390. Run from a tree's root: base vs
// fix are compared by camTraceDiff. Each line: stage, size, frame, his x y, the camera x y, the zoom.
import path from 'node:path';
const root = process.cwd();
const imp = (p: string) => import(path.join(root, p));
await imp('src/game/headlessDom.ts');
const { GameEngine } = await imp('src/game/engine.ts');
const { RealPlay, withFixtureConfig } = await imp('src/game/realPlay.ts');
const { DIRECT_LEVELS } = await imp('src/game/direct/registry.ts');
const { threadFixtureLevel } = await imp('src/game/threadFixtureStage.ts');
const { CLAW_TOY, clawToyLayout } = await imp('src/game/direct/clawHarness.ts');
const { HORN_TOY, hornToyLayout } = await imp('src/game/direct/hornHarness.ts');
const toys: Record<string, (s: string) => unknown> = { [CLAW_TOY]: clawToyLayout, [HORN_TOY]: hornToyLayout };
const FRAMES = Number(process.env.CT_FRAMES ?? 600);
const STARTS: Record<string, Array<[number, number]>> = { [CLAW_TOY]: [[950, 700]], '4-1': [[1500, 5800], [17600, 1600]] };
const IDS = (process.env.CT_IDS ?? `1-1,3-9,${CLAW_TOY},${HORN_TOY}`).split(',');
for (const id of IDS) {
  for (const start of STARTS[id] ?? [null]) {
  for (const [w, h] of [[390, 844], [844, 390]]) {
    if (toys[id]) DIRECT_LEVELS[id] = { id, layouts: [{ normal: toys[id]('normal'), easy: toys[id]('easy') }] };
    const r = toys[id] ? withFixtureConfig(threadFixtureLevel(id), () => new RealPlay(id, 1)) : new RealPlay(id, 1);
    const e = r.e;
    e.updateCamera = GameEngine.prototype.updateCamera.bind(e);
    e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom();
    try {
      if (start) { r.stand(start[0], start[1]); for (let i = 0; i < 30; i++) r.frame(); }
      for (let i = 0; i < FRAMES; i++) {
        r.frame({ right: true, jump: i % 45 < 8 });
        console.log([start ? `${id}@${start[0]}` : id, `${w}x${h}`, i, e.player.x.toFixed(2), e.player.y.toFixed(2), e.camera.x.toFixed(3), e.camera.y.toFixed(3), e.zoom.toFixed(5)].join(' '));
      }
    } finally { e.stop(); if (toys[id]) delete DIRECT_LEVELS[id]; }
  }
  }
}
