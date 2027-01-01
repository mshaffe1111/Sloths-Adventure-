/**
 * THE THUMB ON EVERY NEW PAGE, DONE: each line of the How to Play pages of Worlds 4 to 9 made on the glass of its own stage (thumbRig.ts: the real recogniser, InputEngine and engine), and what came of it. One test a page, by its id.
 *   npx tsx --test tools/menus/movesProof.test.ts          all of it
 *   npx tsx --test --test-name-pattern="^net" ...          one page
 * He is put beside the thing; from there on only his thumbs move him. A line that is not true as it is written is not here as if it were: the test says what really happens (FALSE, HALF or NOT PROVEN in its name).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Thumb } from './thumbRig.ts';

/** run to the right (1) or left (-1) till it is so, the thumb still down */
const runs = (r: Thumb, way: 1 | -1, ms: number, so: () => boolean): boolean => { r.slide(50 * way, 0, 100, way > 0 ? 160 : 260, 300); return r.till(ms, so); };
/** ... and lift */
const walks = (r: Thumb, way: 1 | -1, ms: number, so: () => boolean): boolean => { const q = runs(r, way, ms, so); r.lift(); r.run(200); return q; };

// ───────────── 8-3, the second thumb first ─────────────
test('caught (8-3): a flick near the top of the swing flies him to the next one; the other thumb held to a side, either side, swings wider, and the flick of the first still throws', () => {
  const by = (i: number) => { const r = new Thumb('8-3'), t = r.piece('chains'), m = t.row.monkeys[i], f = r.r.platforms.filter((q) => m.x > q.x && m.x < q.x + q.width && q.y > m.y).sort((a, b) => a.y - b.y)[0]; r.put(m.x - 70, f.y); r.run(300); walks(r, 1, 2000, () => t.by === i); assert.equal(t.by, i, 'she has him'); r.run(500); return { r, t, m }; };
  const ends = (t: any, n: number) => t.log.slice(n).some((q: any) => /catch|down|miss|set/.test(q.what));
  { // at the top of the swing, by where he is and nothing else
    const { r, t, m } = by(2); let was = r.p.x; const way = Math.sign(t.row.monkeys[3].x - m.x);
    assert.ok(r.till(4000, () => { const x = (r.p.x - m.x) * way, top = x > 170 && Math.abs(r.p.x - was) < 6; was = r.p.x; return top; }), 'near the top');
    const n = t.log.length; r.flickUp(); r.till(3000, () => ends(t, n)); assert.equal(t.by, 3, 'the next one has him');
  }
  for (const side of [1, -1] as const) {
    const { r, t, m } = by(2), wide = () => { let a = 0; r.run(1700, () => { a = Math.max(a, Math.abs(r.p.x - m.x)); }); return a; };
    const plain = wide(); r.slide(50 * side, 0, 120, 200, 300, 2); r.run(700); const held = wide();
    assert.ok(plain > 190 && held > plain + 15, `wider: ${plain.toFixed(0)} px, then ${held.toFixed(0)}`);
    assert.ok(r.till(3000, () => t.cue)); const n = t.log.length; r.flickUp(); r.till(3000, () => ends(t, n)); assert.equal(t.by, 3, 'with both thumbs on the glass she throws him on');
    r.lift(2);
  }
});

// ───────────── 8-7 ─────────────
test('bridge (8-7): the thumb lifted in their way, they turn, on the ground and up in the tree; off the edge into the gap he hangs, and they cross', () => {
  { const r = new Thumb('8-7'), q = r.piece('land_'); r.run(300); r.put(1560, 1500); r.run(300); const w = q.run.walkers[0]; assert.equal(w.dir, 1);
    walks(r, 1, 3000, () => r.p.x > 1640); r.run(1500); assert.equal(w.dir, -1, 'it has turned round'); assert.equal(w.how, 'walks');
    r.run(2500); assert.equal(w.how, 'waits', 'at the gap it waits for him');
    assert.ok(runs(r, -1, 4000, () => !!q.run.hangs), 'a step off the edge, and he hangs there'); r.lift(); r.run(3500); assert.ok(q.run.hangs, 'still'); assert.equal(q.run.crossed[0], 1, 'it is over'); }
  { const r = new Thumb('8-7'), q = r.piece('land_'); r.run(300);
    q.land_.walkers.forEach((w: any, i: number) => { q.land_.of[i].found = true; Object.assign(w, { how: 'home', x: 1000 + 26 * i, y: 1500, t: 5 }); }); r.put(1150, 1500); r.run(9000); // (all seven found: they go in at the door)
    walks(r, -1, 4000, () => r.p.x < 560); r.run(500); r.flickUp(); r.run(1500); const T = q.tree.run; assert.equal(T.hangs?.gap, 0);
    assert.ok(r.till(9000, () => T.crossed[0] >= 3 && T.walkers.slice(0, 3).every((w: any) => w.y < 1349)), 'the first three cross him'); r.run(1500);
    T.leave(); r.put(560, 1200); r.run(100); walks(r, -1, 3000, () => r.p.x < 400); const n = T.log.length; r.run(4000); assert.equal(T.log.slice(n).filter((z: any) => z.what === 'bump').length, 3, 'three bumps against his tummy'); assert.ok(!T.log.slice(n).some((z: any) => z.what === 'falls')); assert.ok(T.walkers.slice(0, 3).every((w: any) => w.how === 'climbs' || w.y < 1200), 'turned, and up the pegs behind them'); }
});

