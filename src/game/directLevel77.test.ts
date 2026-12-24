/** 7-7 WHOLE, IN GRAY (DIRECT-62; level77.ts, toy 7-57): the rooms are the ones ENG-W6HERD's hand and DIRECT-54's solver proved, one behind the other in the ruled order, and the whole is walked in one go */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { layRoom, type BrinkRoom } from './direct/brinkLay.ts';
import { HEAVY_ROOMS, HEAVY_TOY, heavyLayout, isRest, LINES_77, PETALS_77, thornGateSpot } from './direct/level77.ts';
import { GameEngine } from './engine.ts';
import { groundIn } from './protoArt.ts';
import { climbLook } from './climbStone.ts';
import { chairToy } from './direct/chairsToy.ts';
import { grayLook } from './pieces/grayPiece.ts';
import type { RollerPiece } from './pieces/rollerPiece.ts';
import { pushed, type Lain } from '../../tools/difficulty/brinkMap.ts';
import { playHeavy } from '../../tools/difficulty/heavyHand.ts';

const rows = heavyLayout('normal').beats.flatMap((b) => b.rollers ?? []);
/** a room's stones, hollow, wall and vines, from its own left end */
const own = (r: (typeof rows)[number]) => { const x = r.edges!.bounds[0], v = (r.edges!.vines ?? []).map((q) => ({ ...q, x: Math.round(q.x - x) })), s = r.edges!.slope; return JSON.stringify([r.stones.map((q) => ({ ...q, x: q.x - x })), r.hollow && r.hollow.x - x, r.gate && r.gate.x - x, r.edges!.bounds[1] - x, r.edges!.keeps, r.edges!.next, v, s && [s.x0 - x, s.x1 - x]]); };

test('the great hand and its rooms in the ruled order, each the proved one, moved along and nothing else; the rest and its flag before the judged one', () => {
  assert.deepEqual(HEAVY_ROOMS.map((q) => q.n), ['hand', '1', '2', '3', '4', 'rest', '6', 'arms']);
  HEAVY_ROOMS.forEach((q, i) => assert.equal(own(rows[i]), own(layRoom(q, 500, 1000).rollers[0]), `room ${q.n}`));
  const rest = HEAVY_ROOMS.findIndex(isRest), L = heavyLayout('normal'), flags = L.beats.flatMap((b) => b.flags ?? []).map((f) => f.x), door = (n: string) => rows[HEAVY_ROOMS.findIndex((q) => q.n === n)].edges!.bounds;
  assert.ok(flags.some((x) => x > rows[rest].edges!.bounds[1] + 60 && x < rows[rest + 1].edges!.bounds[0] - 60), 'one at the rest');
  // (the lead's rule: a lost life never costs more than some 30 s. After every second room, on the slope's top, behind its wall)
  assert.ok(flags.some((x) => x > door('1')[1] && x < door('2')[0] - 90) && flags.some((x) => x > door('3')[1] && x < door('4')[0] - 90) && flags.some((x) => x > door('arms')[1] + 86 && x < door('arms')[1] + 90));
  [0, ...flags].forEach((x, k, all) => { if (k) assert.ok(x - all[k - 1] > 0 && x - all[k - 1] < 2300, `${x - all[k - 1]} px between two flags`); }); assert.ok(L.exit!.x - flags.at(-1)! < 2000 && flags.every((x) => Math.abs(x - thornGateSpot().x) >= 200));
});

test('room 1: he comes up behind the little one the way he walks, so the push that offers itself is the wrong edge', () => {
  const q = HEAVY_ROOMS[1], vine = q.vines![0][0], little = q.stones[0].mid;
  assert.ok(vine < little && q.hollow![0] < little, 'up on the left of it, and the hollow lies left too');
  assert.ok(!q.keeps!.includes('L600,0'), 'off the right edge it can never be done any more: it laughs');
});

