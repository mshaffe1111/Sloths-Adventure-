/**
 * TAKEN OVER, THE VIEW LEADS THE WAY HE IS TAKEN (the lead, 12-23; cameraFollow.ts RIDE_CAM, types.ts Platform.over). On 5-6's tea trolley, upright,
 * he rode its rail at 87 to 93% of the way across: the view followed the way he faced and held the bank he had left, so the tea ahead was seen only as
 * it fell. The real engine and its real camera (realPlay.ts, updateCamera put back), upright and sideways, on the toys' trolleys. Nothing else that
 * moves him is touched: a trolley going to and fro on a floor and a river's logs keep the view they had, and it never swings as one turns about.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { GameEngine } from './engine.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { TROLLEY, type Trolley, type TrolleyState } from './w5Kit.ts';
import { TUG_ROW as T, TUG_TOY, tugToyLayout } from './direct/rudeHarness.ts';
import { TROLLEY_TOY, trolleyToyLayout } from './direct/trolleyHarness.ts';
import { RIDE_CAM, newRideCam, rideLanding, rideStep, rideView, type RideCam } from './cameraFollow.ts';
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
type View = { trolleyView: ReadonlyArray<{ tr: Trolley; st: TrolleyState }> };
const cart0 = (sim: RealPlay) => (sim.e as unknown as { w5: View }).w5.trolleyView[0];
function onToy(id: string, lay: (s: 'normal' | 'easy') => DirectLayout, fn: () => void) {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  setDifficulty('normal');
  try { withFixtureConfig(threadFixtureLevel(id), fn); } finally { delete DIRECT_LEVELS[id]; setDifficulty('normal'); }
}
/** he runs after the cart, `dir`, hops up on its tray and stands */
function hopOn(sim: RealPlay, e: Eng, dir: 1 | -1) {
  const { tr } = cart0(sim), steer = (d: number) => (d > 0 ? { right: true } : { left: true }), x = () => cart0(sim).st.x + TROLLEY.w / 2;
  const up = () => e.player.grounded && Math.abs((e.player as unknown as { y: number }).y - (tr.y - TROLLEY.h)) < 3;
  for (let i = 0, off = -1; i < 90 && !(off >= 0 && up()); i++) {
    const gap = (x() - e.player.x) * dir, press = off < 0 && gap < 130;
    if (press) off = i;
    // (a short press: held on, he opens his leaf and sails over it)
    sim.frame({ ...(Math.abs(gap) > 14 ? steer(gap * dir) : {}), press, jump: off >= 0 && i < off + 9 });
  }
  assert.ok(up(), 'he is up on it');
}
/** the view's own move against him (px a frame: what the picture swings by), its worst, and the worst change of it from one frame to the next */
class Swing {
  fast = 0;
  jerk = 0;
  private at = NaN;
  private d = 0;
  frame(e: Eng, count = true) {
    const at = e.player.x - e.camera.x, d = Number.isFinite(this.at) ? at - this.at : 0;
    if (count && Number.isFinite(this.at)) { this.fast = Math.max(this.fast, Math.abs(d)); this.jerk = Math.max(this.jerk, Math.abs(d - this.d)); }
    this.at = at;
    this.d = d;
  }
}