// ───────────── World 9, the risky ones ─────────────
/** the heights of his hops for so long */
const hops = (r: Thumb, ms: number): number[] => { const out: number[] = []; const y = 2820; let g = r.p.grounded, top = Infinity; r.run(ms, () => { top = Math.min(top, r.p.y); if (r.p.grounded && !g) { out.push(Math.round(y - top)); top = Infinity; } g = r.p.grounded; }); return out; };
test('stick (9-1): the thumb kept down bounces; slid down in the air the stick goes in: nearly twice as high off hard ground, a tree in soft earth; lifted, he stands', () => {
  const at = (x: number) => { const r = new Thumb('9-1'), q = r.piece('trees'); r.put(700, 2820); r.run(300); walks(r, 1, 2000, () => q.run.has); assert.ok(q.run.has, 'he has one'); r.run(400); if (x !== 700) { r.put(x, 2820); r.run(300); } return { r, q }; };
  { const { r, q } = at(700); r.slide(0, -80, 80, 560, 330); const h = hops(r, 4000); assert.ok(h.length >= 4 && h.slice(1).every((v) => v > 120 && v < 145), `bounces: ${h}`); r.lift(); r.run(1500); assert.ok(r.p.grounded && !q.run.on, 'he stands'); const x = hops(r, 1000); assert.equal(x.length, 0); }
  { const { r, q } = at(700); r.slide(0, -80, 80, 560, 330); r.run(1800); assert.ok(r.till(2000, () => !r.p.grounded && r.p.vy > 0)); r.on(0, 60, 120); const h = hops(r, 2500); assert.ok(Math.max(...h) > 220, `pushed in on hard ground: ${h}`); assert.ok(q.run.has); }
  { const { r, q } = at(7110); r.slide(0, -80, 80, 560, 330); r.run(1000); assert.ok(r.till(2000, () => !r.p.grounded && r.p.vy > 0)); assert.equal(q.trees.length, 0); r.on(0, 60, 120); r.run(2500); assert.equal(q.trees.length, 1, 'a tree'); }
});

test('over (9-3): a tap, quick (0.07 s) or slow (0.35 s) or sliding, takes him under the branch, and the next one back on top', () => {
  for (const [ms, slip] of [[70, 0], [150, 0], [350, 0], [120, 18]]) {
    const r = new Thumb('9-3'), tap = () => (slip ? r.flick(slip, 4, ms, 400, 250) : r.tap(400, 250, ms)); r.put(700, 760); r.run(400); assert.equal(r.input.branchSide, 'top');
    tap(); r.run(700); assert.ok(r.p.hanging && r.p.y > 800, `${ms} ms: under it`); assert.equal(r.input.branchSide, 'under');
    tap(); r.run(700); assert.ok(!r.p.hanging && r.p.grounded && r.p.y === 760, `${ms} ms: on it again`);
  }
});

test('hands (9-9): a tap puts down what he took last, the next one the other; a tap before the shape in the dust fits the lid into it, and the door is open', () => {
  const r = new Thumb('9-9'), it = r.piece('rooms').now.it, kinds = () => it.held.map((i: number) => it.things[i].kind).join(' ');
  const both = () => { r.put(1240, 1000); r.run(200); walks(r, 1, 2000, () => r.p.x > 1370); r.put(1640, 770); r.run(200); walks(r, 1, 2000, () => it.held.length === 2); r.run(200); };
  both(); assert.equal(kinds(), 'stick lid'); r.tap(); r.run(600); assert.equal(kinds(), 'stick', 'the lid, his last'); r.tap(); r.run(600); assert.equal(kinds(), '', 'and then the stick');
  const q = new Thumb('9-9'), jt = q.piece('rooms').now.it; q.put(1640, 770); q.run(200); walks(q, 1, 6000, () => q.p.x > 2250); assert.deepEqual(jt.held.map((i: number) => jt.things[i].kind), ['lid']); assert.ok(!jt.open(0));
  q.tap(); q.run(600); assert.equal(jt.things[2].is, 'in'); assert.ok(jt.open(0)); assert.equal(jt.held.length, 0);
});

