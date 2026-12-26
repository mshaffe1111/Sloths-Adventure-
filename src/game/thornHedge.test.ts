import test from 'node:test';
import assert from 'node:assert/strict';
import { HEDGE, ThornHedge, type HedgeRow } from './thornHedge.ts';
import { HEDGE_ROW as R } from './direct/thornHedgeHarness.ts';

const DT = 1 / 30, HALF = 22, HIGH = 48;
const at = (h: ThornHedge, y = R.floor) => Math.min(h.stop(y, HALF), R.x + R.deep * R.bite[0]);
/** a hand that bites every `every` s, and goes to the roots as the eyes go red (`late` s after), or never */
function play(row: HedgeRow, o: { every: number; late: number; easy?: boolean }) {
  const h = new ThornHedge(row, o.easy); let x = row.x - HALF, t = 0, next = 0, hits = 0, was = false; const log: string[] = [];
  while (!h.through && t < 90) {
    t += DT; const m = h.step(DT); if (m) log.push(m);
    const flees = (h.mood === 'red' && h.t > o.late) || h.mood === 'out', to = flees ? row.roots[1] - 30 : at(h);
    x += Math.max(-285 * DT, Math.min(285 * DT, to - x));
    const hit = h.strikes(x, row.floor, HALF, HIGH); if (hit && !was) hits++; was = hit;
    if (!flees && t >= next && h.bite(x, row.floor, 1)) next = t + o.every;
  }
  return { h, t, hits, log };
}
test('nothing comes before the first bite, and what is bitten stays bitten', () => {
  const h = new ThornHedge(R); for (let i = 0; i < 600; i++) assert.equal(h.step(DT), null);
  assert.ok(h.bite(at(h), R.floor, 1)); assert.equal(h.bites, 1);
  for (let i = 0; i < 3000; i++) h.step(DT);
  assert.equal(h.depth.reduce((a, b) => a + b, 0), 1);
});
test('he can bite only looking at it, near it, and not faster than he chews', () => {
  const h = new ThornHedge(R), x = at(h);
  assert.equal(h.bite(x, R.floor, -1), null); assert.equal(h.bite(x - 60, R.floor, 1), null);
  assert.ok(h.bite(x, R.floor, 1)); assert.equal(h.bite(x, R.floor, 1), null);
  h.step(HEDGE.chews + 0.01); assert.ok(h.bite(x, R.floor, 1));
});
test('who goes to the roots when the eyes go red is never struck, even half a second late, and is through in three arms or four', () => {
  for (const late of [0.1, 0.3, 0.45]) { const p = play(R, { every: 0.3, late }); assert.equal(p.hits, 0, `late ${late}`); assert.ok(p.h.through); assert.ok(p.h.arms >= 2 && p.h.arms <= 4, `${p.h.arms} arms`); }
});
test('two bites deep the hedge is out of his reach, but near enough that a tap takes him in', () => {
  const h = new ThornHedge(R), x = at(h); while (h.near(x, R.floor, 1)) { h.bite(x, R.floor, 1); h.step(HEDGE.chews + 0.01); h.mood = 'still'; }
  assert.ok(h.near(x, R.floor, 1, HEDGE.steps), 'a tap still finds it'); assert.ok(h.stop(R.floor, HALF) > x + 20, 'and there is room to step in');
});
test('with red eyes no bite takes, so nobody is through quicker for never running', () => {
  const h = new ThornHedge(R); while (h.mood === 'still') { h.bite(at(h), R.floor, 1); h.step(DT); }
  const n = h.bites; while (h.shut) { assert.equal(h.bite(at(h), R.floor, 1), null); h.step(DT); }
  assert.equal(h.bites, n); assert.equal(h.mood, 'back'); assert.ok(h.bite(at(h), R.floor, 1));
  const p = play(R, { every: 0.3, late: 9 }); assert.ok(p.hits >= 3, `${p.hits} arms took the greedy one`);
});
test('who never leaves is struck by every arm', () => { const p = play(R, { every: 0.3, late: 9 }); assert.ok(p.hits >= 1 && p.hits === p.h.arms, `${p.hits} of ${p.h.arms}`); });
test('the arm comes out where he has bitten: high through a high hole, and he may stand under it', () => {
  const h = new ThornHedge(R), high = R.floor - 4 * R.bite[1];
  while (h.mood === 'still') { h.bite(at(h, high), high, 1); h.step(DT); }
  while (h.mood === 'red') h.step(DT);
  const a = h.sweep(); assert.ok(a.y1 < R.floor - HIGH, `its underside ${R.floor - a.y1} over the floor`);
  assert.ok(!h.strikes(R.x - 40, R.floor, HALF, HIGH)); assert.ok(h.strikes(R.x - 40, high, HALF, HIGH) || (h.step(0.1), h.strikes(R.x - 40, high, HALF, HIGH)));
});
test('the red light shows to the px what the arm will sweep, and never the roots', () => {
  const h = new ThornHedge(R);
  for (let i = 0; i < 2000 && !h.through; i++) { h.bite(at(h), R.floor, 1); h.step(DT); if (h.mood === 'red' || h.mood === 'out') { const s = h.sweep(), a = h.arm(); assert.ok(s.x0 > R.roots[1]); if (a) assert.ok(a.x0 >= s.x0 - 1e-6 && a.y0 === s.y0 && a.y1 === s.y1); } }
  assert.ok(h.through);
});