for (const [name, w, h] of PHONES) for (const facing of [1, -1] as const) test(`${name}, facing ${facing > 0 ? 'on' : 'back'}: over a rail he sits a third of the way across, at rest there a second after it sets off, with no jerk, and the view is the usual one once he is off`, () => onToy(TUG_TOY, tugToyLayout, () => {
  const sim = new RealPlay(TUG_TOY, 1), e = withCamera(sim, w, h), st = () => cart0(sim).st, y = T.y2, sw = new Swing();
  sim.stand(T.gap.x0 - 330, y);
  for (let i = 0; i < 300 && !(st().phase === 'turn' && Math.abs(st().x + TROLLEY.w - T.gap.x0) < 60); i++) sim.frame({});
  for (let i = 0; i < 30; i++) sim.frame({}); // (it has come to him and stands; the view is at rest)
  hopOn(sim, e, 1);
  const x0 = st().x;
  let t = -1;
  for (let i = 0; i < 30 * 12 && e.player.x < T.gap.x1 - 60; i++) {
    e.player.facing = facing;
    sim.frame({});
    if (t < 0 && Math.abs(st().x - x0) > 0.5) t = 0;
    else if (t >= 0) t += 1 / 30;
    sw.frame(e, t >= 0);
    if (t >= 0.6) assert.ok(across(e) > 0.2 && across(e) < 0.45, `${t.toFixed(2)} s after it set off: ${across(e).toFixed(2)} across`);
    if (t >= 1 && T.gap.x1 - e.player.x > 360) assert.ok(Math.abs(across(e) - RIDE_CAM.behind) < 0.04, `${t.toFixed(2)} s: ${across(e).toFixed(2)} across`);
  }
  assert.ok(t > 2, `he rode ${t.toFixed(1)} s`);
  assert.ok(sw.jerk < 6, `the view's move changed by ${sw.jerk.toFixed(1)} px in a frame`);
  // he hops off it onto the far bank
  const off = new Swing();
  off.frame(e);
  // (up to where the toy's own end stops any view, sideways)
  const end = T.width - e.camera.viewportWidth - 1;
  for (let i = 0; i < 45; i++) { sim.frame({ right: true, press: i === 0, jump: i < 9 }); if (e.camera.x < end) off.frame(e); }
  assert.ok(e.player.grounded && e.player.x > T.gap.x1 && e.camRide.k === 0, 'on the bank, nothing of the ride is left');
  assert.ok(off.jerk < 6, `hopping off: ${off.jerk.toFixed(1)}`);
  // off it, on the far bank: the view a stand there has anyway
  const at = T.gap.x1 + 260, rest = (s: RealPlay) => { const q = s.e as unknown as Eng; s.stand(at, y); q.player.facing = 1; for (let i = 0; i < 90; i++) s.frame({}); return across(q); };
  const mine = rest(sim), plain = new RealPlay(TUG_TOY, 1);
  withCamera(plain, w, h);
  assert.equal(e.camRide.k, 0);
  assert.ok(Math.abs(mine - rest(plain)) < 0.02, `${mine.toFixed(3)} across`);
}));
for (const [name, w, h] of PHONES) for (const facing of [1, -1] as const) test(`${name}, facing ${facing > 0 ? 'on' : 'back'}: a trolley that goes to and fro on a floor takes him nowhere: the view is as it was, and nothing of the picture swings as it turns about`, () => onToy(TROLLEY_TOY, trolleyToyLayout, () => {
  const sim = new RealPlay(TROLLEY_TOY, 1), e = withCamera(sim, w, h), st = () => cart0(sim).st, tr = cart0(sim).tr;
  // (it rolls away from him; he runs after it, hops up on its tray and stands)
  const away = -tr.home as 1 | -1;
  sim.stand(tr.x0 - 400, tr.y);
  for (let i = 0; i < 900 && !(st().phase === 'roll' && st().dir === away && Math.abs(st().x - (tr.home < 0 ? tr.x0 : tr.x1 - TROLLEY.w)) > 20); i++) sim.frame({});
  sim.stand(away > 0 ? st().x - 130 : st().x + TROLLEY.w + 130, tr.y);
  for (let i = 0; i < 25; i++) sim.frame({});
  hopOn(sim, e, away);
  const turn = new Swing(), dir0 = st().dir;
  let t = 0, turned = -1;
  for (let i = 0; i < 30 * 14 && st().phase !== 'home' && !(turned >= 0 && t > turned + 2); i++) {
    e.player.facing = facing;
    sim.frame({});
    t += 1 / 30;
    assert.equal(e.camRide.k, 0);
    if (turned < 0 && (st().phase === 'turn' || st().dir !== dir0)) turned = t;
    turn.frame(e, t > 1.2);
  }
  assert.ok(turned > 1.2, `it turned about with him on it at ${turned.toFixed(1)} s`);
  assert.ok(turn.fast < 2.5 && turn.jerk < 2.5, `about the turn the picture swings by ${turn.fast.toFixed(1)} px a frame at most (${turn.jerk.toFixed(1)})`);
}));
test("a river's log takes him nowhere either, whichever way it drifts and he faces: World 2's view is as it was", () => {
  for (const dir of [1, -1] as const) for (const facing of [1, -1]) {
    const sim = new RealPlay('2-1', 1), d: DriftInfo = { x0: 2000, x1: 4000, dir, speed: 70, width: 150, offset: 12, baseY: 900 };
    sim.bare([{ id: 7, x: driftX(d, sim.t), y: 900, width: 150, height: LOG_HEIGHT, type: 'drift', style: 'log', drift: d } as Platform]);
    const e = withCamera(sim, 412, 915), log = (sim.e as unknown as { platforms: Platform[] }).platforms[0];
    sim.stand(log.x + 75, 900);
    const x0 = log.x;
    for (let i = 0; i < 60; i++) { sim.frame({}); e.player.facing = facing; assert.equal(e.camRide.k, 0); }
    assert.ok(Math.abs(log.x - x0) > 100, 'it carried him');
  }
});
test('the pieces of the rule', () => {
  const s = newRideCam(), on = (n: number, side: number | null) => { for (let i = 0; i < n; i++) rideStep(s, side, 1 / 30); };
  on(4, -1);
  assert.ok(s.side === -1 && s.k > 0 && s.k < 1, 'from nowhere it goes straight to the side he is taken to');
  on(30, -1);
  assert.ok(Math.abs((1000 - rideView(s, 0, 1000, 0, 440, 1 / 30)) / 440 - (1 - RIDE_CAM.behind)) < 1e-9);
  // (a thing that turned about with him on it would take the view over in its time, never at once)
  let was = rideView(s, 0, 1000, 0, 440, 1 / 30);
  for (let i = 0; i < 40; i++) { rideStep(s, 1, 1 / 30); const v = rideView(s, 0, 1000, 0, 440, 1 / 30); assert.ok(v >= was && v - was < 9, `${(v - was).toFixed(1)} px`); was = v; }
  assert.equal(s.side, 1);
  on(20, null);
  assert.equal(rideView(s, 77, 1000, 90, 440, 1 / 30), 77, 'off it, nothing is left of it');
  const cart = { x: 1000, width: 90, y: 900 }, box = (x0: number, x1: number) => ({ x0, x1, y0: 830, y1: 990 });
  assert.equal(rideLanding(box(740, 960), cart, 1, -1), null, 'behind him');
  assert.equal(rideLanding(box(1700, 1920), cart, 1, 1), null, 'further than a hop');
  assert.deepEqual(rideLanding(box(1240, 1460), cart, 1, 1), box(1240, 1300), 'the near part of the bank it comes to');
  assert.deepEqual(rideLanding(box(700, 860), cart, -1, -1), box(800, 860), 'the same to the left');
});
