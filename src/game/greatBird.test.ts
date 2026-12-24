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
import { letBackdropDown, stripTop } from './scenery.ts';
import { GREAT, barY, birdUpAt, birdUpTime, birdWay, onWay, turnAt, type GreatBirdRow } from './greatBird.ts';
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
  let dx = NaN, dy = NaN; const t0 = sim.t;
  while (bird.now.phase === 'fly') {
    sim.frame({});
    const n = bird.now, x = n.x - cam.x, y = n.y - cam.y;
    assert.ok(y - GREAT.tall > 0 && n.hy - cam.y < cam.viewportHeight, `at ${Math.round(n.x)}, ${Math.round(n.y)}: head at ${Math.round(y - GREAT.tall)}, feet at ${Math.round(n.hy - cam.y)} of ${Math.round(cam.viewportHeight)}`);
    assert.ok(x > 60 && x < cam.viewportWidth - 60);
    if (sim.t - t0 > 0.8) { const f = n.dir * Math.max(0, n.side * 2 - 1), ahead = f > 0 ? cam.viewportWidth - x : x, behind = cam.viewportWidth - ahead; assert.ok(ahead > GREAT.span + 28 * Math.abs(f) && behind > 236, `${Math.round(ahead)} px for her beak, ${Math.round(behind)} px for her tail`); }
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

for (const [name, vw, vh] of [['upright', 390, 844], ['sideways', 844, 390]] as const) test(`${name}: over open air the painted backdrop comes down to the bottom of the view, all the way as she flies; before he leaps it lies as ever`, () => {
  const q = toy('normal', name === 'sideways'), host = { t: 0 } as never;
  assert.equal(q.bird.backdropLow(host), 0);
  reach(q); until(q.sim, {}, () => q.bird.now.phase === 'fly', 5);
  assert.equal(q.bird.backdropLow(q.sim.e.pieceHost as never), 1); let most = 0;
  for (const z of [0.44, 0.73, 1]) for (const camY of [-400, 0, 3000]) {
    const h = vh / z, side = Math.min(h, (vw / z) * 0.46), foot = (part: 'far' | 'near') => { const { top, dh } = stripTop(part, h, side / 900); return top + dh; }, was = [foot('far'), foot('near')], low = letBackdropDown(1, 7, camY, h, side);
    most = Math.max(most, low); assert.ok(Math.abs(foot('near') - was[1] - low) < 1e-6 && foot('far') >= was[0] && foot('far') - was[0] <= low + 1e-6);
    assert.ok(Math.abs(letBackdropDown(0.5, 7, camY, h, side) - low / 2) < 1e-6, 'half way, half of it'); letBackdropDown(0); assert.deepEqual([foot('far'), foot('near')], was);
  }
  if (name === 'upright') assert.ok(most > 60, `upright there is a band to close (${Math.round(most)} px)`);
});

test('she turns inside one great beat, her wings thrown open, however steep she dives', () => {
  const w = birdWay(ROW), at = (t: number) => birdUpAt(ROW, w, 0, 0, GREAT.leap + 2 + t, 2);
  for (const t of w.turns) { const n = at(t.t + GREAT.turn / 2); assert.ok(n.wings > 0.98 && n.beat > 0.98, `wings ${n.wings.toFixed(2)}, beat ${n.beat.toFixed(2)}`); }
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

test('she turns to her side as she sets off and looks where she flies; round in the air only for a real stretch; nose down in a dive, up a little as she climbs', () => {
  const w = birdWay(ROW), at = (t: number) => birdUpAt(ROW, w, 0, 0, GREAT.leap + 2 + t, 2);
  assert.deepEqual([at(-0.1).side, at(0).side, at(GREAT.turn + 0.01).side], [0, 0, 1]);
  assert.deepEqual(w.turns.map((q) => q.dir), [-1, 1], 'to the left down the wall, then to the right, and no more');
  for (let t = GREAT.turn; t < w.secs; t += 1 / 30) { const n = at(t), v = onWay(w, t).vx; if (n.side > 0.99 && Math.abs(v) > 400) assert.equal(n.dir, Math.sign(v), `at ${t.toFixed(1)} s`); }
  const t = w.turns[1].t, n = turnAt(w, t + GREAT.turn * 0.25), m = turnAt(w, t + GREAT.turn * 0.75);
  assert.deepEqual([turnAt(w, t - 0.01), n.dir, m.dir, turnAt(w, t + GREAT.turn + 1e-6).side], [{ dir: -1, side: 1 }, -1, 1, 1]);
  // (narrow in the middle of it, where the one side becomes the other)
  assert.ok(Math.abs(n.side - 0.75) < 1e-6 && Math.abs(m.side - 0.75) < 1e-6);
  let dive = 0, climb = 0;
  for (let u = 0; u < w.secs; u += 1 / 30) { const q = at(u), v = onWay(w, u); if (v.vy > 1500 && q.side > 0.99) dive = Math.max(dive, q.lean * q.dir); if (v.vy < -600 && Math.abs(v.vx) < 100) climb = Math.min(climb, q.lean * q.dir); }
  assert.ok(dive > 0.35 && dive <= 0.45, `nose down ${dive.toFixed(2)}`); assert.ok(climb < -0.05 && climb > -0.2, `nose up ${climb.toFixed(2)}`);
});

test('its door says nothing: she opens her eyes (quietDoor; the lead, 12-23); on any other stage the door says its line as before', () => {
  const said = (quiet: boolean) => {
    const q = toy('normal'), e = q.sim.e as unknown as { addFloatingText: (...a: unknown[]) => void; currentStage: { quietDoor?: true } }, heard: string[] = [], was = e.addFloatingText.bind(e);
    e.addFloatingText = (...a) => { heard.push(String(a[0])); was(...a); };
    assert.equal(e.currentStage.quietDoor, true, 'laid with the bird');
    if (!quiet) delete e.currentStage.quietDoor;
    reach(q); q.sim.wait(1);
    return heard.filter((t) => /pass|Onward|through|on\.$/.test(t));
  };
  assert.deepEqual(said(true), []); assert.equal(said(false).length, 1);
});
