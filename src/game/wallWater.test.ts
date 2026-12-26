import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { chairToy } from './direct/chairsToy.ts';
import { WALL_WATER_TOY, WATER_ROW, wallWaterLayout } from './direct/wallWaterHarness.ts';
import { layDirect } from './direct/lay.ts';
import { buildThreadFixtureStage, threadFixtureLevel } from './threadFixtureStage.ts';
import { WALL_WATER, WATER_HEARD, across, broken, loudest, wallWaterFaults, type WallWaterRow } from './wallWater.ts';
import type { Platform } from './types.ts';
import { sound } from './audio.ts';

const W: WallWaterRow = { x0: 400, x1: 500, top: 0, bottom: 1000, foot: 'pool' };
const floor = (x: number, width: number, y: number, height = 30) => ({ id: 1, x, y, width, height, type: 'solid' }) as Platform;

test('a ledge breaks the water where it stands in it, and only there; a deep floor, one beside it or one at its very foot does not', () => {
  const inIt = floor(450, 200, 600), whole = floor(380, 200, 300), beside = floor(495, 100, 500), deep = floor(400, 100, 500, 200), foot = floor(0, 900, 1000);
  assert.deepEqual(across(W, [inIt, whole, beside, deep, foot]), [inIt, whole]);
  assert.deepEqual(broken(W, inIt), { a: 450, b: 500 });
  assert.deepEqual(broken(W, whole), { a: 400, b: 500 });
});

test('it is quieter than World 4\'s falls', () => { assert.ok(WALL_WATER.speed < 150 ); });

test('what is wrong with a row is said in words, and the lay refuses it', () => {
  const world = { width: 1000, height: 1200 }, bad = (c: Partial<WallWaterRow>) => wallWaterFaults({ ...W, ...c }, world).join('; ');
  assert.equal(bad({}), '');
  assert.equal(bad({ x1: 460 }), '', 'DIRECT-72 asks for 60');
  assert.equal(bad({ x1: 700 }), '', 'and the great one, three times as wide');
  assert.match(bad({ x1: 800 }), /400 px wide/);
  assert.match(bad({ bottom: 200 }), /tall and narrow/);
  assert.match(bad({ bottom: 1300 }), /outside the world/);
  assert.match(bad({ stone: [-5, 0] }), /stone of/);
  const L = wallWaterLayout('normal');
  assert.throws(() => layDirect(threadFixtureLevel(WALL_WATER_TOY), { ...L, beats: [{ ...L.beats[0], wallWater: [{ ...W, x1: 900 }] }] }, 'normal'), /the old wall/);
});

test('it is look only: he runs and hops through it exactly as with no water there, on both settings', () => {
  const run = (s: 'normal' | 'easy', wet: boolean) => {
    const sim = chairToy(WALL_WATER_TOY, (q) => { const L = wallWaterLayout(q); return wet ? L : { ...L, beats: L.beats.map(({ wallWater: _w, ...b }) => b) }; }, s), at: number[] = [];
    sim.stand(WATER_ROW.a[0] - 80, WATER_ROW.floor);
    for (let k = 0; k < 150; k++) { sim.frame({ right: true, press: k % 40 === 10, jump: k % 40 >= 10 && k % 40 < 22 }); at.push(sim.p.x, sim.p.y, sim.p.vx, sim.p.vy, sim.p.hp); }
    return at;
  };
  for (const s of ['normal', 'easy'] as const) assert.deepEqual(run(s, true), run(s, false));
  assert.equal(buildThreadFixtureStage(threadFixtureLevel(WALL_WATER_TOY), 'normal').wallWater!.length, 3);
});

test('how it sounds: the widest near him is the one he hears, less with every step away, on its own side, and nothing far off', () => {
  const thin = { ...W, x0: 400, x1: 450 }, great = { ...W, x0: 900, x1: 1160 };
  assert.deepEqual(loudest([thin], 425, 500), { wide: 50, near: 1, side: 0 });
  assert.equal(loudest([thin, great], 700, 500)!.wide, 260);
  let was = 2; for (const x of [1160, 1400, 1700, 2000]) { const q = loudest([great], x, 500)!; assert.ok(q.near < was && q.side < 0, `${x}`); was = q.near; }
  assert.equal(loudest([thin, great], 1160 + WATER_HEARD.none, 500), null);
  assert.equal(loudest([great], 1000, 1000 + WATER_HEARD.over), null, 'a storey and more under its foot');
});
test('on the engine: said several times a second while he is by it, so it dies away by itself when the steps stop', () => {
  const said: number[] = [], was = sound.waterRuns; sound.waterRuns = (wide) => { said.push(wide); };
  try {
    const sim = chairToy(WALL_WATER_TOY, wallWaterLayout, 'normal');
    sim.stand(WATER_ROW.a[0] - 80, WATER_ROW.floor); said.length = 0;
    for (let k = 0; k < 60; k++) sim.frame({});
    assert.ok(said.length >= 10 && said.length <= 16, `${said.length} in two seconds`);
    assert.ok(said.every((w) => w > 0));
  } finally { sound.waterRuns = was; }
});