// ───────────── an old page ─────────────
test('shimmy (2-5, 3-5, 4-4): a slide down alone lets go, and so does a flick up alone; a thumb that only lies there does not. HALF on 4-4: flicked straight up off its lines he comes down into the line again', () => {
  for (const s of ['2-5', '3-5', '4-4']) for (const [how, off] of [['down', true], ['flick', true], ['hold', false]] as const) {
    const r = new Thumb(s), q = r.r.ropes[0]; r.r.hang(q, (q.x0 + q.x1) / 2, q.y + 60); r.clear(); r.run(400); assert.ok(r.p.hanging);
    if (how === 'down') r.slide(0, 70, 200, 400, 200); else if (how === 'flick') r.flickUp(); else r.hold(400, 200);
    let left = false; r.run(1700, () => { left ||= !r.p.hanging; }); assert.equal(left, off, `${s}: ${how}`); if (off) assert.equal(!!r.p.hanging, s === '4-4' && how === 'flick', `${s}: ${how}, a moment later`);
  }
});
test('shimmy, its leap (4-4): a flick up at the end of a line takes him off it for good, on to the next one or to the ground', () => {
  const n = new Thumb('4-4').r.ropes.length; let leaps = 0;
  for (let i = 0; i < n; i++) for (const side of [1, -1] as const) { const r = new Thumb('4-4'), q = r.r.ropes[i], x = side > 0 ? q.x1 - 14 : q.x0 + 14; r.r.hang(q, x, q.y + 60); r.p.facing = side; r.clear(); r.run(400); if (!r.p.hanging) continue; r.slide(50 * side, 0, 100, 200, 300); r.run(250); if (!r.p.hanging) continue; r.flick(0, -80, 80, 560, 330, 2); r.run(2500); const back = r.p.hanging && r.p.x > q.x0 - 4 && r.p.x < q.x1 + 4 && Math.abs(r.p.y - q.y - 60) < 30; assert.ok(!back, `line ${i}, ${side > 0 ? 'right' : 'left'} end: back on it at ${r.p.x | 0}`); leaps++; }
  assert.ok(leaps >= 6, `${leaps} leaps`);
});

// ───────────── World 4 (and 5-7) ─────────────
test('net (4-5, 5-7): a flick up takes the net; slid up, down, across or slantwise he climbs that way; lifted, he hangs where he is', () => {
  for (const [s, x, y] of [['4-5', 1480, 4200], ['5-7', 468, 5900]] as const) {
    const r = new Thumb(s); r.put(x, y); r.run(300); r.flickUp(); r.run(900); assert.ok(r.p.netId, `${s}: he has the net, his thumb off the glass`);
    r.slide(0, -60, 250, 400, 320); r.run(2000); r.lift(); r.run(200);
    for (const [dx, dy] of [[0, 60], [60, 0], [-60, 0], [45, -45]]) { const a = { x: r.p.x, y: r.p.y }; r.slide(dx, dy, 250, 400, 240); r.run(600); r.lift(); r.run(200); const b = { x: r.p.x, y: r.p.y }; if (dx) assert.ok((b.x - a.x) * dx > 0, `${s}: across ${dx}`); if (dy) assert.ok((b.y - a.y) * dy > 0, `${s}: up or down ${dy}`); r.run(1500); assert.ok(r.p.netId && Math.hypot(r.p.x - b.x, r.p.y - b.y) < 2, `${s}: he hangs there`); }
  }
});
test('moss (4-7): a flick up jumps and takes none of his speed; right at the edge it takes the high road, at the first fork flicked or held, AT THE SECOND ONLY HELD (HALF: a flick alone falls back to the low one there)', () => {
  const ride = (x0: number, y0: number, from: number, at: number | null, hold: boolean) => { const r = new Thumb('4-7'); r.put(x0, y0); r.run(300); walks(r, 1, 3000, () => r.p.x > from); let v = 0, w = 0, up = 0; if (at !== null) { assert.ok(r.till(9000, () => r.p.x >= at - 40)); v = r.p.vx; if (hold) r.slide(0, -80, 70, 560, 330); else r.flickUp(70); r.run(200); w = r.p.vx; up = r.p.vy; } r.till(9000, () => r.p.x > from + 1050 && r.p.grounded); return { v, w, up, y: Math.round(r.p.y) }; };
  for (const d of [-90, -60, 0]) for (const hold of [false, true]) { const q = ride(13100, 3170, 13380, 14250 + d, hold); assert.ok(q.v > 590 && q.w >= q.v - 1 && q.up < 0, `off the moss at ${q.v.toFixed(0)}, in the air at ${q.w.toFixed(0)}`); assert.equal(q.y, 3470, `first fork, ${d} px from its edge`); }
  assert.notEqual(ride(13100, 3170, 13380, 14250 - 300, false).y, 3470, 'flicked too soon: the low road'); assert.notEqual(ride(13100, 3170, 13380, null, false).y, 3470, 'never flicked: the low road');
  for (const d of [-90, -50, 0]) { assert.equal(ride(17250, 4000, 17480, 18350 + d, true).y, 4360, 'second fork, the thumb left up: the leaf carries him'); assert.notEqual(ride(17250, 4000, 17480, 18350 + d, false).y, 4360, 'second fork, only flicked: the low road'); }
});

