/** The great stone bird, the last picture of 7-2 (greatBird.ts; ENG-W6LEAF): in the real engine.  npx tsx --test src/game/greatBird.test.ts */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type Pad, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { GREAT_BIRD_TOY, GREAT_ROW as T, greatBirdLayout } from './direct/stoneBirdHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setBreath } from './faceStone.ts';
import { HANG_DROP } from './rope.ts';
import { GREAT, barY, birdUpAt, birdUpTime, birdWay, onWay, type GreatBirdRow } from './greatBird.ts';
import type { GreatBirdPiece } from './pieces/greatBirdPiece.ts';

const S = ['normal', 'easy'] as const, HOLD = { normal: 2, easy: 2.5 } as const, ROW = greatBirdLayout('normal').beats[0].greatBird!;
const toy = (s: Setting, wide = false) => {
  setBreath(null); const sim = chairToy(GREAT_BIRD_TOY, greatBirdLayout, s), e = sim.e as unknown as Record<string, unknown> & { camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; resizeCanvas?: () => void };
  // (the real camera runs, on a phone's own size)
  delete e.updateCamera; e.viewCssW = wide ? 844 : 390; e.viewCssH = wide ? 390 : 844;
  return { sim, cam: e.camera, bird: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'greatBird') as unknown as GreatBirdPiece };
};
const until = (sim: RealPlay, pad: Pad, ok: () => boolean, cap = 20) => { const t0 = sim.t; while (!ok() && sim.t - t0 < cap) sim.frame(pad); assert.ok(ok(), `not within ${cap} s (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`); };
const reach = (q: ReturnType<typeof toy>) => { q.sim.stand(T.gate - 160, T.top); q.sim.wait(0.5); until(q.sim, { right: true }, () => q.bird.now.phase !== 'asleep', 4); };

for (const s of S) test(`${s}: it sleeps till he walks into its gate; he leaps to its feet by himself, a breath of ${HOLD[s]} s, and it carries him the whole way, no life and no heart lost, no petal picked up`, () => {
  const q = toy(s), { sim, bird } = q, lives = sim.e.lives, hp = sim.p.hp;
  sim.stand(T.gate - 160, T.top); sim.wait(3); assert.equal(bird.now.phase, 'asleep');
  reach(q);
  const petals = () => sim.e.collectibles.filter((c: { collected: boolean }) => c.collected).length, had = petals(), t0 = sim.t;
  until(sim, {}, () => bird.now.phase === 'breath', 2); const heard = sim.t;
  assert.ok(sim.p.hanging && Math.abs(sim.p.y - barY(ROW) - HANG_DROP) < 1, 'he hangs from its bar');
  assert.ok(T.top - sim.p.y >= 40, 'his toes are off the floor');
  until(sim, {}, () => bird.now.phase === 'fly', 4);
  assert.ok(Math.abs(sim.t - heard - HOLD[s]) < DT * 3.5, `after ${(sim.t - heard).toFixed(2)} s`);
  let low = 0, far = 0;
  const phase = (): string => bird.now.phase;
  for (let k = 0; phase() === 'fly'; k++) { sim.frame({ left: k % 2 === 0, jump: true }); low = Math.max(low, sim.p.y); far = Math.max(far, Math.hypot(sim.p.x - bird.now.x, sim.p.y - bird.now.y - HANG_DROP)); assert.ok(sim.p.hanging, 'no thumb takes him off'); if (sim.t - t0 > 20) break; }
  assert.equal(phase(), 'top');
  assert.ok(low > T.foot - 500, `down to ${Math.round(low)}, the wall's foot at ${T.foot}`); assert.ok(far < 20, `he hangs ${far.toFixed(1)} px from its feet`);
  assert.ok(!bird.exitHolds(), 'then the card may come');
  sim.wait(3); assert.ok(Math.abs(sim.p.y - ROW.way!.at(-1)!.y - HANG_DROP) < 10, 'and he goes on hanging there behind it');
  assert.deepEqual([sim.e.lives, sim.p.hp, petals()], [lives, hp, had]);
});