test('room 4, the little one runs: over either edge of either ledge he is on his way home, on Normal and on Easy, one lean a floor; and leaned the wrong way on the ground the wall turns him round: nothing in the room can be wrong', () => {
  const q = HEAVY_ROOMS.find((r) => r.n === '4')!; assert.ok(q.runs);
  const go = (at: Lain[], n: number): void => { if (n > 4) assert.fail('no way home'); for (const d of [-1, 1] as const) { const k = pushed(q as BrinkRoom, at, 0, d)!; assert.ok(k && !k.undone, `from ${at[0].mid},${at[0].up} to the ${d < 0 ? 'left' : 'right'}: it laughs`); if (!k.won) go(k.stones, n + 1); } };
  go(q.stones.map((s) => ({ mid: s.mid, up: s.up, size: s.size })), 0);
});

for (const s of ['normal', 'easy'] as const) test(`${s}: room 4 played by its other edges, on the road itself: left off the middle ledge, and right off the top; home both ways, and nobody laughs`, () => {
  const i = HEAVY_ROOMS.findIndex((r) => r.n === '4');
  for (const [name, leans] of [['left off the middle', [[490, 480, -1], [330, 240, -1], [170, 0, -1]]], ['right off the top', [[390, 480, 1], [650, 0, -1]]]] as Array<[string, number[][]]>) {
    const sim = chairToy(HEAVY_TOY, (z) => heavyLayout(z), s), p = sim.p, w = (sim.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'roller') as unknown as RollerPiece, X = w.rows[i].edges!.bounds[0], F = w.rows[i].edges!.base, r = w.stones.find((q) => q.row === i)!.r;
    for (const [x, up, d] of leans) {
      Object.assign(p, { x: X + x, y: F - up, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false });
      let k = 0; for (; k < 150 && r.phase !== 'roll'; k++) sim.frame(d > 0 ? { right: true } : { left: true });
      assert.ok(k < 150, `${name}: it does not move from ${x},${up}`); for (k = 0; k < 270 && r.phase !== 'sleep' && r.phase !== 'in'; k++) sim.frame({});
    }
    assert.equal(r.phase, 'in', `${name}: at ${Math.round(r.x - X)}`); assert.equal(w.log.filter((q) => q.what === 'laugh').length, 0, name);
  }
});

for (const s of ['normal', 'easy'] as const) test(`${s}: room 4: nothing Pokey does with his feet or his hands can hold the little one: standing in his way, leaning on him, backing off before him, standing under the edge he comes to; always home, no hop asked (they waited for each other for ever: ENG-BOTS2, 12-23)`, () => {
  const i = HEAVY_ROOMS.findIndex((r) => r.n === '4'), held: string[] = [];
  // (where Pokey leans, up, which way; then he is set down there, or stays where he is; then all he does is this)
  const leans = [['on the ground to the right', 550, 0, 1], ['off the top to the left', 490, 480, -1], ['off the top to the right', 390, 480, 1], ['off the middle to the right', 230, 240, 1], ['off the middle to the left', 330, 240, -1]] as Array<[string, number, number, 1 | -1]>;
  const does: Array<[string, object | ((dx: number) => object)]> = [['stands', {}], ['holds right', { right: true }], ['holds left', { left: true }], ['leans on him', (dx) => (dx > 0 ? { right: true } : { left: true })], ['backs off', (dx) => (dx > 0 ? { left: true } : { right: true })]];
  for (const [name, x, up, d] of leans) for (const to of [null, 60, 100, 140, 180, 260, 300, 340, 380, 440, 500, 560, 580, 600, 620, 650, 680]) for (const [what, pad] of does) {
    if (to !== null && what !== 'stands' && what !== 'leans on him') continue;
    const sim = chairToy(HEAVY_TOY, (z) => heavyLayout(z), s), p = sim.p, w = (sim.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'roller') as unknown as RollerPiece, X = w.rows[i].edges!.bounds[0], F = w.rows[i].edges!.base, r = w.stones.find((q) => q.row === i)!.r;
    if (name === 'on the ground to the right') Object.assign(r, { x: X + 600 - 26, y: F - 52 }); else if (up === 240) Object.assign(r, { x: X + 280 - 26, y: F - 240 - 52 });
    const put = (px: number, u: number) => Object.assign(p, { x: X + px, y: F - u, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false });
    put(x, up); let k = 0; for (; k < 150 && r.phase !== 'roll'; k++) sim.frame(d > 0 ? { right: true } : { left: true });
    assert.ok(k < 150, `${name}: it does not move`);
    if (to !== null) put(to, 0);
    // (one lean a floor: where he comes to lie and sleep he is not held, he is asleep)
    for (k = 0; k < 30 * 30 && r.phase !== 'sleep' && r.phase !== 'in'; k++) sim.frame(typeof pad === 'function' ? pad(r.x + 26 - p.x) : pad);
    if (k >= 30 * 30) held.push(`${name}, Pokey ${to === null ? 'where he was' : `at ${to}`}, ${what}: after 30 s he is at ${Math.round(r.x + 26 - X)}, ${Math.round(F - r.y - 52)} up, ${r.phase}`);
    assert.equal(w.log.filter((q) => q.what === 'laugh').length, 0, `${name}, ${to}, ${what}: it laughs`);
  }
  assert.deepEqual(held, []);
});