// ───────────── World 6 ─────────────
test('feed (6-2): a tap beside the second and the third fruit knocks it in; AT THE FIRST, WHERE IT IS LEARNED, A TAP FROM THE BANK DOES NOT REACH IT (HALF): a jump into it does, or a jump and a tap. While he eats no spear comes, 5 s and more, up to the burp', () => {
  const V = (r: Thumb) => r.piece('bellies').now;
  const bank = (so: (r: Thumb) => void) => { const r = new Thumb('6-2'); r.put(6300, 734); r.run(300); so(r); r.run(1300); return V(r)[2].fruit[0].state; };
  assert.equal(bank((r) => { walks(r, 1, 3000, () => r.p.x > 6425); r.tap(); }), 'hang', 'a tap from the very edge of the bank');
  assert.equal(bank((r) => { walks(r, 1, 3000, () => r.p.x > 6400); r.flickUp(); r.run(260); r.tap(); }), 'in', 'a hop, and a tap');
  assert.equal(bank((r) => { runs(r, 1, 3000, () => r.p.x > 6405); r.flick(0, -80, 70, 560, 330, 2); }), 'in', 'a jump into it');
  { const r = new Thumb('6-2'); r.put(11925, 628); r.run(300); r.slide(0, 80, 300, 400, 200); r.run(900); r.lift(); r.run(200); assert.ok(r.p.hanging, 'under the root'); r.tap(); r.run(1000); assert.equal(V(r)[4].fruit[0].state, 'in'); }
  { const r = new Thumb('6-2'); r.put(17440, 628); r.run(300); r.p.facing = 1; r.tap(); r.run(1000); assert.equal(V(r)[6].fruit[0].state, 'in'); }
  const low = (fed: boolean) => { const r = new Thumb('6-2'); r.put(6300, 734); r.run(300); const v = V(r)[2]; if (!fed) v.fruit[0].state = 'eaten'; runs(r, 1, 3000, () => r.p.x > 6405); r.flick(0, -80, 70, 560, 330, 2); assert.ok(r.till(3000, () => r.p.x > 6800 && r.p.grounded)); r.lift(); const t0 = r.now, hp = r.p.hp; let burp = Infinity; assert.ok(r.till(14000, () => { if (v.mode === 'burp') burp = Math.min(burp, r.now - t0); return r.p.hp < hp; })); return { bite: r.now - t0, burp }; };
  const fed = low(true), not = low(false); assert.ok(fed.burp > 5000 && fed.bite > fed.burp, `fed: he burps after ${fed.burp | 0} ms, the spear after ${fed.bite | 0}`); assert.ok(not.bite < 4500, `not fed: after ${not.bite | 0}`);
});
test('basket (6-5): a slide shuffles him, either way, slowly; lifted, he sits still and every look goes by him, while one who stands there without it is caught; a flick up is out of it, AND BACK INTO IT FROM THE SPOT (HALF): out for good with a slide as well', () => {
  const B = (r: Thumb) => r.piece('baskets'), into = () => { const r = new Thumb('6-5'); r.put(4160, 1480); r.run(300); assert.ok(runs(r, 1, 3000, () => !!B(r).worn), 'he is in it'); return r; };
  { const r = into(); r.run(400); assert.ok(B(r).worn && r.p.vx > 90 && r.p.vx < 160, `he shuffles at ${r.p.vx}`); r.lift(); r.run(300); r.slide(-50, 0, 100, 260, 300); r.run(400); assert.ok(r.p.vx < -90); assert.ok(B(r).worn); }
  { const r = into(), R = B(r).rows[1]; r.till(3000, () => r.p.x > 4390); r.lift(); let looks = 0, was = '', caught = false; r.run(9000, () => { if (R.phase !== was) { was = R.phase; if (was === 'look') looks++; } caught ||= !!B(r).caught; }); assert.ok(looks >= 2 && !caught, `${looks} looks, and he is only a basket`); }
  { const r = into(), R = B(r).rows[1]; r.till(3000, () => r.p.x > 4390); r.lift(); assert.ok(r.till(9000, () => R.phase === 'look')); r.run(300); r.slide(50, 0, 100, 160, 300); assert.ok(r.till(900, () => !!B(r).caught), 'a basket that walks in a look is caught'); }
  { const r = new Thumb('6-5'); r.put(4450, 1480); assert.ok(r.till(6000, () => !!B(r).caught), 'nobody in no basket'); }
  { const r = into(); r.lift(); r.run(400); r.flickUp(); r.run(300); assert.ok(!B(r).worn && r.p.y < 1440, 'out of it, in the air'); r.run(900); assert.ok(B(r).worn, 'and down into it again'); r.flickUp(); r.run(150); r.slide(50, 0, 80, 160, 300); r.run(900); assert.ok(!B(r).worn && r.p.x > 4300, 'flicked, then slid: out'); }
});
test('wheel (6-7): pushed on against, about a second, it has turned for good; the picture goes where its water goes, and there it has changed: the ditch is full', () => {
  const r = new Thumb('6-7'), w = r.piece('wheels').wheels[0], ditch = r.piece('tides').tides[0], c = r.r.e.camera, mid = () => c.x + c.viewportWidth / 2; r.put(3980, 1500); r.run(300); assert.ok(ditch.y > 5000, 'dry');
  const t0 = r.now; assert.ok(runs(r, -1, 8000, () => w.done)); const took = r.now - t0; assert.ok(took > 700 && took < 2500, `${took | 0} ms`); r.lift(); let far = Infinity; r.run(6000, () => { far = Math.min(far, mid()); });
  assert.ok(Math.abs(far - w.row.shows.x) < 40, `the picture has been at ${far | 0}`); assert.ok(Math.abs(mid() - r.p.x) < 200, 'and is back'); assert.ok(ditch.y < 1530, `water at ${ditch.y}`); assert.ok(w.done);
});