for (const wide of [false, true]) test(`${wide ? 'sideways' : 'upright'}: the whole bird and he are in the picture from the first beat of its wings to the last, and the picture never jumps`, () => {
  const q = toy('normal', wide), { sim, bird, cam } = q;
  reach(q); until(sim, {}, () => bird.now.phase === 'fly', 5);
  let dx = NaN, dy = NaN;
  while (bird.now.phase === 'fly') {
    sim.frame({});
    const n = bird.now, x = n.x - cam.x, y = n.y - cam.y;
    assert.ok(y - GREAT.tall > 0 && n.hy - cam.y < cam.viewportHeight, `at ${Math.round(n.x)}, ${Math.round(n.y)}: head at ${Math.round(y - GREAT.tall)}, feet at ${Math.round(n.hy - cam.y)} of ${Math.round(cam.viewportHeight)}`);
    assert.ok(x > 60 && x < cam.viewportWidth - 60);
    if (!Number.isNaN(dx)) assert.ok(Math.abs(x - dx) < 40 && Math.abs(y - dy) < 40, `it moved ${Math.round(x - dx)}, ${Math.round(y - dy)} px in the picture in one frame`);
    dx = x; dy = y;
  }
});

test('a tap ends it at its end, and he is there', () => {
  const q = toy('normal'), { sim, bird } = q;
  reach(q); sim.wait(1); assert.ok(bird.exitHolds()); bird.skip(); assert.ok(!bird.exitHolds()); sim.frame({}); sim.frame({});
  assert.equal(bird.now.phase, 'top'); assert.ok(Math.abs(sim.p.y - ROW.way!.at(-1)!.y - HANG_DROP) < 10);
});

test('the goal not met it sleeps on, and he is told why down here', () => {
  const q = toy('normal'), { sim, bird } = q, c = sim.e.currentStage.config as { targetCount: number; objectiveType: string };
  c.objectiveType = 'harvest'; c.targetCount = 5;
  sim.stand(T.gate - 160, T.top); for (let i = 0; i < 90; i++) sim.frame({ right: true });
  assert.equal(bird.now.phase, 'asleep'); assert.ok(sim.p.x < T.gate && sim.p.y === T.top, 'he stands before it');
});

test('its way: through every point at its time, at rest at both ends, no jerk where two stretches meet', () => {
  const w = birdWay(ROW);
  for (const p of ROW.way!) { const a = onWay(w, p.t); assert.ok(Math.hypot(a.x - p.x, a.y - p.y) < 1e-6); const l = onWay(w, p.t - 1e-4), r = onWay(w, Math.min(w.secs, p.t + 1e-4)); assert.ok(Math.hypot(l.vx - r.vx, l.vy - r.vy) < 5); }
  for (const p of ROW.way!.slice(0, -1)) assert.ok(Math.hypot(onWay(w, p.t).vx, onWay(w, p.t).vy) > 300, `it does not stop at ${p.x}, ${p.y}`);
  assert.ok(Math.hypot(onWay(w, 0).vx, onWay(w, 0).vy) < 1e-6 && Math.hypot(onWay(w, w.secs).vx, onWay(w, w.secs).vy) < 1e-6);
  const up: GreatBirdRow = { x: 500, floor: 1400, rise: 600 }, u = birdWay(up);
  assert.equal(Math.round(birdUpAt(up, u, 500, 1400, birdUpTime(u, 2), 2).y), barY(up) - 600, 'without a way: straight up');
});

test('a bad row throws in plain words', () => {
  const lay = (f: (g: GreatBirdRow, L: DirectLayout) => void) => () => { const L = greatBirdLayout('normal'), g = { ...L.beats[0].greatBird!, way: L.beats[0].greatBird!.way!.map((q) => ({ ...q })) }; L.beats[0].greatBird = g; f(g, L); return layDirect(threadFixtureLevel(GREAT_BIRD_TOY), L, 'normal'); };
  assert.ok(lay(() => {})().greatBird);
  assert.throws(lay((_g, L) => { L.exit.x -= 200; }), /exit has to lie in its gate/);
  assert.throws(lay((g, L) => { g.floor -= 100; L.exit.floor -= 100; }), /stands on no floor/);
  assert.throws(lay((g) => { g.way![2].t = 0.2; }), /times along its way have to go up/);
  assert.throws(lay((g) => { g.way![2].t = 1.75; }), /too quick to see/);
  assert.throws(lay((g) => { g.way![6].y = 100; }), /out of the world's top/);
  assert.throws(lay((g) => { delete g.way; }), /neither a way nor a rise/);
  assert.throws(lay((_g, L) => { L.beats[0].floors!.push({ x0: T.gate - 80, x1: T.gate + 80, y: T.top - 300, thin: 20 }); }), /runs through it/);
});
