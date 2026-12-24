/**
 * A WHEEL'S LOOK, AND A VINE THAT SWINGS BY ITSELF (wheels.ts, lookAlong.ts, barRows.ts `free`; ENG-W6TIDE, 6-7):
 *   the second place   the picture goes along the pipe, on to a second place it rests on for the look's last 0.7 s, and home: all of it inside LOOK.most;
 *                      on the real engine it comes home to the very picture it left, and he has not moved
 *   the rows           a second place with no first, too far on, or out of the world is refused, in words
 *   the vine           swings with no tempo in its level, carries a grown-up's bot over a gap too wide to leap (and without it he never gets over);
 *                      a level with a tempo has no free one, and too short a one is refused
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MILL, MILL_TOY, MILL_TOYS, millToyLayout } from './direct/millHarness.ts';
import { TIDE_TOYS } from './direct/tideHarness.ts';
import { validateStage } from './levelCheck.ts';
import { startTravel, stepTravel, travelEye, travelTime, type Travel } from './lookAlong.ts';
import { LOOK, wheelLook, type WheelRow } from './wheels.ts';
import { BAR_TEMPO } from './direct/barHarness.ts';
import { setDifficulty } from './difficulty.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import type { Vine } from './types.ts';

type E = { camera: { x: number; y: number }; travelLook: Travel | null; vines: Vine[] };
const E = (r: RealPlay) => r.e as unknown as E;
function onToy<T>(fn: () => T, layout: (s: 'normal' | 'easy') => DirectLayout = millToyLayout): T {
  setDifficulty('normal');
  DIRECT_LEVELS[MILL_TOY] = { id: MILL_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(MILL_TOY), fn); } finally { delete DIRECT_LEVELS[MILL_TOY]; }
}
const W: WheelRow = { id: 'w', x: 0, floor: 0, pipe: [[0, 60], [0, 400], [1500, 400]], shows: { x: 1500, y: 200 }, then: { x: 2700, y: 300 } };

test('a wheel\'s look goes on to a second place, rests on it for its last 0.7 s, and is home inside 2.5 s', () => {
  const look = wheelLook(W)!, l = startTravel(look, { x: 10, y: 20 }, false)!, first = { x: 1500, y: 200 }, second = { x: 2700, y: 300 };
  assert.ok(travelTime(look) <= LOOK.most + 1e-9, `${travelTime(look)} s`);
  let on1 = 0, on2 = 0, fastest = 0, last = travelEye(l);
  for (let on = true; on; ) {
    const e = travelEye(l);
    if (Math.hypot(e.x - first.x, e.y - first.y) < 6) on1 += 1 / 60;
    if (Math.hypot(e.x - second.x, e.y - second.y) < 6) on2 += 1 / 60;
    fastest = Math.max(fastest, Math.hypot(e.x - last.x, e.y - last.y));
    last = e; on = stepTravel(l, false, 1 / 60);
  }
  assert.ok(on1 >= 0.18, `on the first ${on1.toFixed(2)} s`);
  assert.ok(on2 >= 0.68, `on the second ${on2.toFixed(2)} s`);
  assert.ok(Math.hypot(travelEye(l).x - 10, travelEye(l).y - 20) < 1, 'and home');
  assert.ok(fastest < 160, `it travels, it never jumps: ${fastest.toFixed(0)} px a frame at the most`);
  const one = wheelLook({ ...W, then: undefined })!;
  assert.equal(travelTime(one), 1840 / LOOK.speed + LOOK.hold + LOOK.back, 'with one place it is what it was');
  assert.equal(one.then, undefined);
});

test('less motion asked for: it cuts to the first, to the second, and home', () => {
  const l = startTravel(wheelLook(W)!, { x: 0, y: 0 }, true)!, seen: string[] = [];
  for (let on = true; on; ) { const e = travelEye(l), k = `${e.x},${e.y}`; if (seen[seen.length - 1] !== k) seen.push(k); on = stepTravel(l, false, 1 / 30); }
  assert.deepEqual(seen, ['1500,200', '2700,300', '0,0']);
});

test('on the real engine: he turns the wheel, the picture shows both places, and is back where it was, he too', () => {
  onToy(() => {
    const r = new RealPlay(MILL_TOY, 1), T = MILL.cellar, then = { x: MILL.pool.wall - 70, y: MILL.hub + 150 };
    r.stand(T.wheel - 44, T.mark + 30);
    for (let i = 0; i < 90 && !E(r).travelLook; i++) r.frame({ right: true });
    assert.ok(E(r).travelLook, 'the look has begun');
    const at = { x: r.p.x, y: r.p.y }, eye = { ...E(r).travelLook!.from };
    let near = 0, t = 0;
    while (E(r).travelLook && t < 4) { const e = travelEye(E(r).travelLook!); if (Math.hypot(e.x - then.x, e.y - then.y) < 8) near += 1 / 60; r.frame({}); t += 1 / 60; }
    assert.ok(near >= 0.3, `the pool in the middle of the picture for ${near.toFixed(2)} s`);
    assert.ok(t <= LOOK.most + 0.1, `${t.toFixed(2)} s in all`);
    assert.ok(Math.hypot(r.p.x - at.x, r.p.y - at.y) < 8, 'he stands where he stood');
    assert.ok(Number.isFinite(eye.x));
  });
});

test('the rows: a bad second place is refused, in words', () => {
  const lay = (o: Partial<WheelRow>) => () => { const L = millToyLayout('normal'), b = L.beats.find((q) => q.wheels?.some((w) => w.id === 'cellar'))!; b.wheels = b.wheels!.map((w) => ({ ...w, ...o })); return layDirect(threadFixtureLevel(MILL_TOY), L, 'normal'); };
  assert.doesNotThrow(lay({}));
  assert.throws(lay({ then: { x: 5600, y: 1000 } }), /2\d\d\d px on from the first/);
  assert.throws(lay({ pipe: undefined, shows: undefined }), /a second place and no first/);
  assert.throws(lay({ then: { x: 4000, y: 9000 } }), /out of the world/);
});

/** a gap of 640 px, thorns' depth below it, a vine over its middle */
const gapped = (vine: boolean, o: Partial<DirectLayout> = {}, bottom = 820) => (_s: 'normal' | 'easy'): DirectLayout => ({
  width: 2300, height: 1700, spawn: { x: 200, floor: 900 }, exit: { x: 2000, floor: 900 },
  beats: [{ name: 'a gap', x0: 0, x1: 2300, floors: [{ x0: 0, x1: 600, y: 900 }, { x0: 1240, x1: 2300, y: 900 }], lianas: vine ? [{ x: 920, top: 440, bottom, free: true }] : [] }], ...o,
});
test('a free vine swings with no tempo in its level, and carries him over a gap he cannot leap', () => {
  onToy(() => {
    const r = new RealPlay(MILL_TOY, 1), v = E(r).vines.find((q) => q.x === 920)!, seen: number[] = [];
    for (let i = 0; i < 300; i++) { r.frame({}); seen.push(v.swingAngle ?? 0); }
    assert.ok(Math.max(...seen) > 0.2 && Math.min(...seen) < -0.2, `it swings ${Math.min(...seen).toFixed(2)} to ${Math.max(...seen).toFixed(2)}`);
    const run = castRun('adult', 'normal', MILL_TOY, 1, 'touch', false, true);
    assert.ok(run.pass, `over it: ${JSON.stringify(run).slice(0, 200)}`);
  }, gapped(true));
  onToy(() => assert.ok(!castRun('adult', 'normal', MILL_TOY, 1, 'touch', false, true).pass, 'without it nobody is over'), gapped(false));
});
test('a free vine too short, or in a level with a tempo, is refused in words', () => {
  const lay = (f: (s: 'normal' | 'easy') => DirectLayout) => () => layDirect(threadFixtureLevel(MILL_TOY), f('normal'), 'normal');
  assert.doesNotThrow(lay(gapped(true)));
  assert.throws(lay(gapped(true, {}, 560)), /120 px long, under the/);
  assert.throws(lay(gapped(true, { tempo: BAR_TEMPO })), /has a tempo, and every liana in it swings the bar/);
});

test('the three toys pass the level check, both settings; a bucket going by and the top of a water are no shelf he walks in under, a plain shelf there still is', () => {
  for (const [id, lay] of [...TIDE_TOYS, ...MILL_TOYS]) for (const s of ['normal', 'easy'] as const) { const v = validateStage(layDirect(threadFixtureLevel(id), lay(s), s)); assert.deepEqual(v.errors, [], `${id} ${s}`); }
  // (the same wood with no chain that runs it is a shelf like any other)
  const st = layDirect(threadFixtureLevel(MILL_TOY), millToyLayout('normal'), 'normal');
  assert.ok(validateStage({ ...st, buckets: undefined }).errors.some((e) => /walk-under slot at x=1386/.test(e)));
});