test('the great hand: one lean, off the fingers and home; from wherever it lies on the hand it can still be done, so it never laughs there', () => {
  const [q] = HEAVY_ROOMS, stones = q.stones.map((s) => ({ mid: s.mid, up: s.up, size: s.size }));
  assert.ok(!q.keeps && q.way!.length === 1);
  for (let mid = 40; mid < 400; mid += 80) { let at: Lain[] = stones.map((s) => ({ ...s, mid })), n = 0; for (; n < 6; n++) { const k = pushed(q as BrinkRoom, at, 0, 1)!; assert.ok(k && !k.undone, `from ${mid}`); if (k.won) break; at = k.stones; } assert.ok(n < 6, `from ${mid} it gets home`); }
});

for (const s of ['normal', 'easy'] as const) test(`${s}: NOBODY LEAPS A WALL: from every ledge of every room, a run, a jump, a second one and the leaf, at twenty timings; he stays in it till it is done (at 290 px every room could be skipped, 12-23)`, () => {
  HEAVY_ROOMS.forEach((q, i) => {
    if (isRest(q)) return;
    const sim = chairToy(HEAVY_TOY, (z) => heavyLayout(z), s), p = sim.p, w = (sim.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'roller') as unknown as RollerPiece, X = w.rows[i].edges!.bounds[0], F = w.rows[i].edges!.base;
    for (const [a, b, up] of q.floors.filter((f) => f[2] >= 0)) for (const back of [10, 40, 80, 140]) for (const second of [6, 9, 12, 16, 22]) {
      if (b - back < a + 20) continue;
      Object.assign(p, { x: Math.max(X + a + 20, X + b - back - 90), y: F - up, vx: 285, vy: 0, grounded: true, climbing: false, hanging: false });
      for (let n = 0, k = -1; n < 200; n++) {
        if (k < 0 && p.x > X + b - back) k = 0;
        sim.frame({ right: true, ...(k >= 0 ? { jump: k !== second - 1, press: k === 0 || k === second } : {}) }); if (k >= 0) k++;
        if (w.ways[i].k >= 1) return; // (the stone he ran into went home: the room is done)
        assert.ok(p.x < X + q.w + 60, `room ${q.n}: over the wall from the floor at ${up}`);
        if (k > 20 && p.grounded) break;
      }
    }
  });
});

