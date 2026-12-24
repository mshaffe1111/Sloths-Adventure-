import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CLIMB_THREE, climbPlaces, climbToyLayout } from './direct/climbStonesHarness.ts';
import { SNEEZE_TOY, sneezePlaces, sneezeToyLayout } from './direct/sneezeHarness.ts';
import { validateStage, walkUnderSlotsAll } from './levelCheck.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { climbView, throwReach } from './climbView.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { DirectLayout } from './direct/lay.ts';

const lay = (id: string, L: DirectLayout) => layDirect(threadFixtureLevel(id), L, 'normal');
const noWay = (id: string, L: DirectLayout) => validateStage(lay(id, L)).errors.filter((e) => /reach|unreach|exit|way/i.test(e));

test('the check climbs a shaft by the stones alone, no plain ledge in it; take a stone away and it says there is no way', () => {
  const L = climbToyLayout('normal', 'three'), plain = climbPlaces('three').plain, b = L.beats[0];
  const bare: DirectLayout = { ...L, beats: [{ ...b, floors: b.floors!.filter((f) => !plain.some((p) => p.y === f.y && Math.abs((f.x0 + f.x1) / 2 - p.x) < 1)) }] };
  assert.deepEqual(noWay(CLIMB_THREE, bare), []);
  const { climbStones: rows, ...rest } = bare.beats[0];
  assert.ok(noWay(CLIMB_THREE, { ...bare, beats: [rest] }).length > 0, 'without them it cannot be climbed');
  assert.ok(noWay(CLIMB_THREE, { ...bare, beats: [{ ...rest, climbStones: [{ ...rows![0], stones: rows![0].stones.slice(0, 1) }] }] }).length > 0, 'nor by one of the three: its places are two hops apart and more');
});

test('walking off a stone\'s place is no walk-under slot; the same two ledges as plain floors are, and so is a plain floor beside a stone', () => {
  const slots = (climb: readonly number[]) => {
    const P = [[0, 100, 900], [100, 200, 820], [0, 1000, 2000]].map(([x0, x1, y], i) => ({ id: i + 1, x: x0, y, width: x1 - x0, height: 26, type: 'solid', ...(climb.includes(i + 1) ? { climbPlace: true } : {}) }));
    return walkUnderSlotsAll({ config: { id: 'toy', worldIndex: 7 }, direct: true, platforms: P } as unknown as GeneratedStage).length;
  };
  assert.deepEqual([slots([]), slots([2]), slots([1]), slots([1, 2])], [1, 1, 0, 0]);
});

test('the check is thrown up by a sneeze as far as its row says and no further; without the noses there is no way', () => {
  const L = sneezeToyLayout('normal'), b = L.beats[0];
  assert.deepEqual(noWay(SNEEZE_TOY, L), []);
  const { noses: _n, ...rest } = b;
  assert.ok(noWay(SNEEZE_TOY, { ...L, beats: [rest] }).length > 0);
  // (a sneeze that is worth less than the storey's height, with a ledge to come down on under the floor it does not reach)
  const P = sneezePlaces(), weak = { ...P.noses[1], rise: 430 }, ledge = { x0: weak.x - 60, x1: weak.x + 60, y: weak.y - 220, style: 'moss_stone' as const, thin: 22 };
  assert.ok(noWay(SNEEZE_TOY, { ...L, beats: [{ ...b, floors: [...b.floors!, ledge], noses: [P.noses[0], weak, P.noses[2]] }] }).length > 0);
});

test('what it credits a throw with is never more than the engine flies: thumb held all the way, on both settings', () => {
  const P = sneezePlaces();
  for (const s of ['normal', 'easy'] as const) for (const i of [0, 1, 2]) {
    const sim = chairToy(SNEEZE_TOY, sneezeToyLayout, s), n = P.noses[i], at: Array<[number, number, number]> = [];
    sim.stand(n.x, n.y); sim.frame({}); sim.frame({});
    while (sim.p.grounded) sim.frame({});
    // (no walls to stop him: his x is his speed summed)
    for (let k = 0, x = 0; k < 60; k++) { sim.frame({ right: true }); x += Math.max(0, sim.p.vx) / 30; at.push([n.y - sim.p.y, x, sim.p.vy]); if (sim.p.grounded || sim.p.x > 636) break; }
    for (const [up, x, vy] of at) if (vy > 0 && up > 0) assert.ok(throwReach(n.rise, up) <= x + 12, `${s} nose ${i + 1} at ${Math.round(up)} up: credited ${Math.round(throwReach(n.rise, up))}, flown ${Math.round(x)}`);
  }
  assert.deepEqual([throwReach(420, 415), throwReach(420, 600)], [-1, -1]);
});

test('a stage with neither is handed back untouched', () => { const s = { platforms: [] }; assert.equal(climbView(s), s); });