// ───────────── World 7 ─────────────
test('cracked (7-1): who keeps going is over two in a row before they fall; stepped on and back, the tile falls a second later, and he stands where he stood', () => {
  { const r = new Thumb('7-1'), q = r.piece('tiles'); r.put(2120, 1780); r.run(300); runs(r, 1, 4000, () => r.p.x > 2480); assert.ok(r.p.y <= 1781 && r.p.x > 2480, 'over'); r.lift(); r.run(1500); assert.ok([1, 2].every((i) => q.runs[i].phase !== 'whole'), 'both gone behind him'); assert.equal(r.p.hp, 5); }
  for (const [i, x] of [[0, 1680], [8, 5900]]) { const r = new Thumb('7-1'), q = r.piece('tiles'); r.put(x, 1780); r.run(300); const t = q.tiles[i]; runs(r, 1, 3000, () => r.p.x > t.x + 25); r.on(-110, 0, 120); r.till(2000, () => r.p.x < t.x - 30); r.lift(); assert.equal(q.runs[i].phase, 'whole'); r.run(2000); assert.equal(q.runs[i].phase, 'down'); assert.ok(r.p.y === 1780 && r.p.x < t.x); }
});
test('head (7-4): the side he slides to on one floor is the way it goes on the next, either way; slid down at a bar he is under it and still on, a thumb that does nothing there is off', () => {
  const ride = (to: number, way: (k: number, w: 1 | -1) => 1 | -1, duck: boolean) => {
    const r = new Thumb('7-4'), q = r.piece('tops'), P = q.row.path, dirs: number[] = []; r.run(100); r.put(5510, 560); r.run(800); assert.equal(q.on, 'on'); let last = -1, off = 0; const say = (d: number) => { r.slide(50 * d, 0, 120, d > 0 ? 160 : 260, 300); r.run(350); r.lift(); }; say(1);
    r.till(60000, () => { const b = q.ball; if (q.on === 'off') off++; if (b.k !== last && !b.air) { last = b.k; r.run(300); dirs[last] = b.dir; say(way(last + 1, P[last + 1].way)); } const f = P[b.k], d = f?.bar ? (f.x + f.way * f.bar - b.x) * b.dir : NaN; if (duck && !b.air && d < 110 && d > 90) { r.slide(0, 60, 120, 560, 220, 2); r.run(1200); r.lift(2); } return last >= to; });
    return { dirs, off, P };
  };
  const a = ride(2, (_, w) => w, true), b = ride(2, (k, w) => (k === 1 ? -w as 1 | -1 : w), true); assert.equal(a.dirs[1], a.P[1].way); assert.equal(b.dirs[1], -b.P[1].way, 'leaned the other way, it goes the other way');
  // (the first bar he ever meets, on the 8th floor, he ducks by himself; the next is the 11th's)
  const c = ride(11, (_, w) => w, true), d = ride(11, (_, w) => w, false); assert.deepEqual(c.dirs.slice(1, 8), c.P.slice(1, 8).map((f: any) => f.way), 'seven floors, each the way he said on the one above'); /* (from the 8th on his friend sleeps in the way: there his lean is for that very floor) */ assert.equal(c.off, 0, 'never off'); assert.ok(d.off > 0, 'knocked off');
});
test('push (7-7): slid into it and held, the stone thinks a breath (over two seconds the first time) and rolls; lifted, it settles; walked away from, it does not come along', () => {
  const r = new Thumb('7-7'), s = r.piece('stones').stones[0].r; r.put(340, 840); r.run(300); const t0 = r.now; assert.ok(runs(r, 1, 6000, () => s.phase === 'roll')); assert.ok(r.now - t0 > 1500); assert.ok(r.till(3000, () => s.x > 430), 'it goes'); r.lift(); r.run(1500); assert.equal(s.phase, 'sleep'); const x = s.x; r.slide(-50, 0, 100, 260, 300); r.run(900); assert.ok(r.p.x < x - 100); assert.equal(s.x, x);
});