test('the rest: the bear on its shelf is out of reach from the ground, both settings, and his for the leaning', () => {
  const i = HEAVY_ROOMS.findIndex(isRest);
  for (const s of ['normal', 'easy'] as const) {
    const sim = chairToy(HEAVY_TOY, (z) => heavyLayout(z), s), p = sim.p, w = (sim.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'roller') as unknown as RollerPiece, X = w.rows[i].edges!.bounds[0], F = w.rows[i].edges!.base;
    for (const from of [700, 670, 530, 510, 480, 440, 380]) for (const second of [7, 9, 11, 13, 15, 18]) {
      Object.assign(p, { x: X + from, y: F, vx: 0, vy: 0, grounded: true }); for (let k = 0; k < 4; k++) sim.frame({});
      for (let k = 0; k < 80; k++) { sim.frame({ jump: k !== second - 1, press: k === 0 || k === second, ...(k > second - 3 ? (from < 600 ? { right: p.x < X + 600 } : { left: p.x > X + 600 }) : {}) }); if (k > 20 && p.grounded) break; }
      assert.ok(p.y > F - 100, `${s}: from ${from}, the second jump after ${second}: he stands ${Math.round(F - p.y)} up`);
    }
    const q = playHeavy(s, 'ordinary', 2, true); assert.ok(q.done && q.bear, `${s}: ${q.log.join(' | ')}`);
    // (nor from the ledges before and behind it, their walls down: a run off the end, a second jump at any moment, the leaf after it; from a vine's top too)
    for (const [n, x, up, d] of [['4', 560, 480, 1], ['4', 360, 564, 1], ['6', 160, 240, -1], ['6', 420, 324, -1]] as const) for (const back of [4, 20]) for (const second of [6, 10, 14, 18, 22, 26, 30]) for (const hold of [true, false]) {
      const far = chairToy(HEAVY_TOY, (z) => heavyLayout(z), s), h = far.p, W = (far.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'roller') as unknown as RollerPiece, row = HEAVY_ROOMS.findIndex((k) => k.n === n), g = far.e.platforms.find((k: { id: number }) => k.id === W.rows[4].gateId)!;
      W.ways[4].k = 1; g.broken = true; g.y += g.height - 1; g.height = 1; Object.assign(h, { x: W.rows[row].edges!.bounds[0] + x - d * back, y: W.rows[row].edges!.base - up, vx: 285 * d, vy: 0, grounded: true });
      for (let k = 0; k < 160; k++) { far.frame({ ...(d > 0 ? { right: true } : { left: true }), jump: hold ? k !== second - 1 : k < 5 || (k >= second && k < second + 40), press: k === 0 || k === second }); assert.ok(!(h.grounded && Math.abs(h.y - F + 230) < 3 && Math.abs(h.x - X - 600) < 70), `${s}: from room ${n}'s ledge, ${up} up, the second jump after ${second}: he is on the shelf`); if (h.grounded && k > 20 && h.y > F - 100) break; }
    }
  }
});

test('the ground runs on from door to door: no step in it higher than one hop', () => {
  const L = heavyLayout('normal'), top = (x: number) => Math.min(...L.beats.flatMap((b) => b.floors ?? []).filter((f) => !f.thin && x >= f.x0 && x < f.x1).map((f) => f.y));
  for (let i = 0; i + 1 < rows.length; i++) for (let x = rows[i].edges!.bounds[1]; x < rows[i + 1].edges!.bounds[0]; x += 10) {
    assert.ok(Number.isFinite(top(x)), `no ground at x ${x}`);
    assert.ok(Math.abs(top(x + 10) - top(x)) <= 80, `a step of ${Math.abs(top(x + 10) - top(x))} px at x ${x}`);
  }
});

test('a hand that knows the way walks the whole of it, from any room too, and nothing hurts him', () => {
  for (const s of ['normal', 'easy'] as const) { const q = playHeavy(s, 'child', 1); assert.ok(q.done, `${s}: ${q.log.join(' | ')}`); assert.equal(q.laughs, 0); assert.ok(q.seconds > 120, `${q.seconds} s`); }
  HEAVY_ROOMS.forEach((_, i) => { const L = heavyLayout('normal', i); assert.ok(L.spawn.x < rows[i].edges!.bounds[0] && L.spawn.x > (rows[i - 1]?.edges!.bounds[1] ?? 0), `from room ${i}`); });
});

