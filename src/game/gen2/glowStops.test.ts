/**
 * R-165.615: the time model counts the glowworms' dark. A rim in the dark whose landing's light sleeps is a stop: he brakes, stands
 * until the light wakes (dark.ts litAfter: zones.ts GLOW_STILL plus the wake's travel at GLOW_REACH.speed, the engine's glowWake), and
 * starts again, once per drop on his way (the tower's route). Without it a down tower in the glow dark (3-1) read short, grew, and piled the growth on its signature (KIT-W3a-t).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gen2Model, glowStops } from './pipeline.ts';
import { darkRims, litAfter } from './dark.ts';
import { GLOW_REACH, GLOW_STILL, type Zone } from '../zones.ts';
import { PHYS } from '../physics.ts';
import { MODEL_FAST, MODEL_TYPICAL, walkSpeed } from '../stageTime.ts';
import type { Platform } from '../types.ts';

const ledge = (x: number, y: number, width: number) => ({ x, y, width, height: 40, type: 'solid' }) as unknown as Platform;
/** a ledge whose right rim drops onto a long floor, in a glow dark; its landing's light asleep or awake */
function toy(sleep: boolean, kind: string = 'dark') {
  const platforms = [ledge(0, 300, 400), ledge(200, 520, 800)];
  const zone = { kind, x0: -100, x1: 1100, top: 0, bottom: 800, baseY: 800, dir: 1, period: 1, warn: 0, active: 1, lights: [{ x: 470, y: 430, r: 190, sleep, id: 1 }] };
  // (his way down: the tower's route, one drop off the ledge's rim onto the floor; gen2/tower.ts routeOf's shape)
  const route = { flow: 'down', legs: [{ entry: { x: 20, y: 300 }, exit: { x: 600, y: 520 } }], spawn: { x: 20, y: 300 }, exit: { x: 990, y: 520 }, walk: 970, length: 1200 };
  return { gen2: { tower: { route } }, config: { objectiveType: 'sprint' }, platforms, zones: [zone as unknown as Zone], vines: [], ropes: [], enemies: [], collectibles: [], checkpoints: [], trees: [], spawnX: 20, spawnY: 260, exitTotemX: 990, exitTotemY: 480 };
}

test('a sleeping glow rim costs the engine-derived wake: brake + GLOW_STILL + the wake travel, in typical and fast alike', () => {
  const st = toy(true);
  const rims = darkRims(st).filter((r) => r.light);
  assert.equal(rims.length, 1, 'the toy has one dark rim with a light');
  const r = rims[0];
  assert.equal(litAfter(r.light!, r.x, r.y, r.dir), GLOW_STILL + Math.max(0, (r.light!.x - r.x) * r.dir) / GLOW_REACH.speed);
  for (const P of [MODEL_TYPICAL, MODEL_FAST]) {
    const v = walkSpeed(P);
    const want = v / (2 * PHYS.groundDec) + v / (2 * PHYS.groundAcc) + litAfter(r.light!, r.x, r.y, r.dir);
    assert.ok(Math.abs(glowStops(st, P) - want) < 1e-9, `${glowStops(st, P)} vs ${want}`);
    assert.ok(glowStops(st, P) > GLOW_STILL);
  }
});

test('no sleeping light, no stop: an awake light, the fireflies-style dark and a stage with no dark cost 0', () => {
  assert.equal(glowStops(toy(false), MODEL_TYPICAL), 0);
  assert.equal(glowStops({ ...toy(true), zones: [] }, MODEL_TYPICAL), 0);
  assert.equal(glowStops(toy(true, 'spore'), MODEL_TYPICAL), 0);
  // (no route, no drop on his way: a run in the glow dark is not counted yet, R-165.615's named next step)
  assert.equal(glowStops({ ...toy(true), gen2: {} } as never, MODEL_TYPICAL), 0);
});

test('gen2Model carries the stops: the same stage reads longer by exactly glowStops when its light sleeps', () => {
  for (const P of [MODEL_TYPICAL, MODEL_FAST]) {
    const asleep = gen2Model(toy(true) as never, P);
    const awake = gen2Model(toy(false) as never, P);
    assert.ok(Math.abs(asleep - awake - glowStops(toy(true), P)) < 1e-9, `asleep ${asleep} awake ${awake}`);
    assert.ok(asleep - awake > GLOW_STILL, 'the plant: without the stop the two read the same');
  }
});