// ───────────── World 8 ─────────────
test('bloom (8-2): a jump to the stem, and with a thumb kept down he hangs there; both lifted, two seconds later he is asleep and stands on a branch of the dream; at the next one the same wakes him', () => {
  const r = new Thumb('8-2'), q = r.piece('tapir'); r.put(3250, 3498); r.run(300); runs(r, 1, 3000, () => r.p.x > 3290); r.flick(0, -80, 70, 560, 330, 2); assert.ok(r.till(1500, () => !!q.hangs), 'he has the stem'); r.run(5000); assert.ok(q.hangs && q.world === 'awake', 'five seconds on, a thumb on the glass: he hangs there');
  r.lift(); assert.ok(r.till(5000, () => q.world === 'dream' && r.p.grounded)); assert.equal(Math.round(r.p.y), 3538, 'on a bough that is only there asleep');
  runs(r, 1, 6000, () => r.p.x > 3590); r.flick(0, -80, 70, 560, 330, 2); r.till(2000, () => r.p.x > 3700 && r.p.grounded); r.till(4000, () => r.p.x > 3935); r.flick(0, -80, 70, 560, 330, 2); assert.ok(r.till(2000, () => !!q.hangs)); r.run(600); assert.equal(q.world, 'dream'); r.lift(); assert.ok(r.till(5000, () => q.world === 'awake' && r.p.grounded), 'awake');
});
test('flowers (8-4): a hop into one wakes every light in the jar; on the way home one he left carries him up, and a flick as the tall one bows sends him on, none and he is let down', () => {
  const home = () => { const r = new Thumb('8-4'), q = r.piece('runs'), R = () => q.runs[q.at]; r.run(3500); r.put(12600, 2150); r.run(3000); r.put(13900, 2200); r.run(200); const low = R().awake; assert.ok(low < 4, `some have nodded off: ${low} awake`); runs(r, 1, 6000, () => r.p.x > 14020); r.flick(0, -80, 70, 560, 330, 2); r.run(900); r.lift(); assert.equal(R().awake, 4, 'all four awake'); assert.ok(R().taken[3]); r.run(3000); assert.equal(R().phase, 'home');
    assert.ok(runs(r, -1, 5000, () => R().lift >= 0), 'the low one he left takes him up'); r.lift(); assert.ok(r.till(4000, () => R().sits)); return { r, q, R }; };
  { const { r, q, R } = home(), n = q.log.length; r.flickUp(); r.run(1700); assert.ok(q.log.slice(n).some((z: any) => z.what === 'throws')); assert.ok(r.p.x < 13100, `thrown on, to ${r.p.x | 0}`); void R; }
  { const { r, q } = home(), n = q.log.length; r.run(2500); assert.ok(!q.log.slice(n).some((z: any) => z.what === 'throws')); assert.ok(r.p.x > 13300 && r.p.grounded, `let down under it, at ${r.p.x | 0}`); }
  { // FALSE, the sentence over the lines and the riddle: one he TOOK on the way out carries him home just the same (its light flies back to it)
    const r = new Thumb('8-4'), q = r.piece('runs'), R = () => q.runs[q.at]; r.run(3500); r.put(13700, 2200); r.run(300); runs(r, 1, 3000, () => r.p.x > 13735); r.flick(0, -80, 70, 560, 330, 2); r.run(900); assert.ok(R().taken[2], 'he has taken the low one'); r.till(6000, () => r.p.x > 14020); r.flick(0, -80, 70, 560, 330, 2); r.run(900); r.lift(); r.run(3000); assert.equal(R().phase, 'home'); assert.ok(runs(r, -1, 5000, () => R().lift === 2), 'and up he goes by that very one'); }
});
test('moth (8-5): a jump up to her and his hands close, no more asked; a flick up and he is off her, higher, and she goes down; over a bud it throws her back up and he has her again, beside one she is gone', () => {
  const by = (x: number) => { const r = new Thumb('8-5'), q = r.piece('legs'); r.run(200); r.put(2480, 3300); r.run(500); const L = q.legs.find((l: any) => l.moths), m = L.moths[0]; runs(r, 1, 3000, () => r.p.x > 2500); r.flick(0, -80, 70, 560, 330, 2); assert.ok(r.till(1500, () => !!L.on), 'he has her feet'); r.lift(); r.run(300); assert.ok(L.on, 'no thumb on the glass: he hangs there');
    r.till(4000, () => m.x > x); const y = r.p.y, my = m.y; r.flickUp(); assert.ok(r.till(600, () => !L.on), 'pushed off'); let up = 0, low = my; const back = r.till(1500, () => { up = Math.max(up, y - r.p.y); low = Math.max(low, m.y); return !!L.on; }); assert.ok(up > 100 && low > my + 60, `he ${up | 0} up, she ${(low - my) | 0} down`); return back; };
  assert.equal(by(2832), true, 'over the bud: back in his hands'); assert.equal(by(2955), false, 'beside it: not');
});
test('swoop (8-6): lifted, the leaf folds and he dives, faster and faster; down again and held, it opens and swings him up, the higher the further he fell', () => {
  const dive = (ms: number) => { const r = new Thumb('8-6'), q = r.piece('crests'), f = () => q.f; r.run(300); runs(r, 1, 15000, () => !!r.input.thumbs); r.lift(); r.run(1500); r.hold(); assert.ok(r.till(15000, () => f().mode === 'perch' && f().x > 3300)); r.lift(); r.run(700); r.hold(); r.till(8000, () => f().x > 3880); assert.equal(f().mode, 'glide'); const v0 = f().vy;
    r.lift(); r.run(ms); assert.equal(f().mode, 'dive'); assert.ok(f().vy > v0 + 200); r.hold(); let low = 0, top = Infinity; r.till(1500, () => { const u = f(); low = Math.max(low, u.y); if (u.y < low) top = Math.min(top, u.y); return u.mode === 'perch'; }); return low - top; };
  const a = dive(200), b = dive(400), c = dive(600); assert.ok(a > 60 && b > a + 40 && c > b + 80, `he comes up ${a | 0}, ${b | 0}, ${c | 0} px`);
});
test('bump (8-8): a flick up right under a tayra and over it goes; run into, it rolls along before him, and into bed in the hollow. HALF: an ocelot takes two, and one who stands 60 px to the side on the same bough only turns round', () => {
  const tree = (x: number, i: number) => { const r = new Thumb('8-8'), q = r.piece('tree'); r.run(300); r.put(760, 1200); r.run(200); r.put(x, 1045); return { r, T: q.tree, b: q.tree.beasts[i] }; }, up = (b: any) => b.mode === 'stroll' && Math.abs(b.y - 890) < 3;
  { const { r, T, b } = tree(590, 0); assert.equal(b.kind, 'tayra'); assert.ok(r.till(30000, () => up(b) && Math.abs(b.x - r.p.x) < 30)); r.flickUp(); r.run(400); assert.equal(b.mode, 'over');
    walks(r, 1, 2000, () => r.p.x > 678); r.flickUp(); r.run(330); r.flickUp(); r.run(150); r.slide(-50, 0, 80, 260, 300, 2); const x = b.x; assert.ok(r.till(3000, () => b.x < x - 3), 'it rolls before him'); assert.ok(r.till(3000, () => b.mode === 'bed')); assert.equal(T.hollows[0].full, 0); }
  { const { r, b } = tree(590, 0); assert.ok(r.till(30000, () => up(b) && b.x - r.p.x > -66 && b.x - r.p.x < -50)); const d = b.d; r.flickUp(); r.run(500); assert.equal(b.mode, 'stroll', 'not over'); assert.equal(b.d, -d, 'it has turned round'); }
  { const { r, b } = tree(930, 1); assert.equal(b.kind, 'ocelot'); assert.ok(r.till(30000, () => up(b) && Math.abs(b.x - 930) < 20)); r.flickUp(); r.run(800); assert.equal(b.mode, 'stroll', 'one is not enough for her'); r.flickUp(); r.run(500); assert.equal(b.mode, 'over', 'the second is'); }
});
test('call (8-9): a tap is his voice and no punch; the little ones in hearing run to where he stood, and so does the moth', () => {
  const r = new Thumb('8-9'), w = r.piece('wood').wood; r.run(500); walks(r, 1, 5000, () => r.p.x > 380); r.run(400); assert.equal(w.kids[0].how ?? w.kids[0].mode ?? w.kids[0].is, 'sits'); let fist = false; r.tap(); r.run(2400, () => { fist ||= !!r.p.punching; }); assert.ok(!fist); assert.ok(Math.abs(w.kids[0].x - r.p.x) < 80, `it has come from 84 to ${w.kids[0].x | 0}, he at ${r.p.x | 0}`);
  walks(r, 1, 8000, () => r.p.x > 800); r.run(300); const moth = w.moths[0].x; r.tap(); r.run(2600); assert.ok(w.kids.slice(0, 2).every((k: any) => Math.abs(k.x - r.p.x) < 80), 'two now'); assert.ok(w.moths[0].x < moth - 200, 'and she comes too');
});

