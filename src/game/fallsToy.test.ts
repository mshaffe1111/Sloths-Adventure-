/**
 * THE FALLS TOY (ENG-43A-toys, direct/fallsHarness.ts, 4-35): World 4's pieces that no level lays now 4-3 is hand-made (its falls, the thief), held on a toy
 * so their runtime checks have a subject (w4Runtime.test.ts's own checks, word for word, on the toy; DIRECT-43 re-points those tests to it):
 *   - a plugged fall: sliding the boulder into its channel dries the fall, and its pool drains so the log sinks;
 *   - pouring water: it pushes him down in the air and folds the leaf; out of it (160 px before it), the leaf opens;
 *   - a surging fall pours and goes quiet on its own beat;
 *   - the thief takes the petal when he comes near, drops it when he catches it at a post, and then the petal is his.
 * And the toy is a stage the level check passes, on both settings.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig, DT } from './realPlay.ts';
import { FALLS, surgeFlow } from './waterfalls.ts';
import { CAP } from './capuchin.ts';
import type { Platform } from './types.ts';
import { threadFixtureLevel, buildThreadFixtureStage } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { FALLS_TOY, fallsToyLayout, fallsToyW4 } from './direct/fallsHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';

type W4 = Record<string, any>;
const w4Of = (sim: RealPlay): W4 => sim.w4!.w4;
/** the platform whose top is at y under x (as w4Runtime.test.ts's) */
const floorAt = (sim: RealPlay, x: number, y: number, reach = 8): Platform | undefined =>
  sim.platforms.find((q) => !q.broken && x >= q.x - 8 && x <= q.x + q.width + 8 && Math.abs(q.y - y) <= reach);
/** the toy as the game builds it (the registry: its rows, then its own World 4 falls pieces, lay.ts DirectLevel.w4) */
const onToy = (f: () => void) => {
  DIRECT_LEVELS[FALLS_TOY] = { id: FALLS_TOY, layouts: [{ normal: fallsToyLayout('normal'), easy: fallsToyLayout('easy') }], w4: fallsToyW4 };
  try { withFixtureConfig(threadFixtureLevel(FALLS_TOY), f); } finally { delete DIRECT_LEVELS[FALLS_TOY]; }
};

test('the falls toy lays: its three falls (the pouring one first) and its pool, and the level check passes it, both settings', () => {
  for (const s of ['normal', 'easy'] as const) {
    const st = buildThreadFixtureStage(threadFixtureLevel(FALLS_TOY), s) as unknown as { proto: { w4: W4 } };
    const w4 = st.proto.w4;
    assert.deepEqual(w4.falls.map((w: W4) => [!!w.plug, !!w.surge, !!w.veil]), [[false, false, false], [true, false, false], [false, true, false]], s);
    assert.equal(w4.pools.length, 1);
    assert.deepEqual(w4.monkeys.map((m: W4) => m.job), ['thief'], 'and the thief');
    const v = validateStage(st as never);
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  }
});

test('a plugged fall (the falls toy): sliding the boulder into its channel dries the fall, and its pool drains so the log sinks', () => {
  onToy(() => {
  const sim = new RealPlay(FALLS_TOY, 1);
  const w4 = w4Of(sim);
  const pool = w4.pools[0];
  const fi = w4.falls.findIndex((w: { id: number }) => w.id === pool.fedBy);
  const fall = w4.falls[fi];
  const boulder = sim.platforms.find((q) => q.id === fall.plug.platformId)!;
  const log = sim.platforms.find((q) => q.id === pool.platformId)!;
  sim.wait(0.5);
  assert.ok(sim.w4!.flow[fi] > 0.9 && Math.abs(log.y - pool.fullY) < 1, 'pouring, the log high');
  const dir = fall.plug.atX > boulder.x ? 1 : -1;
  sim.stand(dir > 0 ? boulder.x - 40 : boulder.x + boulder.width + 40, boulder.y + boulder.height);
  for (let f = 0; f < 600 && (dir > 0 ? boulder.x < fall.plug.atX - 2 : boulder.x > fall.plug.atX + 2); f++) sim.frame(dir > 0 ? { right: true } : { left: true });
  assert.ok(dir > 0 ? boulder.x >= fall.plug.atX - 2 : boulder.x <= fall.plug.atX + 2, 'the boulder reached its slot');
  sim.wait(FALLS.dry + 0.2);
  assert.ok(sim.w4!.flow[fi] <= FALLS.trickle, `the fall dried (${sim.w4!.flow[fi]})`);
  sim.wait(FALLS.drain + 0.2);
  assert.ok(Math.abs(log.y - pool.emptyY) < 1, `the log sank (${log.y})`);
  });
});