test('the slope: the place he has to stand, and the hollow before it, are in the clear part of the screen from the push till it lies still, wherever he is: not under the buttons, not at the edge; and so is the little one as he misses it (READ-1, 12-23)', () => {
  const i = HEAVY_ROOMS.findIndex((r) => r.n === 'arms'), bad = new Set<string>();
  for (const [w, h] of [[390, 844], [360, 640], [844, 390], [740, 360], [667, 375]]) for (const s of ['normal', 'easy'] as const) for (const what of ['stays', 'runs down', 'stops half way'] as const) {
    const sim = chairToy(HEAVY_TOY, (z) => heavyLayout(z), s), p = sim.p, W = (sim.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'roller') as unknown as RollerPiece, E = W.rows[i].edges!, X = E.bounds[0], r = W.stones.find((q) => q.row === i)!.r, hx = W.rows[i].hollow!.x;
    const e = sim.e as unknown as { updateCamera(): void; viewCssW: number; viewCssH: number; introT: number; zoom: number; applyZoom(): void; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number } }, c = e.camera;
    e.updateCamera = (GameEngine.prototype as unknown as { updateCamera(): void }).updateCamera.bind(e); e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom();
    Object.assign(p, { x: X + 60, y: E.base - 160, vx: 0, vy: 0, grounded: true }); for (let k = 0; k < 60; k++) sim.frame({});
    let k = 0; for (; k < 200 && !r.loose; k++) sim.frame({ right: true }); assert.ok(r.loose);
    // (the buttons, PadController.tsx: three in the corner, this far from the edges)
    const b = Math.max(54, Math.min(80, h * 0.15)), clear = (x0: number, x1: number, up: number) => { const l = (x0 - c.x) * e.zoom, q = (x1 - c.x) * e.zoom, foot = (E.base - up - c.y) * e.zoom; return l > 8 && q < w - 8 && foot < h - 8 && !(q > w - 12 - b * 2.55 && foot > h - 12 - b * 2.45); };
    for (k = 0; k < 30 * 6 && r.phase !== 'laugh' && r.phase !== 'in'; k++) {
      const x = p.x - X, go = what === 'runs down' ? x < 830 : what === 'stops half way' ? x < 480 : false;
      sim.frame(go ? { right: true, ...(k > 8 && k < 24 ? { jump: true, press: k === 9 } : {}) } : {});
      if (k < 20) continue; // (it opens out)
      if (!clear(hx - 26, hx + 72, 0)) bad.add(`${w} by ${h}, ${s}, he ${what}: the place to stand is out of it`);
      if (r.x > hx && !clear(r.x, r.x + 52, 0)) bad.add(`${w} by ${h}, ${s}, he ${what}: it rolls by out of sight`);
      const px = (p.x - c.x) * e.zoom; if (px < 8 || px > w - 8) bad.add(`${w} by ${h}, ${s}, he ${what}: Pokey is out of it`);
    }
  }
  assert.deepEqual([...bad], []);
});

test("the Thorn Gate's place: ground of its own, no room's, no flag by it; nobody on the way comes near it, and no leap from under it, both settings", () => {
  const g = thornGateSpot(), touch = (p: { x: number; y: number }) => Math.hypot(p.x - g.x, p.y - 20 - (g.floor - 40));
  for (const s of ['normal', 'easy'] as const) {
    const L = heavyLayout(s), under = L.beats.flatMap((b) => b.floors ?? []).filter((f) => Math.abs(f.y - g.floor) < 1 && f.x0 <= g.x - 60 && f.x1 >= g.x + 60);
    assert.equal(under.length, 1); assert.ok(!L.beats.flatMap((b) => b.flags ?? []).some((f) => Math.abs(f.x - g.x) < 200)); assert.ok(!rows.some((r) => g.x > r.edges!.bounds[0] - 200 && g.x < r.edges!.bounds[1] + 60), 'in no room');
    let near = Infinity;
    for (const who of ['sure', 'ordinary', 'child'] as const) for (const seed of [1, 2]) { const q = playHeavy(s, who, seed, true, (p) => { near = Math.min(near, touch(p)); }); assert.ok(q.done); }
    assert.ok(near > 150, `${s}: a hand on the way comes to ${near.toFixed(0)} px of it`);
    // (a thumb that jumps for joy under it: a run, a jump, a second one at any moment. He is taken in at 46 px)
    let leap = Infinity;
    for (let x = g.x - 260; x <= g.x + 60; x += 20) for (const second of [6, 9, 12, 16, 20]) for (const run of [{}, { right: true }, { left: true }]) {
      const sim = chairToy(HEAVY_TOY, (z) => heavyLayout(z), s), p = sim.p; Object.assign(p, { x, y: 1000, vx: 'right' in run ? 285 : 'left' in run ? -285 : 0, vy: 0, grounded: true });
      for (let k = 0; k < 50; k++) { sim.frame({ ...run, jump: k !== second - 1, press: k === 0 || k === second }); if (!p.climbing) leap = Math.min(leap, touch(p)); }
    }
    assert.ok(leap > 60, `${s}: a leap from under it comes to ${leap.toFixed(0)} px`);
  }
});

