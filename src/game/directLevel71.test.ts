/**
 * 7-1 THE OPEN DOOR, the road in gray (direct/level71.ts): what the join must keep, and that hands get through it. (DIRECT-64)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BACK_71, build71, KEEP_71, LONG_71, STARTS_71, WALL_71, Y71 } from './direct/level71.ts';
import { SEVEN } from './direct/openDoorHarness.ts';
import { NINE } from './direct/crackHarness.ts';
import { playRoad, road71, FACES } from '../../tools/difficulty/road71Hand.ts';
import { floorAt, Hand } from '../../tools/difficulty/crackHand.ts';
import type { Setting } from './direct/lay.ts';

const BOTH = ['normal', 'easy'] as const;
/** how high he gets, leaf and all (px): ENG-STEPFOOT flew it */
const UP: Record<Setting, number> = { normal: 194, easy: 214 };

test('it lays on both settings, and every place the toy page starts at stands on a floor', () => {
  for (const s of BOTH) {
    const { sim } = road71(s);
    for (const [k, at] of Object.entries(STARTS_71)) assert.ok(sim.platforms.some((q) => Math.abs(q.y - at.floor) < 2 && at.x > q.x + 10 && at.x < q.x + q.width - 10), `${s}: no floor under the start '${k}'`);
  }
});

test('what the join must keep (ENG-STEPFOOT): he starts between the petal and the toe; the stone over each gate is as wide as the gate; the hard room has its air', () => {
  assert.ok(SEVEN.spawn > SEVEN.one.petal && SEVEN.spawn < SEVEN.one.toe);
  assert.ok(Y71.top - NINE.tall >= 190 && Y71.width - (Y71.room + NINE.w) >= 160);
  const L = build71('normal'), floors = L.beats.flatMap((b) => b.floors ?? []);
  for (const f of L.beats.flatMap((b) => b.faces ?? [])) if (f.answer?.gate) {
    const { x, floor, gate, w = 36 } = f.answer, over = floors.filter((q) => q.x0 < x && q.x1 > x && Math.abs(q.y + (q.thin ?? 0) - (floor - gate)) < 2);
    assert.ok(over.some((q) => q.x1 - q.x0 === w || q.x1 - q.x0 > 200), `the gate at ${x}: the stone over it is ${over.map((q) => q.x1 - q.x0)} wide, it is ${w}`);
  }
});

test('nobody gets on to the quiet end but by the hard room: over the road and over Q\'s shelf it is higher than he jumps', () => {
  for (const s of BOTH) assert.ok(Y71.ground - Y71.last > 0 && Y71.top - KEEP_71.shelf[2] - Y71.last > UP[s] + 12, `${s}: ${Y71.top - KEEP_71.shelf[2] - Y71.last} px over the shelf`);
});

test('the wall: each step a hop, no two at once, and no way over it from the ground', () => {
  for (const s of BOTH) assert.ok(WALL_71.step < UP[s] - 40 && WALL_71.step * 2 > UP[s], s);
});

test('hands play it from the start to the door: sure, ordinary and child, both settings; no heart lost; over two minutes for who knows it', () => {
  for (const s of BOTH) for (const who of ['sure', 'ordinary', 'child'] as const) for (const seed of [1, 2, 3]) {
    const r = playRoad(s, who, seed, undefined, true);
    assert.ok(r.done, `${s} ${who} ${seed}: ended at ${r.at}`);
    assert.equal(r.hurt, 0);
    assert.ok(r.seconds > 120, `${s} ${who} ${seed}: ${r.seconds.toFixed(0)} s`);
  }
});

test('who runs past Q finds its gate shut at the end, and the last tile under his feet opens it', () => {
  for (const s of BOTH) assert.ok(playRoad(s, 'ordinary', 4, undefined, true, true).done, s);
});

test('J: an ordinary hand is late about once in two on Normal, and never late nine times; on Easy never; a hand that is late sees the gate shut before it, it does not fall', () => {
  const lost = (s: Setting) => Array.from({ length: 24 }, (_, k) => playRoad(s, 'ordinary', k + 1, undefined, true).lost);
  const n = lost('normal'), first = n.filter((q) => q > 0).length / n.length;
  assert.ok(first > 0.25 && first < 0.75, `late the first time in ${(first * 100).toFixed(0)} of 100`);
  assert.ok(Math.max(...n) <= 3, `${Math.max(...n)} times late`);
  assert.equal(Math.max(...lost('easy')), 0);
  assert.ok(LONG_71.rest.easy > LONG_71.rest.normal);
});

test('K: who waits on the tile goes down with it, holds the face down, and comes up again to where the tile is whole: never stuck', () => {
  for (const s of BOTH) {
    const v = road71(s), { sim } = v, X = Y71.k, top = Y71.top;
    Object.assign(sim.p, { x: X + BACK_71.home, y: top, vx: 0, vy: 0, grounded: true });
    const until = (pad: object, fn: () => boolean, t: number) => { for (let k = 0; k < t * 30 && !fn(); k++) sim.frame(pad); return fn(); };
    assert.ok(until({ right: true }, () => sim.p.x > X + BACK_71.tile[0] + 40, 4), 'on to the tile');
    assert.ok(until({}, () => sim.p.y > top + 100 && sim.p.grounded, 5), `${s}: he waited and it did not let him down`);
    assert.ok(until({}, () => v.face.runs[FACES.back].phase === 'rest', 5), `${s}: the tile lies on the face and its gate is shut`);
    // (round by the ledge on the left)
    assert.ok(until({ left: true }, () => sim.p.x < X + 60, 6), 'to the ledge');
    const h = new Hand(v, 0.35, 1);
    assert.ok(h.climb([floorAt(sim, X + 50, top + BACK_71.deep), floorAt(sim, X + 40, top + BACK_71.deep - BACK_71.ledge), floorAt(sim, X + 60, top)], 12), `${s}: no way up out of the pit (y ${sim.p.y.toFixed(0)})`);
    assert.ok(until({ right: true }, () => sim.p.x > X + BACK_71.home - 10, 4) && until({}, () => v.crack.runs.every((q) => q.phase !== 'down'), 3), `${s}: home, and the tile is not whole`);
  }
});
