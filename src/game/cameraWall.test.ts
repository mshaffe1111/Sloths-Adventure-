/**
 * R-165.669: the camera at a tower wall. In a tower (a climb or a way down) he is held inside the mode's side walls (stageModes.ts
 * bounds: [20, width - 20]), and the camera's x was clamped to the level's own sides, [0, width - view]: stood at a wall he and the
 * wall's way-down trunk sat at the clamped view's edge, half of him off the screen (the lead on the 3-1 preview; KIT-W3a-ak, sideways).
 * Now in a tower the clamp meets the wall line (cameraFollow.ts WALL_SEE): his whole drawn body and the trunk at the wall stay inside
 * the view by a margin, upright and sideways, at both walls. And where no tower wall is near the camera has not moved: 1-1's camera
 * path on a fixed tape is the same, frame by frame, as before the change (its hash, recorded on c8a6ee28d).
 *
 * The real engine and its real camera (realPlay.ts, with updateCamera put back), on a bare tower 1280 wide (TOWER.width) with 1-4's
 * travel (up).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { GameEngine } from './engine.ts';
import { setDifficulty } from './difficulty.ts';
import { withPlaySeed } from './testlink1_1.ts';
import { FIRST_RUN_11 } from './gen2/firstRun11.ts';
import { TOWER } from './gen2/tower.ts';
import type { Platform } from './types.ts';

const W = TOWER.width, FLOOR = 900;
/** his drawn standing pose's half width, world px, read off the stills at the wall (reference/qa-reports/ENG-CAM31-a: the sprite is
 *  about 70 px wide standing; the collider is 44) */
const HALF = 36;
/** the way-down trunk at a wall: its x from the wall's side as the rolls lay it (3-1 seed 0's turns 5 and 11: x 44), and the drawn trunk
 *  top's half width (the trunk art about 70 px across) */
const TRUNK_IN = 44, TRUNK_HALF = 36;
/** the least clear room between his drawn side (or the trunk's) and the view's edge, world px */
const MARGIN = 12;
const PHONES: Array<[number, number]> = [[390, 844], [844, 390]];

function tower(w: number, h: number) {
  const r = new RealPlay('1-4', 1);
  const e = r.e;
  e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
  r.bare([{ id: 1, x: 0, y: FLOOR, width: W, height: 200, type: 'solid' } as Platform]);
  e.enemies = [];
  e.currentStage.config = { ...e.currentStage.config, levelWidth: W, levelHeight: 2000 };
  // (the tower's own walls again, from its own width, by its own mode: as the stage's start makes them)
  e.walls = e.mode.bounds({ levelWidth: W, exit: { x: 0, y: 0 }, spawn: { x: W / 2, y: FLOOR } });
  e.viewCssW = w;
  e.viewCssH = h;
  e.introT = 99;
  e.applyZoom();
  return { r, e };
}

for (const side of [-1, 1] as const) {
  test(`a tower's ${side < 0 ? 'left' : 'right'} wall: his whole body and the wall's trunk stay inside the view, upright and sideways`, () => {
    for (const [w, h] of PHONES) {
      const { r, e } = tower(w, h);
      assert.equal(e.currentStage.config.travel, 'up', 'the toy plays a tower (1-4 climbs)');
      assert.ok(e.currentStage.gen2?.tower, 'the toy stage is laid as a tower (gen2.tower): the camera opens to its walls only there');
      assert.deepEqual(e.walls, { minX: 20, maxX: W - 20 }, 'the tower walls are [20, width - 20]');
      r.stand(side < 0 ? 320 : W - 320, FLOOR);
      for (let i = 0; i < 30; i++) r.frame({});
      const pad = side < 0 ? { left: true } : { right: true };
      for (let i = 0; i < 120; i++) r.frame(pad);
      for (let i = 0; i < 60; i++) r.frame({});
      const vw: number = e.camera.viewportWidth, cx: number = e.camera.x, px: number = r.p.x;
      assert.ok(Math.abs(px - (side < 0 ? 20 : W - 20)) < 1, `${w}x${h}: he walked to the wall (at ${px.toFixed(1)})`);
      const trunk = side < 0 ? TRUNK_IN : W - TRUNK_IN;
      const room = (x0: number, x1: number) => Math.min(x0 - cx, cx + vw - x1);
      const him = room(px - HALF, px + HALF), wood = room(trunk - TRUNK_HALF, trunk + TRUNK_HALF);
      assert.ok(him >= MARGIN, `${w}x${h}: his drawn body is ${him.toFixed(1)} px from the view's edge at the wall (camera x ${cx.toFixed(1)}, view ${vw.toFixed(0)}); at least ${MARGIN}`);
      assert.ok(wood >= MARGIN, `${w}x${h}: the wall's trunk top is ${wood.toFixed(1)} px from the view's edge (camera x ${cx.toFixed(1)}); at least ${MARGIN}`);
    }
  });
}

/** 1-1's first run on a fixed tape (right held, a jump every 45 frames), the camera x every frame, upright and sideways */
function path11(w: number, h: number): number[] {
  const g = globalThis as unknown as { innerWidth: number; innerHeight: number };
  const was = [g.innerWidth, g.innerHeight];
  g.innerWidth = w;
  g.innerHeight = h;
  setDifficulty('normal');
  try {
    const r = withPlaySeed(FIRST_RUN_11.seed, () => new RealPlay('1-1', 1));
    const e = r.e;
    e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
    e.resizeCanvas();
    e.viewCssW = w;
    e.viewCssH = h;
    e.applyZoom();
    const xs: number[] = [];
    for (let i = 0; i < 600; i++) {
      r.frame({ right: true, jump: i % 45 < 8 });
      xs.push(e.camera.x);
    }
    e.stop?.();
    return xs;
  } finally {
    [g.innerWidth, g.innerHeight] = was;
  }
}

/** recorded on c8a6ee28d (before R-165.669), by this same tape: sha256 of the 600 camera x values as float64 */
const PATH_11: Record<string, string> = {
  '390x844': '6a7126ad4f66b9e0c77a7998958c8ebfaec726da3efbdc1478c7643b1e73d656',
  '844x390': '30c28102b95966cf7e8b96c3aa67c264389c5356b49fd142ba045cfb145b3da1',
};

test('no tower wall near: 1-1\'s camera path on a fixed tape is the same, frame by frame, as before (c8a6ee28d)', () => {
  const runs = PHONES.map(([w, h]) => {
    const xs = path11(w, h);
    const hash = createHash('sha256').update(Buffer.from(new Float64Array(xs).buffer)).digest('hex');
    if (process.env.CAMWALL_PRINT) console.log(`PATH ${w}x${h} ${hash} x0 ${xs[0].toFixed(2)} x599 ${xs[599].toFixed(2)} max ${Math.max(...xs).toFixed(2)}`);
    return { k: `${w}x${h}`, xs, hash };
  });
  for (const { k, xs, hash } of runs) {
    assert.equal(xs.length, 600);
    assert.ok(Math.max(...xs) - Math.min(...xs) > 300, `${k}: the tape moves the camera (a path that never moves proves nothing)`);
    assert.equal(hash, PATH_11[k], `${k}: 1-1's camera path moved (x at frame 599: ${xs[599].toFixed(2)})`);
  }
});