test("the Thorn Gate's climb: a jump up into the vine, up it, off to the left and a few steps: an ordinary thumb is there, both settings; and from up there nobody gets over a wall", () => {
  const g = thornGateSpot();
  for (const s of ['normal', 'easy'] as const) for (const from of [-40, -20, 0, 20]) {
    const sim = chairToy(HEAVY_TOY, (z) => heavyLayout(z), s), p = sim.p, vine = (sim.e as unknown as { currentStage: { vines: Array<{ x: number; topY: number }> } }).currentStage.vines.find((v) => Math.abs(v.x - g.x - 109) < 2)!;
    Object.assign(p, { x: vine.x + from, y: 1000, vx: 0, vy: 0, grounded: true });
    let k = 0; for (; k < 90 && !p.climbing; k++) sim.frame({ up: true, jump: k < 12, press: k === 0, ...(from < -4 ? { right: p.x < vine.x - 3 } : from > 4 ? { left: p.x > vine.x + 3 } : {}) });
    assert.ok(p.climbing, `${s}, from ${from}: he does not catch the vine`);
    for (k = 0; k < 150 && p.climbing && p.y > g.floor + 4; k++) sim.frame({ up: true });
    // (a flick to the side; he lets go over the ledge, comes down, and walks)
    const there = () => Math.hypot(p.x - g.x, p.y - 20 - (g.floor - 40)) <= 46;
    sim.frame({ left: true, press: true, jump: true }); for (k = 0; k < 60 && !p.grounded && !there(); k++) sim.frame({ jump: k < 6, ...(p.x > g.x + 50 ? { left: true } : {}) });
    assert.ok(there() || Math.abs(p.y - g.floor) < 2, `${s}, from ${from}: he comes down at ${Math.round(p.x - g.x)}, ${Math.round(g.floor - p.y)} over its floor`);
    for (k = 0; k < 60 && !there(); k++) sim.frame(p.x > g.x ? { left: true } : { right: true });
    assert.ok(Math.hypot(p.x - g.x, p.y - 20 - (g.floor - 40)) <= 46, `${s}, from ${from}: he is at ${Math.round(p.x - g.x)}, ${Math.round(g.floor - p.y)} over its floor`);
    const far = chairToy(HEAVY_TOY, (z) => heavyLayout(z), s), q = far.p, end = rows[HEAVY_ROOMS.findIndex((r) => r.n === '2')].edges!.bounds[1];
    for (const second of [8, 12, 16, 22]) { Object.assign(q, { x: g.x + 40, y: g.floor, vx: 285, vy: 0, grounded: true }); for (let n = 0; n < 200; n++) { far.frame({ right: true, jump: n !== second - 1, press: n === 0 || n === second }); assert.ok(q.x < end + 20, `${s}: over room 2's wall`); } }
  }
});

test('a gray stage shows a find that lies in plain sight as itself, and the Thorn Gate as the gate (a join left five leaves where the bear sat: 12-24)', () => {
  const sim = chairToy(HEAVY_TOY, (z) => heavyLayout(z), 'normal'), bear = (sim.e as unknown as { collectibles: Array<Parameters<typeof grayLook>[0]> }).collectibles.find((c) => c.findId === 'w7_keepsake')!;
  assert.equal(grayLook(bear), 'plain'); assert.equal(grayLook({ ...bear, type: 'thorn_gate' }), 'gate'); assert.equal(grayLook({ ...bear, type: 'heart' }), 'leaves');
});