test('pouring water (the falls toy): it pushes him down in the air and folds the leaf; out of it, the leaf opens', () => {
  onToy(() => {
  const sim = new RealPlay(FALLS_TOY, 1);
  const w4 = w4Of(sim);
  const fi = w4.falls.findIndex((w: { veil?: boolean; surge?: unknown }) => !w.veil && !w.surge);
  const w = w4.falls[fi];
  // a spot in the open air at height y over x (nothing to land on in the next 120 px)
  const air = (x: number) => {
    for (let y = w.top + 80; y < w.bottom - 40; y += 10) if (!sim.platforms.some((q) => x > q.x - 30 && x < q.x + q.width + 30 && q.y > y - 70 && q.y < y + 120)) return y;
    throw new Error(`no open air at ${x}`);
  };
  const fallFor = (x: number) => {
    // (the leaf as a thumb opens it: a flick, then the thumb kept on the glass (realPlay.ts jumpHold); no air jump left, so the flick
    //  starts the hold and nothing else: w4Runtime's copy of this test, ENG-WIND job 2 7275bc1c8)
    sim.fly(x, air(x), 0, 60, 0);
    sim.frame({ jump: true, press: true });
    const vy = sim.p.vy;
    let leaf = false;
    for (let f = 0; f < 5; f++) {
      sim.frame({ jump: true });
      leaf ||= sim.e.glide.on;
    }
    return { vy, leaf };
  };
  const inside = fallFor(w.x + w.width / 2);
  const outside = fallFor(w.x - 160);
  assert.ok(inside.vy > outside.vy + FALLS.push * DT * 0.9, `pushed down: ${Math.round(inside.vy)} against ${Math.round(outside.vy)}`);
  assert.ok(!inside.leaf && outside.leaf, 'the leaf folds in the water and opens out of it');
  });
});

test('a surging fall (the falls toy) pours and goes quiet on its own beat, in the running game', () => {
  onToy(() => {
  const sim = new RealPlay(FALLS_TOY, 1);
  const w4 = w4Of(sim);
  const fi = w4.falls.findIndex((w: { surge?: unknown; plug?: unknown }) => w.surge && !w.plug);
  const w = w4.falls[fi];
  let quiet = 0, pour = 0;
  for (let f = 0; f < 30 * 20; f++) {
    sim.frame();
    assert.ok(Math.abs(sim.w4!.flow[fi] - surgeFlow(w.surge, sim.t - DT)) < 0.05 || Math.abs(sim.w4!.flow[fi] - surgeFlow(w.surge, sim.t)) < 0.05);
    if (sim.w4!.flow[fi] <= FALLS.trickle) quiet++;
    else pour++;
  }
  assert.ok(quiet > 30 && pour > 30, `both: quiet ${quiet}, pouring ${pour} frames`);
  });
});

test('the thief (the falls toy): it takes the petal when he comes near, drops it when he catches it at a post, and then the petal is his', () => {
  onToy(() => {
  const sim = new RealPlay(FALLS_TOY, 1);
  const w4 = w4Of(sim);
  const i = w4.monkeys.findIndex((m: { job: string }) => m.job === 'thief');
  const m = w4.monkeys[i];
  const petal = sim.collectibles.find((c) => c.id === m.petalId)!;
  const s = () => sim.w4!.monkeys[i];
  const home = floorAt(sim, m.x, m.y, 30) ?? floorAt(sim, m.x - 100, m.y, 30)!;
  sim.stand(m.x - CAP.snatch + 30, home.y);
  sim.frame();
  assert.ok(petal.collected && s().carrying, 'it grabbed the petal');
  // to the post it runs to: wait there for it
  for (let f = 0; f < 300 && s().mode !== 'tease'; f++) sim.frame();
  assert.equal(s().mode, 'tease');
  const post = { x: s().x, y: s().y };
  const at = floorAt(sim, post.x - 20, post.y, 30)!;
  assert.ok(at, 'the post is on ground');
  const before = sim.p.fruitsCollected;
  sim.stand(post.x - 20, at.y);
  sim.frame();
  // (it drops the petal right at him, so he has it at once)
  assert.ok(!s().carrying && s().mode === 'dropped', 'caught: it dropped the petal');
  assert.ok(petal.collected && sim.p.fruitsCollected === before + 1, 'and the petal is his');
  });
});