// ───────────── World 9, the rest ─────────────
test('crust (9-2): a flick up under the pale floor knocks a hole in it; up through that one, a second in one line with it, and the heat throws him up through both and the roof over them', () => {
  const r = new Thumb('9-2'), q = r.piece('ys'), y = (f: number) => q.ys[f]; r.run(1200); assert.ok(q.run.holes[1] < 0); r.flickUp(); r.run(600); assert.equal(q.run.holes[1], 0, 'the hole'); r.run(1900); r.flickUp(); r.run(330); r.flickUp(); assert.ok(r.till(9000, () => q.log.some((z: any) => z.what === 'thrown')), 'thrown');
  const at = q.log.findIndex((z: any) => z.what === 'thrown'); assert.deepEqual(q.log.slice(0, at).filter((z: any) => z.what === 'hole').map((z: any) => z.f), [1, 2], 'by the line of two'); r.run(2000); assert.ok(r.p.grounded && Math.abs(r.p.y - y(3)) < 3, 'he stands on the roof');
});
test('coals (9-4): a flick up hops a low one, slid down he ducks a high one, and each lights the lamp behind him; who does nothing is hit by either, and nothing burns', () => {
  const stand = (x: number, kind: 'low' | 'high', does: boolean) => { const r = new Thumb('9-4'), q = r.piece('flares'), F = q.fires; r.put(640, 1000); r.run(200);
    const meet = (hop: boolean, duck: boolean) => { let did = false; const n = F.log.length, lit = q.log.filter((z: any) => z.what === 'lamp').length; r.till(9000, () => { for (const c of F.list) if (!did && c.phase === 'fly' && c.x > r.p.x && c.x - r.p.x < (hop ? 95 : 130)) { did = true; if (hop) r.flickUp(); else if (duck) r.slide(0, 50, 90, 560, 220, 2); } return F.log.slice(n).some((z: any) => z.what === 'touch') || q.log.filter((z: any) => z.what === 'lamp').length > lit; }); r.run(300); if (duck) r.lift(2); return { lit: q.log.filter((z: any) => z.what === 'lamp').length > lit, hit: F.log.slice(n).some((z: any) => z.what === 'touch') }; };
    walks(r, 1, 3000, () => r.p.x > 690); if (kind === 'low') return meet(does, false); assert.ok(meet(true, false).lit); r.run(800); r.put(1320, 1000); r.run(200); walks(r, 1, 6000, () => r.p.x > x); assert.ok(r.till(6000, () => F.list.some((c: any) => c.spec.kind === 'high')), 'a high one'); return meet(false, does); };
  assert.deepEqual(stand(690, 'low', true), { lit: true, hit: false }); assert.deepEqual(stand(690, 'low', false), { lit: false, hit: true });
  assert.deepEqual(stand(1400, 'high', true), { lit: true, hit: false }); assert.deepEqual(stand(1400, 'high', false), { lit: false, hit: true });
});
test('flip (9-5): one flick is one step, to the side it went, level or slanting up; each landing turns the step over, and a red one sinks under who stays', () => {
  const r = new Thumb('9-5'), q = r.piece('walls'); r.run(300); r.put(2780, 6200); r.run(300); assert.ok(runs(r, 1, 5000, () => !!r.input.thumbs), 'at the wall his thumb is the wall\'s'); r.lift(); r.run(800); const W = q.walls[0], red = (i: number) => W.steps[i].red;
  const flicks = (dx: number, dy: number, to: number) => { const was = red(to); r.flick(dx, dy, 70); r.run(650); assert.equal(W.at, to, `flick ${dx}, ${dy}`); assert.equal(red(to), !was, 'turned over'); };
  flicks(60, 0, 0); flicks(45, -45, 2); flicks(-60, 0, 0); assert.ok(red(0), 'red now'); r.run(3200); assert.ok(W.at !== 0, 'it has sunk, and he with it');
});
test('mud (9-6): run into a puddle he has the coat; the thumb lifted beside a big hot one it is given in under a second; flicked up over a little one he keeps it (one flick only 20 to 60 px before him, two from much further off), run past him it is gone', () => {
  const coat = (x: number, y: number) => { const r = new Thumb('9-6'), q = r.piece('splat'); r.run(300); r.put(x, y); r.run(200); assert.ok(!q.run.on); assert.ok(runs(r, 1, 3000, () => !!q.run.on), 'he has it on'); return { r, q }; };
  { const { r, q } = coat(300, 3946); r.till(6000, () => r.p.x > 1050); assert.ok(q.run.on); r.lift(); const t0 = r.now; assert.ok(r.till(4000, () => !q.run.on), 'given'); assert.ok(r.now - t0 < 1200); r.run(1500); assert.equal(q.run.hunters[0].phase, 'sleeps', 'the big one has it, and sleeps'); }
  const over = (at: number, flicks: number) => { const { r, q } = coat(1360, 3728); let n = 0; r.till(5000, () => { if (n < flicks && (n ? r.p.vy > -60 && !r.p.grounded : r.p.x > 1800 + at)) { n++; r.flick(0, -80, 70, 560, 330, 2); } return r.p.x > 1990; }); return q.run.on; };
  assert.equal(over(0, 0), false, 'run past him'); assert.equal(over(-40, 1), true); assert.equal(over(-100, 1), false, 'one flick too soon'); assert.equal(over(-100, 2), true); assert.equal(over(-160, 2), true);
});
test('bend (9-7): the thumb slid back and held, the tree bends that way, further for a longer pull; lifted, he flies the other way', () => {
  const pull = (d: number) => { const r = new Thumb('9-7'), q = r.piece('shots'); r.run(300); r.put(1900, 12800); r.run(200); runs(r, 1, 6000, () => q.state === 'on'); r.lift(); r.run(600); const x = r.p.x; r.slide(d, 0, 200, 300, 300); r.run(1500); const k = q.bend.k * q.bend.side, at = r.p.x; assert.equal(q.state, 'on', 'held: nothing flies yet'); r.lift(); r.run(200); return { k, at: at - x, vx: r.p.vx, state: q.state, r, q }; };
  const a = pull(-60), b = pull(-110), c = pull(60); assert.ok(a.k < -0.6 && a.at < -60 && a.vx > 200 && a.state === 'flies'); assert.ok(b.k < a.k && b.vx > a.vx, 'further bent, faster'); assert.ok(c.k > 0.6 && c.vx < -200, 'and the other way round'); assert.ok(a.r.till(5000, () => a.q.state === 'on')); assert.equal(a.q.rows.indexOf(a.q.at), 1, 'on the next tree');
});