test("Pokey's three lines: each once, in this order for whoever pushes the wrong way first, and time to read one before the next; none on the slope", () => {
  for (const s of ['normal', 'easy'] as const) {
    const sim = chairToy(HEAVY_TOY, (z) => heavyLayout(z), s), p = sim.p, w = (sim.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'roller') as unknown as RollerPiece, i = 1, X = w.rows[i].edges!.bounds[0], F = w.rows[i].edges!.base, r = w.stones.find((q) => q.row === i)!.r;
    const from = (x: number, up: number) => Object.assign(p, { x: X + x, y: F - up, vx: 0, vy: 0, grounded: true, climbing: false }), said = (t: string) => sim.said.find((q) => q.text === t)?.t ?? NaN;
    from(310, 240); for (let k = 0; k < 300 && r.phase !== 'fall'; k++) sim.frame({ right: true });
    for (let k = 0; k < 400 && !(r.phase === 'sleep' && Math.abs(r.x + 26 - X - 360) < 2); k++) sim.frame({}); sim.frame({});
    assert.ok(said(LINES_77.funny) > 0, `${s}: nothing about the laugh`);
    from(410, 240); for (let k = 0; k < 90; k++) sim.frame({ left: true }); for (let k = 0; k < 240; k++) sim.frame({});
    assert.ok(said(LINES_77.pull) - said(LINES_77.funny) >= 6, `${s}: ${(said(LINES_77.pull) - said(LINES_77.funny)).toFixed(1)} s after it`);
    const rest = HEAVY_ROOMS.findIndex(isRest); Object.assign(p, { x: w.rows[rest].edges!.bounds[0] - 100, y: 1000, vx: 0, vy: 0 }); for (let k = 0; k < 10; k++) sim.frame({});
    assert.ok(said(LINES_77.ledge) > 0); for (const t of Object.values(LINES_77)) assert.equal(sim.said.filter((q) => q.text === t).length, 1, t);
    const slope = w.rows[HEAVY_ROOMS.findIndex((q) => q.n === 'arms')].edges!.bounds[0]; for (const b of heavyLayout(s).beats) for (const q of b.says ?? []) assert.ok(q.passX! <= slope, q.text);
  }
});

test('the Thorn Gate is seen from the way: whoever walks by under it has all of it in the picture for a second and more, clear of the board at the top, on every phone, both ways up', () => {
  const g = thornGateSpot();
  for (const [w, h] of [[390, 844], [360, 640], [844, 390], [740, 360], [667, 375]]) {
    const sim = chairToy(HEAVY_TOY, (z) => heavyLayout(z), 'normal'), p = sim.p, W = (sim.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'roller') as unknown as RollerPiece, E = W.rows[1].edges!, gate = sim.e.platforms.find((k: { id: number }) => k.id === W.rows[1].gateId)!;
    const e = sim.e as unknown as { updateCamera(): void; viewCssW: number; viewCssH: number; introT: number; zoom: number; applyZoom(): void; camera: { x: number; y: number } };
    e.updateCamera = (GameEngine.prototype as unknown as { updateCamera(): void }).updateCamera.bind(e); e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom(); W.ways[1].k = 1; gate.broken = true; gate.y += gate.height - 1; gate.height = 1;
    Object.assign(p, { x: E.bounds[1] - 120, y: 1000, vx: 0, vy: 0, grounded: true }); for (let k = 0; k < 60; k++) sim.frame({});
    let seen = 0; for (let k = 0; k < 150 && p.x < W.rows[2].edges!.bounds[0]; k++) { sim.frame({ right: true }); const x = (g.x - e.camera.x) * e.zoom, y = (g.floor - 40 - e.camera.y) * e.zoom, r = 43 * e.zoom; if (x > r && x < w - r && y - r > (w > h ? 68 : 118)) seen += 1 / 30; }
    assert.ok(seen >= 1, `${w} by ${h}: ${seen.toFixed(1)} s`);
  }
});

test('no hole in the ground of a long slope, wherever its squares fall: each one under it is painted (a square with no bank within 300 px was taken for empty, 12-24)', () => {
  const E = rows[rows.length - 1].edges!, way = { ...E.arms!.way, head: 0 }, banks = [{ x: way.x0 - 90, y: way.y0, width: 90 }, { x: way.x1, y: way.y1, width: 600 }];
  for (let off = 0; off < 256; off += 16) for (let x = Math.floor((way.x0 + off) / 256) * 256; x < way.x1 + off; x += 256) {
    const at = (q: { x: number }) => ({ ...q, x: q.x + off }) as (typeof banks)[number];
    assert.ok(groundIn(banks.map(at), [{ ...way, x0: way.x0 + off, x1: way.x1 + off }], x, 1024, 256), `${off}: the square at ${x}`);
  }
  assert.ok(!groundIn(banks, [way], way.x1 + 4000, 1024, 256)); assert.ok(!groundIn(banks, [way], way.x0 + 400, 200, 256), 'the air over it');
});

