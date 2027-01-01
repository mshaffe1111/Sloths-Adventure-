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
  { const r = new Thumb('8-7'), q = r.piece('land_'); r.run(300); const w = q.run.walkers[0]; r.put(1560, 1500); r.run(200); assert.equal(w.dir, 1);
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
test('shimmy (the old line, 2-5, 3-5, 4-4): "Slide down, then flick up" is more than it takes: a slide down alone lets go, and so does a flick up alone; a thumb that only lies there does not', () => {
  for (const s of ['2-5', '3-5', '4-4']) for (const [how, off] of [['down', true], ['flick', true], ['hold', false]] as const) {
    const r = new Thumb(s), q = r.r.ropes[0]; r.r.hang(q, (q.x0 + q.x1) / 2, q.y + 60); r.clear(); r.run(400); assert.ok(r.p.hanging);
    if (how === 'down') r.slide(0, 70, 200, 400, 200); else if (how === 'flick') r.flickUp(); else r.hold(400, 200);
    r.run(450); assert.equal(!r.p.hanging, off, `${s}: ${how}`);
  }
});
