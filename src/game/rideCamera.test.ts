/**
 * CARRIED ALONG, THE VIEW LEADS THE WAY HE IS CARRIED (the lead, 12-23; cameraFollow.ts RIDE_CAM). On 5-6's tea trolley, upright, he rode at 87 to
 * 93% of the way across: the view followed the way he faced and held the bank he had left, so the tea ahead was seen only as it fell. The real
 * engine and its real camera (realPlay.ts, updateCamera put back), upright and sideways, on toy 5-52's silk rail and on bare logs. A hop back
 * against the current is no ride: there the view he crosses with stays, his next log in it.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { GameEngine } from './engine.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { TROLLEY, type TrolleyState } from './w5Kit.ts';
import { TUG_ROW as T, TUG_TOY, tugToyLayout } from './direct/rudeHarness.ts';
import { RIDE_CAM, crossing, newRideCam, rideLanding, rideStep, rideView, type RideCam } from './cameraFollow.ts';
import { driftX, LOG_HEIGHT, type DriftInfo } from './river.ts';
import type { Platform } from './types.ts';

const PHONES: ReadonlyArray<readonly [string, number, number]> = [['upright', 412, 915], ['sideways', 915, 412]];
interface Eng { viewCssW: number; viewCssH: number; introT: number; applyZoom(): void; updateCamera: (dt: number) => void; camera: { x: number; viewportWidth: number }; player: { x: number; facing: number; grounded: boolean }; camRide: RideCam; standingOnId: number }
function withCamera(sim: RealPlay, w: number, h: number): Eng {
  const e = sim.e as unknown as Eng;
  e.updateCamera = (GameEngine.prototype as unknown as Eng).updateCamera.bind(e);
  Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 });
  e.applyZoom();
  return e;
}
const across = (e: Eng) => (e.player.x - e.camera.x) / e.camera.viewportWidth;

for (const [name, w, h] of PHONES) for (const facing of [1, -1] as const) test(`${name}, facing ${facing > 0 ? 'on' : 'back'}: on the trolley's rail he sits a third of the way across, from half a second after it sets off, with no jerk, and the view is the usual one once he is off`, () => {
  const cfg = threadFixtureLevel(TUG_TOY);
  DIRECT_LEVELS[TUG_TOY] = { id: TUG_TOY, layouts: [{ normal: tugToyLayout('normal'), easy: tugToyLayout('easy') }] };
  setDifficulty('normal');
  try {
    withFixtureConfig(cfg, () => {
      const sim = new RealPlay(TUG_TOY, 1), e = withCamera(sim, w, h);
      const st = () => (sim.e as unknown as { w5: { trolleyView: ReadonlyArray<{ st: TrolleyState }> } }).w5.trolleyView[0].st;
      const y = T.y2;
      sim.stand(T.gap.x0 - 200, y);
      for (let i = 0; i < 300 && !(st().phase === 'turn' && Math.abs(st().x + TROLLEY.w - T.gap.x0) < 60); i++) sim.frame({});
      sim.stand(st().x + TROLLEY.w / 2, y - TROLLEY.h);
      e.player.facing = facing;
      const x0 = st().x;
      let t = -1, cam = e.camera.x, step = 0, jerk = 0, fast = 0;
      for (let i = 0; i < 30 * 12 && e.player.x < T.gap.x1 - 60; i++) {
        sim.frame({});
        e.player.facing = facing;
        if (t < 0 && Math.abs(st().x - x0) > 0.5) t = 0;
        else if (t >= 0) t += 1 / 30;
        const d = e.camera.x - cam;
        if (i > 2) { jerk = Math.max(jerk, Math.abs(d - step)); fast = Math.max(fast, Math.abs(d)); }
        step = d;
        cam = e.camera.x;
        if (t >= 0.5) assert.ok(across(e) > 0.2 && across(e) < 0.45, `${t.toFixed(2)} s after it set off: ${across(e).toFixed(2)} across`);
        if (t >= 0.8 && T.gap.x1 - e.player.x > 360) assert.ok(Math.abs(across(e) - RIDE_CAM.behind) < 0.04, `${t.toFixed(2)} s: ${across(e).toFixed(2)} across`);
      }
      assert.ok(t > 2, `he rode ${t.toFixed(1)} s`);
      assert.ok(jerk < 9 && fast < 32, `the view moved ${fast.toFixed(1)} px in a frame at most, its move changing by ${jerk.toFixed(1)}`);
      // off it, on the far bank: the view a stand there has anyway
      const at = T.gap.x1 + 260, rest = (s: RealPlay) => { const q = s.e as unknown as Eng; s.stand(at, y); q.player.facing = 1; for (let i = 0; i < 90; i++) s.frame({}); return across(q); };
      const mine = rest(sim), plain = new RealPlay(TUG_TOY, 1);
      withCamera(plain, w, h);
      assert.equal(e.camRide.k, 0);
      assert.ok(Math.abs(mine - rest(plain)) < 0.02, `${mine.toFixed(3)} across`);
    });
  } finally { delete DIRECT_LEVELS[TUG_TOY]; setDifficulty('normal'); }
});

/** a river's logs, `gap` px from one's end to the next's start, all drifting `dir`; him on the middle one */
function river(w: number, h: number, dir: 1 | -1) {
  const sim = new RealPlay('2-1', 1), width = 120, pitch = 230, n = 9, speed = 70, x0 = 2000, x1 = x0 + n * pitch;
  const span = pitch * n;
  const logs = Array.from({ length: n }, (_, i): DriftInfo => ({ x0, x1, dir, speed, width, offset: (i * pitch) / speed, baseY: 900 }));
  sim.bare(logs.map((d, i) => ({ id: 100 + i, x: driftX(d, sim.t), y: d.baseY, width, height: LOG_HEIGHT, type: 'drift', style: 'log', drift: d }) as Platform));
  const e = withCamera(sim, w, h), P = (sim.e as unknown as { platforms: Platform[] }).platforms, mid = x0 + span / 2;
  const on = [...P].sort((a, b) => Math.abs(a.x - mid) - Math.abs(b.x - mid))[0];
  sim.stand(on.x + width / 2, 900);
  sim.frame({}); // (put there: the view's cut. What he came from is told it after)
  return { sim, e, P, on };
}
for (const [name, w, h] of PHONES) test(`${name}: on a log going his way he sits a third across with the next log in view; facing back the way he is carried from, too`, () => {
  for (const dir of [1, -1] as const) for (const facing of [dir, -dir]) {
    const { sim, e, P, on } = river(w, h, dir);
    // (he came from the bank or log behind him, whichever way he faces now)
    Object.assign(sim.e, { rideOn: null, rideAt: on.x + (dir > 0 ? -90 : 210) });
    for (let i = 0; i < 45; i++) { sim.frame({}); e.player.facing = facing; }
    const a = dir > 0 ? across(e) : 1 - across(e);
    assert.ok(a > 0.2 && a < 0.4, `carried ${dir}, facing ${facing}: ${a.toFixed(2)} from the side he comes from`);
    if (facing !== dir) {
      // (put back at a flag from the middle of a ride: the view there owes the ride nothing)
      (sim.e as unknown as { camAnchorY: number }).camAnchorY = NaN;
      sim.stand(on.x + 40, 899);
      (sim.e as unknown as { standingOnId: number }).standingOnId = -1;
      e.player.grounded = false;
      e.updateCamera(1 / 30);
      assert.equal(e.camRide.k, 0, 'a respawn ends the ride at once');
      continue;
    }
    if (facing === dir) { const next = P.filter((q) => (q.x - on.x) * dir > 0).sort((p, q) => (p.x - q.x) * dir)[0], edge = dir > 0 ? next.x : next.x + next.width; assert.ok(edge > e.camera.x && edge < e.camera.x + e.camera.viewportWidth, 'the next log is in view'); }
  }
});
for (const [name, w, h] of PHONES) test(`${name}: hopping back against the current is no ride: the view never swings round, and the log he hops to is in it`, () => {
  const { sim, e, P, on } = river(w, h, -1);
  Object.assign(sim.e, { rideOn: null, rideAt: on.x - 90 });
  let air = 0;
  for (let i = 0; i < 60; i++) {
    sim.frame(i > 30 && i < 40 ? { right: true, jump: true } : {});
    e.player.facing = 1;
    if (!e.player.grounded) air++;
    assert.equal(e.camRide.k, 0, `frame ${i}`);
    if (i === 29) { const next = P.filter((q) => q.x > on.x).sort((p, q) => p.x - q.x)[0]; assert.ok(next.x + 40 < e.camera.x + e.camera.viewportWidth, 'the next log is in view'); }
  }
  assert.ok(air > 5, 'he hopped');
});
test('which way he was heading is read from where he stood, not from the middle of the ground he stood on', () => {
  const sim = new RealPlay('2-1', 1);
  sim.bare([{ id: 1, x: 0, y: 960, width: 9000, height: 200, type: 'solid' }, { id: 2, x: 1100, y: 900, width: 90, height: 57, type: 'solid' }] as Platform[]);
  const e = withCamera(sim, 412, 915), cart = (sim.e as unknown as { platforms: Platform[] }).platforms[1];
  sim.stand(1050, 960);
  for (let i = 0; i < 10; i++) sim.frame({});
  sim.stand(1145, 900);
  Object.assign(sim.e, { camAnchorY: 900 });
  for (let i = 0; i < 60; i++) { cart.x += 2; e.player.x += 2; sim.frame({}); e.player.facing = -1; }
  assert.ok(Math.abs(across(e) - RIDE_CAM.behind) < 0.05, `carried on, facing back: ${across(e).toFixed(2)} across`);
});
test('a ledge that sways to and fro, and a bucket of a wheel, carry him nowhere: the view stays with the way he faces', () => {
  for (const more of [{ type: 'moving', baseX: 3000, moveRange: 150, moveSpeed: 1 }, { type: 'moving', baseX: 3000, moveRange: 600, moveSpeed: 0.3, wheel: {} }] as unknown as Partial<Platform>[]) {
    const sim = new RealPlay('2-1', 1);
    sim.bare([{ id: 1, x: 3000, y: 900, width: 160, height: 30, type: 'solid' } as Platform]);
    const e = withCamera(sim, 412, 915), q = (sim.e as unknown as { platforms: Platform[] }).platforms[0];
    Object.assign(q, more);
    sim.stand(3080, 900);
    for (let i = 0; i < 90; i++) { sim.frame({}); assert.equal(e.camRide.k, 0); }
  }
});
test('the pieces of the rule', () => {
  const s = newRideCam();
  for (let i = 0; i < 4; i++) rideStep(s, -1, 1 / 30);
  assert.ok(s.side === -1 && s.k > 0 && s.k < 1, 'from nowhere it goes straight to the side he is carried to');
  for (let i = 0; i < 30; i++) rideStep(s, -1, 1 / 30);
  assert.ok(Math.abs((1000 - rideView(s, 0, 1000, 0, 440, 1 / 30)) / 440 - (1 - RIDE_CAM.behind)) < 1e-9);
  // (the cart turns about: over in no more than its time, never at once)
  let was = rideView(s, 0, 1000, 0, 440, 1 / 30);
  for (let i = 0; i < 11; i++) { rideStep(s, 1, 1 / 30); const v = rideView(s, 0, 1000, 0, 440, 1 / 30); assert.ok(v >= was && v - was < 30, `${v - was}`); was = v; }
  assert.equal(s.side, 1);
  for (let i = 0; i < 12; i++) rideStep(s, 0, 1 / 30);
  assert.equal(rideView(s, 77, 1000, 90, 440, 1 / 30), 77, 'off it, nothing is left of it');
  // (heading on and carried on he rides, whichever way he turns; heading on and carried back he crosses, till he turns back himself)
  assert.deepEqual([crossing(1, 1, 1), crossing(1, 1, -1), crossing(-1, 1, 1), crossing(-1, 1, -1), crossing(-1, 0, 1)], [false, false, true, false, false]);
  const on = { x: 1000, width: 90, y: 900 }, box = (x0: number, x1: number) => ({ x0, x1, y0: 830, y1: 990 });
  assert.equal(rideLanding(box(740, 960), on, 1, -1), null, 'behind him');
  assert.equal(rideLanding(box(1700, 1920), on, 1, 1), null, 'further than a hop');
  assert.deepEqual(rideLanding(box(1240, 1460), on, 1, 1), box(1240, 1300), 'the near part of one he can hop to');
  assert.deepEqual(rideLanding(box(700, 860), on, -1, -1), box(800, 860), 'the same to the left');
});
