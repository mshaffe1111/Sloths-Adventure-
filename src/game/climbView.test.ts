import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CLIMB_THREE, climbPlaces, climbToyLayout } from './direct/climbStonesHarness.ts';
import { SNEEZE_TOY, sneezePlaces, sneezeToyLayout } from './direct/sneezeHarness.ts';
import { validateStage, walkUnderSlots } from './levelCheck.ts';
import { LEVEL_72 } from './direct/level72.ts';
import { generateAllLevels } from './worldsData.ts';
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

/** 7-2 in its own place in the world, as the check sees it (its stones at all their places) */
const seen72 = (s: 'normal' | 'easy') => climbView(layDirect({ ...generateAllLevels().find((l) => l.id === '7-2')! } as never, LEVEL_72.layouts[0][s], s));
const joints = (st: object): string[] => walkUnderSlots(st as never).map((t) => /at x=(\d+).* y(\d+), the next/.exec(t)!.slice(1).join(' '));
test('a stone that leaves by itself is no ledge he walks in under: 7-2, where a hold always comes to him again (off72.ts, 294 times off on purpose); still ledges in the same places are named, every one', () => {
  for (const s of ['normal', 'easy'] as const) {
    const st = seen72(s);
    assert.deepEqual(joints(st), [], s);
    const still = joints({ ...st, platforms: st.platforms.map((p) => ({ ...p, leaves: undefined })) });
    assert.ok(still.length >= 6, `${s}: ${still.join(', ')}`);
  }
});
test('and only where a hold does come: two stones side by side over a floor, a place of theirs within a flick over it, or not; a wrong one that stays home is none; nor is a floor he never comes to', () => {
  const P = (id: number, x0: number, x1: number, y: number, more: object = {}, height = 26) => ({ id, x: x0, y, width: x1 - x0, height, type: 'solid', ...more }), stone = { leaves: true };
  const n = (...more: object[]) => joints({ config: { id: 'toy', worldIndex: 7 }, direct: true, platforms: [P(1, 400, 484, 1000, stone), P(2, 488, 572, 918, stone), P(5, 300, 384, 1120, stone), ...more] }).length;
  const floor = (y: number) => P(3, 200, 900, y, {}, 200);
  assert.equal(n(floor(1300), P(4, 500, 584, 1210, stone)), 0, 'its place 90 over the floor');
  assert.equal(n(floor(1300), P(4, 500, 584, 1200, stone)), 1, '100 over it: more than a flick');
  assert.equal(n(floor(1300)), 1, 'none over it');
  assert.equal(n(floor(1300), P(4, 500, 584, 1210, { leaves: 'home' })), 1, 'one that stays home');
  assert.equal(n(P(4, 500, 584, 1210, stone)), 1, 'no floor that stays');
  assert.equal(n(floor(1300), P(4, 700, 784, 1210, stone)), 0, 'at the other side of the shaft: he walks there');
  assert.equal(n(floor(1300), P(4, 500, 584, 1216, stone)), 1, 'from the place he falls onto the next one is 96 up');
});
