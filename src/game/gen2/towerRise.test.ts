/**
 * R-165.663 (the lead's rulings 12-03): going down a tower, EVERY way-down trunk RISES out of the floor it passes by TOWER.rise (110 px,
 * about Pokey's height and a head), so its shape says "this tree goes on down past the floor". The floor stays whole (engine.ts: down
 * on the floor where a climbable trunk passes his feet climbs it). A way-down trunk is a climb trunk (tree_climb) whose top WAS level
 * (2 px) with wood across its x that he stands on, and which goes on down. The first one he MEETS along the route (tower.ts firstMet,
 * never the highest nor the first by x: D130) is the introduce beat, marked on the stage (gen2.tower.intro) for Dot's lesson to read.
 *   T1 every way-down trunk's top is RISE over its floor, and its foot still reaches as far down as it did (stopVines does not cut it
 *      at the floor it rises out of).
 *   T2 the other way: an up tower lays no risen trunk and no introduce (every other vine kept: the lock, lockall --check).
 *   T3 the introduce is the first way-down trunk met by route, and it is marked.
 *   T4 a risen trunk stays a Vine (tree_climb); no platform is laid for it (walledEnd reads platforms only).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import type { Platform, Vine } from '../types.ts';
import { buildGen2Stage } from './pipeline.ts';
import { firstMet, TOWER } from './tower.ts';
import { towerCfg, upKit } from './toyTower.ts';

const RISE = 110;
const SEEDS = [1, 2, 3, 4, 5, 6];
const down = (seed: number) => buildGen2Stage({ config: towerCfg('5-93', 'sprint', 'down'), kit: upKit, seed, difficulty: 'normal' });
const up = (seed: number) => buildGen2Stage({ config: towerCfg('5-93', 'sprint', 'up'), kit: upKit, seed, difficulty: 'normal' });
/** the wood across a vine's x at height y (2 px), that he stands on */
const woodAt = (ps: readonly Platform[], v: Vine, y: number) => ps.filter((p) => p.type === 'solid' && Math.abs(p.y - y) <= 2 && p.x + 6 < v.x && p.x + p.width - 6 > v.x);
/** a way-down trunk on a built stage: a climb trunk with wood he stands on across it RISE under its top (risen) or at its top (flush,
 *  the base), going on down past that wood */
function wayDown(ps: readonly Platform[], vines: readonly Vine[]): Array<{ v: Vine; floor: number; risen: boolean }> {
  const out: Array<{ v: Vine; floor: number; risen: boolean }> = [];
  for (const v of vines) {
    if (v.vineType !== 'tree_climb') continue;
    const risen = woodAt(ps, v, v.topY + RISE).length > 0 && v.bottomY > v.topY + RISE + 20;
    const flush = woodAt(ps, v, v.topY).length > 0 && v.bottomY > v.topY + 20;
    if (risen) out.push({ v, floor: v.topY + RISE, risen: true });
    else if (flush) out.push({ v, floor: v.topY, risen: false });
  }
  return out;
}

test('T1: going down, every way-down trunk rises TOWER.rise over the floor it passes, and still reaches the storey below', () => {
  assert.equal((TOWER as Record<string, unknown>).rise, RISE, 'TOWER.rise is the ruled 110 px');
  let n = 0;
  for (const seed of SEEDS) {
    const st = down(seed);
    const ways = wayDown(st.platforms, st.vines);
    assert.ok(ways.length > 0, `seed ${seed}: the down toy lays way-down trunks`);
    for (const w of ways) {
      n++;
      assert.ok(w.risen, `seed ${seed}: the trunk at x ${Math.round(w.v.x)} rises out of its floor at y ${Math.round(w.floor)} (top ${Math.round(w.v.topY)}, flush)`);
      assert.ok(w.v.bottomY > w.floor + 40, `seed ${seed}: the trunk at x ${Math.round(w.v.x)} still goes on down past its floor at y ${Math.round(w.floor)} (foot ${Math.round(w.v.bottomY)})`);
    }
  }
  assert.ok(n >= 12, `way-down trunks read: ${n}`);
});

test('T2: the other way: an up tower lays no risen trunk and no introduce (the lock proves every other vine kept: lockall --check)', () => {
  for (const seed of SEEDS) {
    const st = up(seed);
    const risen = st.vines.filter((v) => v.vineType === 'tree_climb' && woodAt(st.platforms, v, v.topY + RISE).length > 0 && v.bottomY > v.topY + RISE + 20 && woodAt(st.platforms, v, v.topY).length === 0);
    assert.deepEqual(risen.map((v) => Math.round(v.x)), [], `up seed ${seed}: no trunk rises out of a floor going up`);
    assert.equal(st.gen2.tower?.intro, undefined, `up seed ${seed}: an up tower has no climb-down introduce`);
  }
});

test('T3: the introduce is the first way-down trunk he MEETS by route (firstMet), marked on the stage', () => {
  for (const seed of SEEDS) {
    const st = down(seed);
    const ways = wayDown(st.platforms, st.vines);
    const first = firstMet(st, ways, (w) => ({ x: w.v.x, y: w.floor }));
    const intro = st.gen2.tower?.intro;
    assert.ok(intro, `seed ${seed}: the introduce is marked (gen2.tower.intro)`);
    assert.equal(intro.vine, first?.v.id, `seed ${seed}: it is the first way-down trunk met by route (x ${Math.round(first?.v.x ?? -1)}, floor ${Math.round(first?.floor ?? -1)}), not x ${intro.x}`);
    assert.equal(intro.y, Math.round(first!.floor), `seed ${seed}: its floor`);
  }
});

test('T4: a risen trunk stays a Vine (tree_climb) and no platform is laid for it', () => {
  for (const seed of SEEDS) {
    const st = down(seed);
    for (const w of wayDown(st.platforms, st.vines)) {
      assert.equal(w.v.vineType, 'tree_climb', `seed ${seed}: the trunk at x ${Math.round(w.v.x)} is a climb vine`);
      const stub = st.platforms.filter((p) => p.x <= w.v.x && p.x + p.width >= w.v.x && p.y >= w.v.topY - 2 && p.y < w.floor - 2);
      assert.deepEqual(stub.map((p) => p.id), [], `seed ${seed}: no wood stands in the trunk's risen part at x ${Math.round(w.v.x)} (${Math.round(w.v.topY)}-${Math.round(w.floor)})`);
    }
  }
});