const floorAt = (h: ThornHedge) => at(h);
/** round two: always the low hole, or up in the high one first and down on the floor while the arm goes out over him */
function two(o: { every: number; late: number; high?: boolean; easy?: boolean }) {
  const h = new ThornHedge(R, o.easy, 2); let t = 0, next = 0, hits = 0, x = R.x - HALF, at = !!o.high, moves = 0, was = false;
  while (!h.through && t < 120) {
    t += DT; moves -= DT; h.step(DT);
    if (o.high) { const want = h.shut && h.t > o.late ? h.hole[0] < 2 : h.shut || h.mood === 'back' ? at : true; if (want !== at && moves <= 0) { at = want; moves = at ? 0.9 : 0.5; } if (moves <= 0 && t >= next) { const y = at ? R.floor - 2 * R.bite[1] : R.floor; if (h.bite(Math.min(h.stop(y, HALF), R.x + R.deep * R.bite[0]), y, 1)) next = t + o.every; } if (h.mood === 'out' && h.t < DT && (h.hole[0] >= 2) === at && moves <= 0) hits++; continue; }
    const flees = h.shut && (h.mood !== 'red' || h.t > o.late); x += Math.max(-285 * DT, Math.min(285 * DT, (flees ? R.roots[1] - 30 : floorAt(h)) - x)); const hit = h.strikes(x, R.floor, HALF, HIGH); if (hit && !was) hits++; was = hit;
    if (!flees && t >= next && h.bite(x, R.floor, 1)) next = t + o.every;
  }
  return { h, t, hits };
}
test('round two: only the hole the arm came through closes, each time by less, and at last not at all', () => {
  const h = new ThornHedge(R, false, 2), high = R.floor - 4 * R.bite[1];
  h.bite(at(h), R.floor, 1); h.step(0.2); for (let i = 0; i < 3; i++) { h.bite(at(h, high), high, 1); h.step(0.2); }
  const low = h.depth[0] + h.depth[1]; while (h.mood !== 'back') h.step(DT); while (h.mood === 'back') h.step(DT);
  assert.equal(h.depth[0] + h.depth[1], low, 'the low one stays'); assert.equal(h.depth[4] + h.depth[5], 0, 'the high one is shut'); assert.equal(h.tired, 1);
  for (let i = 1; i < HEDGE.shuts.length; i++) assert.ok(HEDGE.shuts[i] <= HEDGE.shuts[i - 1]);
});
test('round two: through with the low hole alone, quicker with one up there for his arm, and nobody who runs is struck', () => {
  const low = two({ every: 0.33, late: 0.3 }), high = two({ every: 0.33, late: 0.3, high: true }), slow = two({ every: 0.6, late: 0.7 });
  for (const p of [low, high, slow]) { assert.ok(p.h.through); assert.equal(p.hits, 0); assert.ok(p.t < 45, `${p.t}`); }
  assert.ok(high.t < low.t - 2, `${high.t.toFixed(1)} against ${low.t.toFixed(1)}`);
});
test('while the arm is out up there he may eat on below; in its own hole he may not', () => {
  const h = new ThornHedge(R, false, 2), high = R.floor - 3 * R.bite[1]; while (h.mood === 'still') { h.bite(at(h, high), high, 1); h.step(0.2); }
  assert.equal(h.bite(at(h, high), high, 1), null); assert.ok(h.bite(at(h), R.floor, 1));
});
test('a finger that was a flick after all never bit; one that is surely a tap has', () => {
  const h = new ThornHedge(R), was = JSON.stringify(h.depth); h.bite(at(h), R.floor, 1); h.step(0.1); assert.ok(h.unbite()); assert.equal(JSON.stringify(h.depth), was); assert.equal(h.bites, 0); assert.equal(h.since, 0); assert.ok(!h.unbite());
  h.step(1); h.bite(at(h), R.floor, 1); h.step(HEDGE.sure + 0.01); assert.ok(!h.unbite());
  const k = new ThornHedge(R); for (let i = 0; i < HEDGE.wakes; i++) { k.step(0.2); k.bite(at(k), R.floor, 1); } assert.equal(k.step(DT), null, 'no red eyes before it is sure'); assert.ok(k.unbite());
});
test('through round one it all closes, and round two begins; a life lost leaves the holes', () => {
  const h = new ThornHedge(R, false, 1, true); let t = 0; while (h.round === 1 && t < 60) { t += DT; h.bite(at(h), R.floor, 1); h.step(DT); }
  assert.equal(h.round, 2); assert.ok(h.depth.every((d) => d === 0));
  h.bite(at(h), R.floor, 1); const was = JSON.stringify(h.depth); h.life(); assert.equal(JSON.stringify(h.depth), was); assert.equal(h.tired, 1);
});