// ───────────── two lines for pages that are there already ─────────────
test('warm, its new sentence (4-6): where the eagle has dived the air blows up for some four seconds: a flick up and the thumb held, and the open leaf rises in it; not held he drops, and so does a held leaf once it is still again', () => {
  const jump = (blowing: boolean, held: boolean) => { const r = new Thumb('4-6'), q = r.piece('gusts'), blows = () => q.lifts(2100, 6300); r.run(200); r.put(1940, 6400); r.run(200); r.till(20000, () => !blows()); assert.ok(r.till(20000, () => blows()), 'she has dived'); if (!blowing) { r.till(9000, () => !blows()); } r.put(2100, 6500); r.run(100); if (held) r.slide(0, -80, 80, 560, 330, 2); else r.flick(0, -80, 80, 560, 330, 2); let top = Infinity; r.run(2500, () => { top = Math.min(top, r.p.y); }); return top; };
  const rises = jump(true, true); assert.ok(rises < 6000, `over the ledge: up to ${rises | 0}`); assert.ok(jump(true, false) > 6380); assert.ok(jump(false, true) > 6380);
});
test('still, its new line (6-6): the thumb lifted by a hanging pod, Flicker flies over and sits down in it, and it shines; who goes by calls nobody', () => {
  const r = new Thumb('6-6'), q = r.piece('lanterns'); r.run(300); r.put(6960, 770); r.run(200); runs(r, 1, 3000, () => r.p.x > 7120); assert.equal(q.seat, -1); r.lift(); assert.ok(r.till(5000, () => q.mode === 'sit')); r.run(300); assert.equal(q.seat, 0); assert.ok(q.lanterns[0].lit);
  const z = new Thumb('6-6'), p = z.piece('lanterns'); z.run(300); z.put(6960, 770); z.run(200); runs(z, 1, 3000, () => z.p.x > 7150); z.on(-100, 0, 60); z.run(2500); assert.equal(p.seat, -1);
});
