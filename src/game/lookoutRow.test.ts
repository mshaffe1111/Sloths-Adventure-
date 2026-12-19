/**
 * THE COLLARED LOOKOUT, a gatekeeper at its stair-head (ENG-48A P1; direct/lookoutHarness.ts, toy 4-60; World 4's mix, 4-8 floor I, and the
 * lead's ruling A of 12-15). On the real engine, both settings:
 *   - a level row lays the lookout keeping its stair, and its fruit tree (Beat.monkeys, Beat.fruit; direct/cliffKeep.ts); the level check
 *     passes it; Easy's bristle (its stare before it screeches) is twice Normal's;
 *   - unfed, it will not let him up the stair: he is bumped back, no hurt;
 *   - seen in the open within its watch, it bristles for its stare, then screeches and shoos him back a step (no hurt), never the Sovereign;
 *   - he knocks the fruit down from outside its watch: it goes to eat, sees nothing, and he slips up the stair while it eats;
 *   - the lay refuses a gatekeeper with no stair at its feet, no fruit in its reach, or fruit that keeps it on the stair.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig, DT } from './realPlay.ts';
import { CAP } from './capuchin.ts';
import { threadFixtureLevel, buildThreadFixtureStage } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { LOOKOUT_ROW, LOOKOUT_TOY, lookoutToyLayout } from './direct/lookoutHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { setDifficulty } from './difficulty.ts';

const T = LOOKOUT_ROW;
type W4 = Record<string, any>;
const SETTINGS = ['normal', 'easy'] as const;
/** the toy as the game builds it, on a setting */
function play<R>(setting: 'normal' | 'easy', fn: (sim: RealPlay) => R): R {
  setDifficulty(setting);
  DIRECT_LEVELS[LOOKOUT_TOY] = { id: LOOKOUT_TOY, layouts: [{ normal: lookoutToyLayout('normal'), easy: lookoutToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(LOOKOUT_TOY), () => fn(new RealPlay(LOOKOUT_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[LOOKOUT_TOY];
    setDifficulty('normal');
  }
}
const lookoutOf = (sim: RealPlay) => {
  const w4 = sim.w4!.w4 as W4;
  const i = (w4.monkeys ?? []).findIndex((m: W4) => m.job === 'lookout');
  assert.ok(i >= 0, 'the toy laid a lookout');
  return { m: w4.monkeys[i], s: () => sim.w4!.monkeys[i] };
};
/** the seconds it stares (bristles) at him standing in the open at x, before it screeches; and his x over the 12 frames after */
function bristle(sim: RealPlay, x: number): { stare: number; screeched: boolean; after: number[] } {
  const { s } = lookoutOf(sim);
  sim.stand(x, T.floor);
  let stare = 0, screeched = false;
  for (let f = 0; f < 30 * 6 && !screeched; f++) {
    sim.frame();
    if (s().mode === 'stare') stare += DT;
    if (s().mode === 'screech') screeched = true;
  }
  const after: number[] = [];
  for (let f = 0; f < 12; f++) { sim.frame(); after.push(sim.p.x); }
  return { stare, screeched, after };
}

test('the lookout row lays a gatekeeper keeping its stair and its fruit tree; the level check passes it; Easy\'s bristle is twice Normal\'s', () => {
  const stares: number[] = [];
  for (const setting of SETTINGS) play(setting, () => {
    const st = buildThreadFixtureStage(threadFixtureLevel(LOOKOUT_TOY), setting) as unknown as { proto: { w4: W4 } };
    const m = (st.proto.w4?.monkeys ?? []).find((q: W4) => q.job === 'lookout');
    assert.ok(m, `${setting}: a lookout laid`);
    assert.deepEqual([m.x, m.y, m.x0, m.x1, m.stair], [T.monkey, T.floor, T.watch[0], T.watch[1], T.climb], setting);
    assert.equal(m.collar, true, `${setting}: the General's collar`);
    const tree = (st.proto.w4.fruit ?? [])[0];
    assert.ok(tree && tree.x === T.tree && tree.ground === T.floor, `${setting}: its fruit tree`);
    stares.push(m.stare);
    const v = validateStage(st as never);
    assert.ok(v.ok, `${setting}: ${v.errors.join('; ')}`);
  });
  assert.deepEqual(stares, [CAP.stare, CAP.stare * 2], 'Normal stares CAP.stare, Easy twice as long');
});

test('unfed, the lookout will not let him up its stair: he is bumped back, no hurt (both settings)', () => {
  for (const setting of SETTINGS) play(setting, (sim) => {
    const { s } = lookoutOf(sim);
    sim.stand(T.watch[0] - 60, T.floor);
    // (RealPlay keeps him unhurtable (safe); here a hurt must show)
    sim.safe = false;
    sim.p.invincibleTimer = 0;
    const lives = sim.p.hp;
    let most = 0;
    for (let f = 0; f < 90; f++) {
      sim.frame({ right: true, up: f > 40 });
      most = Math.max(most, sim.p.x);
      assert.ok(sim.p.y > T.floor - 40, `${setting}: he got up the stair past it (y ${Math.round(sim.p.y)})`);
    }
    assert.ok(most < s().x, `${setting}: he got by it (x ${Math.round(most)}, it at ${Math.round(s().x)})`);
    assert.equal(sim.p.hp, lives, `${setting}: it hurt him`);
  });
});

test('seen in the open, it bristles for its stare (Easy twice as long), then screeches and shoos him back a step, no hurt', () => {
  const stares: number[] = [];
  for (const setting of SETTINGS) play(setting, (sim) => {
    const x = T.watch[0] + 60;
    sim.safe = false;
    sim.p.invincibleTimer = 0;
    const lives = sim.p.hp;
    const b = bristle(sim, x);
    assert.ok(b.screeched, `${setting}: it never screeched`);
    stares.push(b.stare);
    assert.ok(Math.min(...b.after) < x - 30, `${setting}: not shooed back (x ${b.after.map(Math.round).join(',')})`);
    assert.equal(sim.p.hp, lives, `${setting}: it hurt him`);
    assert.equal(sim.e.currentStage.config.id, LOOKOUT_TOY);
  });
  assert.ok(Math.abs(stares[0] - CAP.stare) < 0.1 && Math.abs(stares[1] - 2 * CAP.stare) < 0.1, `bristles ${stares.map((v) => v.toFixed(2)).join(' / ')} s`);
});

test('he knocks the fruit down from outside its watch: it goes to eat, sees nothing, and he slips up the stair while it eats; then it goes back to its post (both settings)', () => {
  for (const setting of SETTINGS) play(setting, (sim) => {
    const { s } = lookoutOf(sim);
    // (facing the tree, just outside its watch)
    sim.stand(T.tree - 80, T.floor);
    sim.frame({ right: true });
    sim.stand(T.tree - 40, T.floor);
    assert.ok(sim.p.x < T.watch[0], 'outside its watch');
    for (let f = 0; f < 30 && s().mode !== 'lured'; f++) sim.frame(f % 12 === 0 ? { punch: true } : {});
    assert.equal(s().mode, 'lured', `${setting}: the fruit did not draw it`);
    for (let f = 0; f < 60 && s().mode !== 'eat'; f++) sim.frame();
    assert.equal(s().mode, 'eat', setting);
    let seen = false;
    for (let f = 0; f < 30 * CAP.eat && sim.p.x < T.climb - 4; f++) { sim.frame({ right: true }); seen ||= s().mode === 'stare'; }
    for (let f = 0; f < 30 * 4 && sim.p.y > T.ledge + 2; f++) { sim.frame({ up: true }); seen ||= s().mode === 'stare'; }
    for (let f = 0; f < 45 && !(sim.p.grounded && sim.p.x > T.ledge0 + 40); f++) sim.frame({ right: true });
    assert.ok(sim.p.grounded && Math.abs(sim.p.y - T.ledge) < 2, `${setting}: not up on the ledge (x ${Math.round(sim.p.x)} y ${Math.round(sim.p.y)})`);
    assert.ok(!seen, `${setting}: it looked up from its fruit`);
    // (its meal over, it walks back to its post and keeps the stair again)
    const { m } = lookoutOf(sim);
    sim.wait(CAP.eat + 3);
    assert.ok(Math.abs(s().x - m.x) < 1 && s().mode !== 'eat' && s().mode !== 'lured', `${setting}: not back at its stair (x ${Math.round(s().x)}, ${s().mode})`);
  });
});

test('the lay refuses a gatekeeper with no stair at its feet, no fruit in its reach, fruit that keeps it on its stair, or a meal out of view of its stair', () => {
  const cfg = threadFixtureLevel(LOOKOUT_TOY);
  const lay = (edit: (L: DirectLayout) => void) => () => {
    const L = lookoutToyLayout('normal');
    edit(L);
    return layDirect(cfg, L, 'normal');
  };
  assert.doesNotThrow(lay(() => {}));
  assert.throws(lay((L) => { (L.beats[0].monkeys![0] as { stair: number }).stair = T.climb + 300; }), /lookout.*no climb/);
  assert.throws(lay((L) => { L.beats[0].fruit![0].x = T.monkey - CAP.lure - 40; }), /lookout.*no fruit/);
  assert.throws(lay((L) => { L.beats[0].fruit![0].x = T.climb - 30; }), /lookout.*eats on its stair/);
  assert.throws(lay((L) => { L.beats[0].fruit![0].x = T.climb - 200; }), /lookout.*out of an upright phone's view/);
});