test('petals: never more than two screens without one (Matt, 10-30), and none where it could speak for a wrong lean: not in the judged room, by the Thorn Gate, or by the giant; none on a stone', () => {
  const L = heavyLayout('normal'), P = L.beats.flatMap((b) => b.petals ?? []), xs = [L.spawn!.x, ...P.map((q) => q.x), L.exit!.x], door = (n: string) => rows[HEAVY_ROOMS.findIndex((q) => q.n === n)].edges!;
  assert.equal(P.length, Object.values(PETALS_77).flat().length); xs.forEach((x, k) => { if (k) assert.ok(x - xs[k - 1] > 0 && x - xs[k - 1] <= 2080, `${x - xs[k - 1]} px bare`); });
  const [a, b] = door('6').bounds, g = thornGateSpot(), giant = door('arms').arms!.x;
  for (const q of P) assert.ok(!(q.x > a && q.x < b) && Math.abs(q.x - g.x) > 200 && q.x < giant - 600, `${q.x}`);
  // (each stone where it lies at the start: its middle, and the floor under it, the harness's own numbers)
  for (const q of P) HEAVY_ROOMS.forEach((r, i) => { for (const s of r.stones) assert.ok(Math.abs(rows[i].edges!.bounds[0] + s.mid - q.x) >= 70 || Math.abs(1000 - s.up - q.floor) > 160, `a petal on the stone of room ${r.n}, ${s.mid}`); });
});

test('no card ever lies on the bear: its box, wider than its picture, is one Dot\'s and Pokey\'s cards keep off, until he has it (the lead, 12-24: the line about the ledge lay on it)', () => {
  const sim = chairToy(HEAVY_TOY, (z) => heavyLayout(z), 'normal'), W = (sim.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'roller') as unknown as RollerPiece, bear = sim.e.collectibles.find((c: { findId?: string }) => c.findId === 'w7_keepsake')!;
  const boxes = () => { const out: Array<{ x0: number; y0: number; x1: number; y1: number }> = []; W.guideWants(out); return out; };
  const [b] = boxes(); assert.equal(boxes().length, 1); assert.ok(b.x0 <= bear.x - 30 && b.x1 >= bear.x + 30 && b.y0 <= bear.y - 34 && b.y1 >= bear.y + 26);
  bear.collected = true; assert.equal(boxes().length, 0);
});

for (const s of ['normal', 'easy'] as const) test(`${s}: down the long way behind the slope there are two petals to jump for: walking under them he has neither, and a jump begun under each has both`, () => {
  const go = (jumps: boolean): number => {
    const sim = chairToy(HEAVY_TOY, (z) => heavyLayout(z), s), p = sim.p, P = sim.collectibles.filter((c) => c.type === 'flower' && c.x > 8200); assert.equal(P.length, 2);
    Object.assign(p, { x: 8160, y: 1000, vx: 0, vy: 0, grounded: true });
    for (let k = 0, up = 0; k < 300 && p.x < 9100; k++) { const due = jumps && p.grounded && P.some((c) => !c.collected && c.x - p.x > 30 && c.x - p.x < 110); if (due) up = 10; sim.frame({ right: true, ...(up ? { jump: true, press: up === 10 } : {}) }); up = Math.max(0, up - 1); }
    assert.ok(p.x >= 9100); return P.filter((c) => c.collected).length;
  };
  assert.equal(go(false), 0); assert.equal(go(true), 2);
});

test('a stone post stands on the ground: whatever he climbs here either does, or is a creeper hung over a ledge\'s end that is there (the lead\'s sweep, 12-24: the post by the Thorn Gate ended 70 px over it)', () => {
  const L = heavyLayout('normal'), floors = L.beats.flatMap((b) => b.floors ?? []), all = L.beats.flatMap((b) => b.climbs ?? []); let hung = 0;
  for (const c of all) {
    const stands = floors.some((f) => c.x >= f.x0 && c.x <= f.x1 && Math.abs(f.y - c.bottom) < 2); assert.equal(climbLook(c, 7), stands ? 'column' : 'hung', `${c.x}`);
    if (!stands) { hung++; assert.ok(floors.some((f) => (f.x0 === c.hung || f.x1 === c.hung) && f.y === c.top) && Math.abs(c.x - c.hung!) < 40, `${c.x}: nothing it hangs from`); }
  }
  assert.equal(hung, 1);
});
