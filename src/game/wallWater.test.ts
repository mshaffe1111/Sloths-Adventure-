import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { chairToy } from './direct/chairsToy.ts';
import { WALL_WATER_TOY, WATER_ROW, wallWaterLayout } from './direct/wallWaterHarness.ts';
import { layDirect } from './direct/lay.ts';
import { buildThreadFixtureStage, threadFixtureLevel } from './threadFixtureStage.ts';
import { WALL_WATER, across, broken, wallWaterFaults, type WallWaterRow } from './wallWater.ts';
import type { Platform } from './types.ts';

const W: WallWaterRow = { x0: 400, x1: 500, top: 0, bottom: 1000, foot: 'pool' };
const floor = (x: number, width: number, y: number, height = 30) => ({ id: 1, x, y, width, height, type: 'solid' }) as Platform;

test('a ledge breaks the water where it stands in it, and only there; a deep floor, one beside it or one at its very foot does not', () => {
  const inIt = floor(450, 200, 600), whole = floor(380, 200, 300), beside = floor(495, 100, 500), deep = floor(400, 100, 500, 200), foot = floor(0, 900, 1000);
  assert.deepEqual(across(W, [inIt, whole, beside, deep, foot]), [inIt, whole]);
  assert.deepEqual(broken(W, inIt), { a: 450, b: 500 });
  assert.deepEqual(broken(W, whole), { a: 400, b: 500 });
});

test('it is quieter than World 4\'s falls', () => { assert.ok(WALL_WATER.speed < 150 && WALL_WATER.run < 200 ); });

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
