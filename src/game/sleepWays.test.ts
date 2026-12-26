/** 8-7's gray toy as it is laid (direct/sleepwalkHarness.ts; ENG-W6HERD), on the rule alone. A way back: from every floor he may stand on there is a way down to every gap below, for whoever still sleeps there (W8-PITCH-2 was locked out
 *  upstairs in the meeting). Nobody walks off a bough's end while he hangs elsewhere. And Dot, the eighth, comes to him from either last gap, and is never left standing without a sign */
import assert from 'node:assert/strict';
import test from 'node:test';
import { sleepLayout, TREE, type SleepWay } from './direct/sleepwalkHarness.ts';
import { Sleepwalk, type Box, type Him, type SleepRow } from './sleepwalk.ts';

const DT = 1 / 30, BODY = 44, rowOf = (way: SleepWay): SleepRow => { const row = sleepLayout(way).sleepwalk!; return row.ground?.up ?? row; };
/** the gaps he can get to from this floor, going only along and down */
function below(row: SleepRow, from: Box): Set<number> {
  const seen = new Set<Box>(), gaps = new Set<number>(), todo = [from], wall = (x: number, y: number) => row.boxes.some((b) => x > b.x0 && x < b.x1 && b.y < y - 30 && b.bottom > y - 60);
  const fall = (x: number, y: number) => { const g = row.gaps.map((q, i) => ({ q, i })).filter(({ q }) => q.y > y + 10 && x > q.x0 && x < q.x1).sort((p, q) => p.q.y - q.q.y)[0]?.i ?? -1, b = row.boxes.filter((q) => q.y > y + 10 && x >= q.x0 && x <= q.x1).sort((p, q) => p.y - q.y)[0]; if (g >= 0 && (!b || row.gaps[g].y <= b.y)) at(g); else if (b) todo.push(b); };
  const at = (g: number) => { if (gaps.has(g)) return; gaps.add(g); const G = row.gaps[g]; for (const b of row.boxes) if (b.y === G.y && (b.x1 === G.x0 || b.x0 === G.x1)) todo.push(b); fall((G.x0 + G.x1) / 2, G.y); };
  while (todo.length) {
    const b = todo.pop()!; if (seen.has(b)) continue; seen.add(b);
    for (const d of [-1, 1]) {
      const e = d < 0 ? b.x0 : b.x1, g = row.gaps.findIndex((q) => q.y === b.y && (d < 0 ? q.x1 : q.x0) === e); if (g >= 0) { at(g); continue; }
      if (wall(e + d * 4, b.y) || wall(e + d * BODY, b.y) || row.boxes.some((q) => q !== b && q.y === b.y && q.x0 < Math.max(e, e + d * BODY) && q.x1 > Math.min(e, e + d * BODY))) continue; fall(e + d * (BODY / 2), b.y);
    }
  }
  return gaps;
}
for (const way of ['tree', 'five', 'six', 'level', 'meet', 'bridge', 'ground'] as const) test(`${way}: from every floor there is a way down to every gap below it`, () => {
  const row = rowOf(way), tops = row.boxes.filter((b) => b.x1 - b.x0 > 40 && !row.boxes.some((q) => q !== b && q.x0 <= b.x0 && q.x1 >= b.x1 && q.y < b.y && q.bottom > b.y));
  for (const b of tops) { const can = below(row, b); row.gaps.forEach((g, i) => { if (g.y > b.y + 10) assert.ok(can.has(i), `${way}: from the floor at ${b.x0}..${b.x1}, ${b.y} down to the gap at ${g.x0}, ${g.y}`); }); }
});
test('the check is not blind: the upper floor of the meeting from wall to wall, and there is no way down', () => {
  const row = rowOf('meet'), up = row.boxes.find((b) => b.y === row.nest.y)!, W = row.tree!, shut: Box = { ...up, x0: W.x0 + 24, x1: W.x1 - 24 };
  assert.equal(below({ ...row, boxes: row.boxes.map((b) => (b === up ? shut : b)) }, shut).size, 0); assert.equal(below(row, up).size, 1);
});
/** the tree with everybody on their way up to floor k: the three to the left, the four to the right */
function onto(k: number): Sleepwalk {
  const r = new Sleepwalk(rowOf('tree')), y = TREE.foot - TREE.storey * k; r.crossed.fill(3);
  r.walkers.forEach((w, i) => { const three = i < 3, ls = r.row.ladders!, l = ls.findIndex((q) => q.y1 === y && (q.dir === 0 || q.dir === (three ? (k === 3 ? -1 : 1) : k === 3 ? 1 : -1))); Object.assign(w, { how: 'climbs', ladder: l, x: ls[l].x1 ?? ls[l].x, y: y + 60 + 21 * (three ? i : i - 3), rung: k - 1, across: k - 1, side: three ? 1 : -1, dir: three ? 1 : -1 }); });
  return r;
}
for (const k of TREE.walls) test(`floor ${k + 1}: he hangs in the only gap there: the other bunch sleeps on, however long, and walks off no bough`, () => {
  const r = onto(k), y = TREE.foot - TREE.storey * k, gap = r.row.gaps.findIndex((g) => g.y === y), g = r.row.gaps[gap], hang: Him = { x: (g.x0 + g.x1) / 2, y: y + 6, vx: 0, vy: 90, grounded: false }, end = r.row.ends!.find((e) => e.y === y)!;
  // (he lands on that floor beside them first, as W8-PITCH-2 did, and only then goes to the gap)
  for (let t = 0; t < 0.3; t += DT) r.step(DT, { x: 665, y, vx: 0, vy: 0, grounded: true });
  r.take(gap, hang); for (let t = 0; t < 45; t += DT) r.step(DT, hang);
  assert.equal(r.log.filter((e) => e.what === 'falls').length, 0); const wait = r.walkers.filter((w) => w.nap || w.how === 'climbs'); assert.ok(wait.length >= 3); assert.ok(r.want(hang)!.waits, 'and he is told'); assert.ok(r.idle > 4);
  // (he goes and stands at the bough's end: now they come, and he turns them)
  r.leave(); for (let t = 0; t < 8; t += DT) r.step(DT, { x: end.x - 34 * end.dir, y, vx: 0, vy: 0, grounded: true }); assert.ok(r.log.some((e) => e.what === 'bump')); assert.equal(r.log.filter((e) => e.what === 'falls').length, 0);
});
for (const k of TREE.walls) test(`floor ${k + 1}: he only runs by their way, or he goes to the other gap while they come: nobody ever walks off it`, () => {
  const r = onto(k), y = TREE.foot - TREE.storey * k, gap = r.row.gaps.findIndex((g) => g.y === y), g = r.row.gaps[gap], hang: Him = { x: (g.x0 + g.x1) / 2, y: y + 6, vx: 0, vy: 90, grounded: false }, end = r.row.ends!.find((e) => e.y === y)!, falls = () => r.log.filter((e) => e.what === 'falls').length;
  for (let t = 0; t < 0.6; t += DT) r.step(DT, { x: end.x - (40 + 285 * t) * end.dir, y, vx: -285 * end.dir, vy: 0, grounded: true }); r.take(gap, hang); for (let t = 0; t < 8; t += DT) r.step(DT, hang); assert.equal(falls(), 0, 'he ran by');
  // (now he stands there, they come, and he goes: those who are under way sit down before the end, once)
  r.leave(); while (!r.walkers.some((w) => w.how === 'walks' && w.y === y && w.dir === end.dir)) r.step(DT, { x: end.x - 34 * end.dir, y, vx: 0, vy: 0, grounded: true }); r.take(gap, hang); for (let t = 0; t < 8; t += DT) r.step(DT, hang);
  const sat = () => r.log.filter((e) => e.what === 'sits').length, n = sat(); assert.ok(n >= 1 && n <= 4); for (let t = 0; t < 40; t += DT) r.step(DT, hang); assert.equal(sat(), n); assert.equal(falls(), 0);
  // (and he comes back: they get up, and he turns them)
  r.leave(); for (let t = 0; t < 8; t += DT) r.step(DT, { x: end.x - 16 * end.dir, y, vx: 0, vy: 0, grounded: true }); assert.equal(falls(), 0); assert.ok(r.log.some((e) => e.what === 'bump'));
});
for (const [side, last] of [['left', 0], ['right', 1], ['neither', 2]] as const) test(`the end, his last gap ${side}: Dot gets to bed`, () => {
  const r = new Sleepwalk(rowOf('tree')), gs = r.row.gaps.map((g, i) => ({ g, i })).filter(({ g }) => g.y === r.row.nest.y).sort((a, b) => a.g.x0 - b.g.x0), hang = (i: number): Him => ({ x: (r.row.gaps[i].x0 + r.row.gaps[i].x1) / 2, y: r.row.nest.y + 6, vx: 0, vy: 90, grounded: false });
  r.walkers.forEach((w) => Object.assign(w, { how: 'home', t: 2 })); const him: Him = last < 2 ? hang(gs[last].i) : { x: r.row.nest.x, y: r.row.nest.y, vx: 0, vy: 0, grounded: true }; if (last < 2) r.take(gs[last].i, him);
  for (let t = 0; t < 6; t += DT) r.step(DT, him);
  if (last < 2) { assert.ok(r.done, 'he only had to stay where he was'); return; }
  assert.ok(!r.done); assert.equal(r.log.filter((e) => e.what === 'falls').length, 0, 'she never steps out'); const q = r.want(him)!; assert.equal(q.gap, gs[0].i); assert.ok(q.waits); assert.ok(r.idle > 1.5, 'and he is told');
  const go = hang(q.gap); r.take(q.gap, go); for (let t = 0; t < 4; t += DT) r.step(DT, go); assert.ok(r.done);
});
for (const [way, n] of [['five', 5], ['six', 6]] as const) test(`${way}: the fireflies bring whom he did not find, one after the other, and only then comes Dot`, () => {
  const r = new Sleepwalk(rowOf(way)), g = r.row.gaps.findIndex((q) => q.y === r.row.nest.y), G = r.row.gaps[g], him: Him = { x: (G.x0 + G.x1) / 2, y: G.y + 6, vx: 0, vy: 90, grounded: false }; assert.equal(r.walkers.length, n);
  // (not before the last of his own is in bed)
  r.walkers.forEach((w, i) => { if (i) Object.assign(w, { how: 'home', t: 2 }); }); r.walkers[0].t = -99; r.take(g, him); for (let t = 0; t < 3; t += DT) r.step(DT, him); assert.equal(r.brought, 0);
  Object.assign(r.walkers[0], { how: 'home', t: 0 }); for (let t = 0; t < 12; t += DT) r.step(DT, him);
  const at = (what: string) => r.log.filter((e) => e.what === what).map((e) => e.t); assert.equal(r.brought, 7 - n); assert.equal(r.walkers.filter((w) => w.how === 'home' && w.den >= 0).length, 7); assert.equal(at('eighth').length, 1); assert.ok(at('home').slice(0, 7 - n).every((t) => t < at('eighth')[0])); assert.ok(r.done);
});
test('he turns them too early, and they come to the edge of the gap that is the others\': they turn there again, and sit down on their own way', () => {
  const k = TREE.walls[0], r = onto(k), y = TREE.foot - TREE.storey * k, end = r.row.ends!.find((e) => e.y === y)!; r.walkers.forEach((w) => { if (w.den) Object.assign(w, { how: 'home', t: 9 }); });
  const him: Him = { x: 560, y, vx: 0, vy: 0, grounded: true }; while (!r.walkers.some((w) => w.how === 'walks' && w.y === y)) r.step(DT, { ...him, x: end.x - 34 * end.dir }); for (let t = 0; t < 2.5; t += DT) r.step(DT, him); // (he stands in the opening, they come, and he runs to meet them)
  assert.ok(r.log.some((e) => e.what === 'bump')); for (let t = 0; t < 25; t += DT) r.step(DT, { ...him, x: 700, y: y + 150 });
  const own = r.walkers.filter((w) => w.den === 0); assert.ok(own.every((w) => w.how === 'sits' && w.dir === end.dir && w.x < 484), own.map((w) => `${w.how} ${w.x}`).join(', ')); assert.equal(r.log.filter((e) => e.what === 'falls').length, 0); assert.equal(r.want({ ...him, y: y + 150 })!.gap, -1);
});
test('he turns them too early, and hangs in the gap that is the others\': they come to its edge, and turn there; not one steps on him', () => {
  for (const k of TREE.walls) {
    const r = onto(k), y = TREE.foot - TREE.storey * k, end = r.row.ends!.find((e) => e.y === y)!, gap = r.row.gaps.findIndex((g) => g.y === y), g = r.row.gaps[gap], own = r.walkers.filter((w) => !w.den); /* (at both walls it is the three: at the meeting they changed sides) */ r.walkers.forEach((w) => { if (!own.includes(w)) Object.assign(w, { how: 'home', t: 9 }); });
    for (let t = 0; t < 20 && !own.some((w) => w.how === 'walks' && w.y === y); t += DT) r.step(DT, { x: end.x - 34 * end.dir, y, vx: 0, vy: 0, grounded: true }); const mid = 665; for (let t = 0; t < 2.5; t += DT) r.step(DT, { x: mid + end.dir * 105, y, vx: 0, vy: 0, grounded: true }); assert.ok(r.log.some((e) => e.what === 'bump')); assert.ok(own.some((w) => w.dir === -end.dir));
    const hang: Him = { x: (g.x0 + g.x1) / 2, y: y + 6, vx: 0, vy: 90, grounded: false }; r.take(gap, hang); for (let t = 0; t < 30; t += DT) r.step(DT, hang); assert.equal(r.log.filter((e) => e.what === 'on').length, 0, `floor ${k + 1}`); assert.ok(own.every((w) => w.across < w.rung && w.how === 'sits' && w.dir === end.dir)); assert.equal(r.log.filter((e) => e.what === 'falls').length, 0);
  }
});
/** a child who does anything: hangs anywhere, stands anywhere, goes when it likes; `wall`: it may stand in an opening */
const anything = (way: SleepWay, seed: number, wall: boolean, secs: number) => {
  let n = seed; const dice = () => { n = (n * 1103515245 + 12345) & 0x7fffffff; return n / 0x7fffffff; }, r = new Sleepwalk(rowOf(way)), ends = r.row.ends!, floors = r.row.boxes.filter((b) => b.x1 - b.x0 > 40), side: Array<{ den: number; y: number; dir: number }> = [];
  for (let t = 0; t < secs && !r.done; ) {
    // (mostly where somebody is)
    const busy = r.walkers.filter((w) => w.den >= 0 && w.how !== 'home'), at = busy.length ? busy[Math.floor(dice() * busy.length)] : null, y0 = at ? (at.how === 'climbs' ? r.row.ladders![at.ladder].y1 : at.y) : r.row.nest.y, near = (q: { y: number }) => Math.abs(q.y - y0) < 60, G = r.row.gaps.map((g, i) => ({ g, i, y: g.y })).filter(near), F = floors.filter(near); let him: Him, stay = 0.4 + dice() * 5;
    if (dice() < 0.6 && G.length) { const q = G[Math.floor(dice() * G.length)]; him = { x: (q.g.x0 + q.g.x1) / 2, y: q.g.y + 6, vx: 0, vy: 90, grounded: false }; if (r.hangs) r.leave(); r.take(q.i, him); }
    else { const b = F.length ? F[Math.floor(dice() * F.length)] : floors[0]; let x = b.x0 + 10 + dice() * (b.x1 - b.x0 - 20); if (!wall) for (const e of ends) if (Math.abs(e.y - b.y) < 4 && (e.x - x) * e.dir < 150) x = e.x - 150 * e.dir; if (r.hangs) r.leave(); him = { x, y: b.y, vx: 0, vy: 0, grounded: true }; }
    for (; stay > 0; stay -= DT, t += DT) { r.step(DT, him); for (const w of r.walkers) if (w.how === 'climbs' && w.t === 0) { const l = r.row.ladders![w.ladder]; side.push({ den: w.den, y: l.y0, dir: Math.sign(l.x - r.row.nest.x) }); } }
  }
  return { r, side };
};
for (const way of ['level', 'tree'] as const) test(`${way}: whatever he does, nobody gets past a wall without him in the opening, and each bunch keeps its own side`, () => {
  const [a, b] = TREE.walls.map((k) => rowOf(way).ends!.map((e) => e.y).sort((p, q) => q - p).slice(way === 'tree' ? 1 : 0)[TREE.walls.indexOf(k)]); let far = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const no = anything(way, seed * 7919, false, 240); assert.ok(!no.r.done); assert.ok(!no.side.some((s) => s.den === 0 && s.y <= a) && !no.side.some((s) => s.den === 1 && s.y <= b), `seed ${seed}: somebody went up past a wall that was not there`);
    const yes = anything(way, seed * 104729, true, 900); far += +yes.r.done; if (yes.r.done) assert.ok(yes.r.met >= 1 && yes.r.log.some((e) => e.what === 'bump' && e.n === 0), `seed ${seed}: home without the wall, or without the meeting`); for (const s of yes.side) if (s.y === a) assert.equal(s.dir, s.den ? 1 : -1, `seed ${seed}: bunch ${s.den} went up on the other side`);
  }
  assert.ok(far >= 6, `and with him there it can be done: ${far} of 12`);
});
/** the level's last floor but one (index 7): a gap on either side, and behind it a bough that ends in the air */
for (const side of [-1, 1] as const) test(`the last floor but one, ${side < 0 ? 'left' : 'right'}: he is their bridge and then their wall; while he only hangs they sit down at the bough's end, and nobody steps off`, () => {
  const row = rowOf('level'), y = TREE.foot - TREE.storey * 6, gs = row.gaps.filter((g) => g.y === y).sort((a, b) => a.x0 - b.x0), ends = row.ends!.filter((e) => e.y === y).sort((a, b) => a.x - b.x); assert.equal(gs.length, 2); assert.deepEqual(ends.map((e) => e.dir), [-1, 1]);
  const r = new Sleepwalk(row), g = gs[side < 0 ? 0 : 1], end = ends[side < 0 ? 0 : 1], gap = row.gaps.indexOf(g), hang: Him = { x: (g.x0 + g.x1) / 2, y: y + 6, vx: 0, vy: 90, grounded: false }, up = row.ladders!.findIndex((l) => l.y0 === y && Math.abs(l.x - end.x) < 200), falls = () => r.log.filter((e) => e.what === 'falls').length;
  const own = r.walkers.filter((w) => w.den === (side < 0 ? 0 : 1)), k = r.walkers.indexOf(own[0]); r.walkers.forEach((w) => { if (!own.includes(w)) Object.assign(w, { how: 'home', t: 9, x: row.nest.x, y: row.nest.y }); }); own.forEach((w, i) => Object.assign(w, { how: 'walks', slot: undefined, x: row.nest.x - side * i * 18, y, dir: side, t: 0, back: { x: row.nest.x, y, dir: side } })); assert.ok(k >= 0 && up >= 0);
  // (he hangs on: they come over him, find their pegs only on the way back, and sit down at the end)
  r.take(gap, hang); for (let t = 0; t < 20; t += DT) r.step(DT, hang); assert.equal(falls(), 0); assert.ok(own.every((w) => w.how === 'sits' && (w.x - g.x0) * side > 0), own.map((w) => w.how).join()); assert.ok(r.want(hang), 'and he is told');
  // (he comes down in their middle: he is no wall there, they sleep on, and he is told where to stand; it is lit, too. READ-2 stood there 20 s without a word)
  const line = own.map((w) => w.x).sort((a, b) => (a - b) * side), mid: Him = { x: (line[0] + line.at(-1)!) / 2, y, vx: 0, vy: 0, grounded: true }; r.leave(); for (let t = 0; t < 6; t += DT) r.step(DT, mid); assert.ok(own.every((w) => w.how === 'sits')); const ask = r.want(mid)!; assert.ok(ask.gap < 0 && (ask.x - line.at(-1)!) * side > 0); assert.ok(!r.at(ask, mid)); assert.ok(r.idle > 4); assert.ok(r.openings(mid).some((e) => e.x === end.x && e.y === y));
  // (he goes past them and stands there: they get up, he turns them, and up they go)
  r.leave(); const him: Him = { x: end.x - 16 * side, y, vx: 0, vy: 0, grounded: true }; for (let t = 0; t < 12; t += DT) r.step(DT, him); assert.equal(falls(), 0); assert.ok(own.every((w) => w.how === 'climbs' && w.ladder === up), own.map((w) => `${w.how} ${Math.round(w.x)}`).join());
});
test('the last floor but one: while one bunch is still on its way to the bough\'s end nobody sends him to the other gap, though the others wait there (READ-2: the wrong board for half a second)', () => {
  const row = rowOf('level'), y = TREE.foot - TREE.storey * 6, r = new Sleepwalk(row), g = row.gaps.filter((q) => q.y === y).sort((a, b) => a.x0 - b.x0)[0], gap = row.gaps.indexOf(g), hang: Him = { x: (g.x0 + g.x1) / 2, y: y + 6, vx: 0, vy: 90, grounded: false }, lad = row.ladders!.findIndex((l) => l.y1 === y && l.dir === 1 || l.y1 === y && l.from === 1);
  r.walkers.forEach((w, i) => { if (w.den === 0) Object.assign(w, { how: 'walks', slot: undefined, x: 660 - i * 18, y, dir: -1, t: 0, back: { x: 665, y, dir: -1 } }); else Object.assign(w, { how: 'climbs', slot: undefined, ladder: lad, rung: 5, across: 5, side: -1, nap: true, x: 690, y: y + 20 * (i - 2), dir: 1 }); });
  const own = r.walkers.filter((w) => w.den === 0); r.take(gap, hang); let seen = 0;
  for (let t = 0; t < 20 && !own.every((w) => w.how === 'sits'); t += DT) { r.step(DT, hang); if (own.every((w) => w.x < g.x0) && own.some((w) => w.how === 'walks')) { seen++; const q = r.want(hang); assert.ok(q && q.gap < 0 && q.x < g.x0, `asked for at ${q?.x}`); assert.ok(r.idle < 0.2); } } assert.ok(seen > 5, `${seen}`);
});
/** every pile he may come down in, on every floor of the level: they sit at a bough's end (the two walls, both ends of the last floor but one), so many of them; or two rows at the meeting face the gap */
const PILES = (() => { const row = rowOf('level'); return row.ends!.filter((e) => row.boxes.some((b) => b.y === e.y && (b.x0 === e.x || b.x1 === e.x) && b.y > row.nest.y)).flatMap((e) => [1, 2, 3, 4].map((n) => ({ e, n }))); })();
test('there are such piles on three floors, and one floor has two', () => { assert.deepEqual([...new Set(PILES.map(({ e }) => `${e.y} ${e.dir}`))].length, 4); });
for (const { e, n } of PILES) test(`at the bough's end ${e.dir < 0 ? 'left' : 'right'} on y ${e.y}, ${n} of them: wherever in the pile he stops, they get up, or he is told`, () => {
  const row = rowOf('level'); for (let off = 12; off < 230; off += 6) {
    const r = new Sleepwalk(row), who = r.walkers.filter((w) => w.den === (n > 3 ? 1 : 0)).slice(0, n), rung = 9; r.walkers.forEach((w) => { if (!who.includes(w)) Object.assign(w, { how: 'home', t: 9, x: row.nest.x, y: row.nest.y }); });
    who.forEach((w, i) => { const x = e.x - e.dir * (62 + 22 * i); Object.assign(w, { how: 'sits', slot: undefined, x, y: e.y, dir: e.dir, t: 1, rung, across: rung, seat: x, from: { x, y: e.y }, back: { x: e.x - e.dir * 180, y: e.y, dir: e.dir } }); });
    const him: Him = { x: e.x - e.dir * off, y: e.y, vx: 0, vy: 0, grounded: true }; let moved = false; for (let t = 0; t < 7 && !moved; t += DT) { r.step(DT, him); moved = who.some((w) => w.how !== 'sits'); }
    const q = r.want(him); assert.ok(moved || (r.idle > 4 && q && q.gap < 0 && !r.at(q, him) && (q.x - him.x) * e.dir > -40), `${off} px from the end: ${who.map((w) => `${w.how} ${Math.round(w.x)}`).join()}, told after ${r.idle.toFixed(1)} s, ${q && r.at(q, him)}`);
  }
});
test('the meeting, once they have met: wherever by either row he stops, they answer, or he is told', () => {
  const row = rowOf('level'), y = row.meets![0], g = row.gaps.find((q) => q.y === y)!, floors = row.boxes.filter((b) => b.y === y); let told = 0, stirred = 0;
  for (let x = Math.min(...floors.map((b) => b.x0)) + 16; x < Math.max(...floors.map((b) => b.x1)) - 16; x += 6) { if (x > g.x0 - 6 && x < g.x1 + 6) continue;
    const r = new Sleepwalk(row); r.crossed.fill(3); r.met = 1; r.walkers.forEach((w) => { const d = w.den ? -1 : 1, i = r.walkers.filter((m) => m.den === w.den).indexOf(w), X = (d > 0 ? g.x0 : g.x1) - d * (64 + 22 * i); Object.assign(w, { how: 'in', slot: i, x: X, y, dir: d, t: 2, rung: 3, across: 2, nap: i === 0, back: { x: X, y, dir: d } }); });
    const him: Him = { x, y, vx: 0, vy: 0, grounded: true }; let up = false; for (let t = 0; t < 8 && !up; t += DT) { r.step(DT, him); up = r.stirs.length > 0 || r.piles.length > 0 || r.walkers.some((w) => w.how !== 'in'); }
    const q = r.want(him); if (up) stirred++; else { told++; assert.ok(r.idle > 4 && q && !r.at(q, him), `at ${x}: told after ${r.idle.toFixed(1)} s, there ${q && r.at(q, him)}, ${q?.x}`); }
  } assert.ok(stirred > 3, `${stirred} ${told}`);
});
for (const side of [-1, 1] as const) test(`the last floor but one, ${side < 0 ? 'left' : 'right'}: he need not wait till they sit. As soon as the last of them is off his tummy he may hop over them, and they walk into him`, () => {
  const row = rowOf('level'), y = TREE.foot - TREE.storey * 6, r = new Sleepwalk(row), g = row.gaps.filter((q) => q.y === y).sort((a, b) => (a.x0 - b.x0) * -side)[0], end = row.ends!.find((e) => e.y === y && e.dir === side)!, gap = row.gaps.indexOf(g), hang: Him = { x: (g.x0 + g.x1) / 2, y: y + 6, vx: 0, vy: 90, grounded: false }, own = r.walkers.filter((w) => w.den === (side < 0 ? 0 : 1));
  r.walkers.forEach((w) => { if (!own.includes(w)) Object.assign(w, { how: 'home', t: 9, x: row.nest.x, y: row.nest.y }); }); own.forEach((w, i) => Object.assign(w, { how: 'walks', slot: undefined, x: row.nest.x - side * i * 18, y, dir: side, t: 0, back: { x: row.nest.x, y, dir: side } }));
  r.take(gap, hang); let t = 0; const edge = side < 0 ? g.x0 : g.x1; for (; t < 12 && !own.every((w) => (w.x - edge) * side > 4); t += DT) r.step(DT, hang); assert.ok(own.some((w) => w.how === 'walks'), 'they are on their way still'); const over = t;
  // (a leap of 0.5 s, past them)
  r.leave(); for (let k = 0; k < 15; k++) r.step(DT, { x: hang.x + (end.x - 16 * side - hang.x) * (k / 15), y: y - 70, vx: 300 * side, vy: 0, grounded: false }); const him: Him = { x: end.x - 16 * side, y, vx: 0, vy: 0, grounded: true };
  for (t = 0; t < 12 && !own.every((w) => w.how === 'climbs'); t += DT) r.step(DT, him); assert.ok(own.every((w) => w.how === 'climbs'), own.map((w) => w.how).join()); assert.equal(r.log.filter((q) => q.what === 'falls').length, 0); assert.ok(over < 3 && t < 6, `${over} ${t}`);
});
