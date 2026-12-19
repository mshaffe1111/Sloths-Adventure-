/**
 * THE GUARD AT THE STAIR-HEAD (ENG-48A P2; direct/guardHarness.ts, toy 4-61; World 4's mix, 4-8 floor II: "wait for a gust and it
 * tumbles aside on its ledge, never over a drop"). On the real engine, both settings, the gust blowing either way:
 *   - a level row lays the guard (Beat.monkeys, direct/cliffKeep.ts), with the gust lane over its beat, and the level check passes it;
 *   - knocked down, it tumbles along ITS OWN LEDGE in the wind's way, is drawn there all the while (never flying off over the drop), lies
 *     there, and gets up and paces on from where it lies (no jump back to its post);
 *   - on its feet it bumps him back; down, he walks past it and up the stair;
 *   - the lay refuses a guard whose beat runs over a drop, or that no gust lane covers.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { CAP } from './capuchin.ts';
import { monkeyDrawn } from './w4Play.ts';
import { zoneState } from './zones.ts';
import { threadFixtureLevel, buildThreadFixtureStage } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { GUARD_ROW, GUARD_TOY, guardToyLayout } from './direct/guardHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { setDifficulty } from './difficulty.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';

const T = GUARD_ROW;
type W4 = Record<string, any>;
/** the toy as the game builds it, the gust blowing `dir` */
const onToy = (dir: 1 | -1, f: () => void) => {
  DIRECT_LEVELS[GUARD_TOY] = { id: GUARD_TOY, layouts: [{ normal: guardToyLayout('normal', dir), easy: guardToyLayout('easy', dir) }] };
  try { withFixtureConfig(threadFixtureLevel(GUARD_TOY), f); } finally { delete DIRECT_LEVELS[GUARD_TOY]; }
};
const guardOf = (sim: RealPlay) => {
  const w4 = sim.w4!.w4 as W4;
  const i = (w4.monkeys ?? []).findIndex((m: W4) => m.job === 'guard');
  assert.ok(i >= 0, 'the toy laid a guard');
  return { i, m: w4.monkeys[i], s: () => sim.w4!.monkeys[i] };
};
/** is there floor under x at height y (the top of a platform, within 2 px)? */
const floorUnder = (sim: RealPlay, x: number, y: number) => sim.platforms.some((q) => x >= q.x && x <= q.x + q.width && Math.abs(q.y - y) <= 2);
const SETTINGS = ['normal', 'easy'] as const;

test('the guard row lays a guard pacing its ledge, a gust lane over its beat, and the level check passes it, both settings and winds', () => {
  for (const dir of [1, -1] as const) onToy(dir, () => {
    for (const s of SETTINGS) {
      const st = buildThreadFixtureStage(threadFixtureLevel(GUARD_TOY), s) as unknown as { proto: { w4: W4 }; zones: W4[] };
      const g = (st.proto.w4?.monkeys ?? []).find((m: W4) => m.job === 'guard');
      assert.ok(g, `${s} ${dir}: a guard laid`);
      assert.deepEqual([g.x, g.y, g.x0, g.x1], [T.guard, T.floor, T.beat[0], T.beat[1]], `${s} ${dir}`);
      assert.ok(st.zones.some((z) => z.kind === 'wind' && z.x0 <= g.x0 && z.x1 >= g.x1 && z.top <= g.y && z.bottom >= g.y), `${s} ${dir}: the gust lane covers its beat`);
      const v = validateStage(st as never);
      assert.ok(v.ok, `${s} ${dir}: ${v.errors.join('; ')}`);
    }
  });
});

test('knocked down by the gust, the guard tumbles along its own ledge the wind\'s way, is drawn there all the while, and paces on from where it lay', () => {
  for (const dir of [1, -1] as const) onToy(dir, () => {
    const sim = new RealPlay(GUARD_TOY, 1);
    const { m, s } = guardOf(sim);
    // (standing back from its beat, in view: w4Play steps a monkey only within 1200 px of him)
    sim.stand(T.beat[0] - 160, T.floor);
    for (let f = 0; f < 30 * 15 && s().mode !== 'blown'; f++) sim.frame();
    assert.equal(s().mode, 'blown', `${dir}: the gust knocked it down`);
    const from = s().x;
    let last = s().x, far = 0;
    while (s().mode === 'blown') {
      const d = monkeyDrawn(m, s(), sim.t);
      assert.ok(d.x >= m.x0 - 0.5 && d.x <= m.x1 + 0.5, `${dir}: drawn at x ${Math.round(d.x)}, off its beat ${m.x0}..${m.x1}`);
      assert.ok(floorUnder(sim, d.x, d.y), `${dir}: drawn at x ${Math.round(d.x)} over no floor at its ledge's height ${m.y}`);
      assert.ok(Math.abs(d.y - m.y) <= 2 && d.alpha >= 0.99, `${dir}: drawn lifted (y ${Math.round(d.y)}) or fading (${d.alpha}): it never leaves its ledge`);
      assert.ok(Math.abs(s().x - last) <= 12, `${dir}: it jumped ${Math.round(s().x - last)} px in a frame`);
      far = Math.max(far, (s().x - from) * dir);
      last = s().x;
      sim.frame();
    }
    assert.ok(far >= Math.min(CAP.roll, dir > 0 ? m.x1 - from : from - m.x0) - 1, `${dir}: it tumbled ${Math.round(far)} px the wind's way`);
    assert.equal(s().mode, 'pace');
    assert.ok(Math.abs(s().x - last) <= 12, `${dir}: on its feet it jumped from ${Math.round(last)} to ${Math.round(s().x)} (back to its post)`);
  });
});

test('on its feet the guard bumps him back; down, he walks past it and up the stair (both settings, both winds)', () => {
  for (const dir of [1, -1] as const) onToy(dir, () => {
    for (const setting of SETTINGS) {
      setDifficulty(setting);
      try {
      const sim = new RealPlay(GUARD_TOY, 1);
      const { s } = guardOf(sim);
      const zone = sim.stage.zones!.find((z) => z.kind === 'wind')!;
      // calm: walk at it, it will not let him by
      for (let f = 0; f < 600 && zoneState(zone, sim.t).phase !== 'idle'; f++) sim.frame();
      sim.stand(T.beat[0] - 90, T.floor);
      for (let f = 0; f < 50; f++) sim.frame({ right: true });
      assert.ok(sim.p.x < T.beat[1] + 20 && s().mode === 'pace', `${setting} ${dir}: walked by a guard on its feet (x ${Math.round(sim.p.x)})`);
      // wait (standing back) for the gust to knock it down, then go
      sim.stand(T.beat[0] - 160, T.floor);
      for (let f = 0; f < 30 * 15 && s().mode !== 'blown'; f++) sim.frame();
      assert.equal(s().mode, 'blown', `${setting} ${dir}`);
      for (let f = 0; f < 30 * 4 && sim.p.x < T.climb; f++) sim.frame({ right: true });
      assert.ok(sim.p.x >= T.climb - 30, `${setting} ${dir}: did not get by it while it was down (x ${Math.round(sim.p.x)})`);
      for (let f = 0; f < 30 * 6 && sim.p.y > T.ledge + 2; f++) sim.frame({ up: true });
      assert.ok(sim.p.y <= T.ledge + 2, `${setting} ${dir}: up the stair (y ${Math.round(sim.p.y)})`);
      for (let f = 0; f < 45 && !(sim.p.grounded && sim.p.x > T.ledge0 + 40); f++) sim.frame({ right: true });
      assert.ok(sim.p.grounded && Math.abs(sim.p.y - T.ledge) < 2, `${setting} ${dir}: standing on the ledge above (y ${Math.round(sim.p.y)})`);
      } finally { setDifficulty('normal'); }
    }
  });
});

test('the lay refuses a guard whose beat runs over a drop, or that no gust lane covers', () => {
  const cfg = threadFixtureLevel(GUARD_TOY);
  const with_ = (edit: (L: DirectLayout) => void) => {
    const L = guardToyLayout('normal');
    edit(L);
    return () => layDirect(cfg, L, 'normal');
  };
  // its beat runs off the floor's end over the drop
  assert.throws(with_((L) => { L.beats[0].monkeys![0].x1 = T.ledge0 + 60; }), /guard.*over no floor/);
  // no gust lane over it
  assert.throws(with_((L) => { L.beats[0].gusts![0].x1 = T.beat[0] - 20; }), /guard.*no gust lane/);
  // as laid, fine
  assert.doesNotThrow(with_(() => {}));
});
