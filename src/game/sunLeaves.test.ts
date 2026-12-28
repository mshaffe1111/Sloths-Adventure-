/** UP OR ON? (sunLeaves.ts; ENG-W5T): the shadow folds the low leaves first, waits where it is told to, and a leaf that folds still holds whoever is on his way to it. Toy level played by the reading hand. */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FORKS, sunLayout, sunLevel, WAY_IN_TREES, SUN_PAINT_TOY, SUN_TOY, sunPaintLayout, sunToyLayout } from './direct/sunHarness.ts';
import { chairToy } from './direct/chairsToy.ts';
import { CROWN, UNDER, trunksOf, underCrown } from './crownArt.ts';
import { GREAT_LEAF, growLeaves, leafCell } from './greatLeafArt.ts';
import { LAMP_LINE, NIGHT, THROW_LINE, type SunPiece } from './pieces/sunPiece.ts';
import { Carried, LastSun, Sun, SUN, sunFaults, type SunRow } from './sunLeaves.ts';
import { sunAfterFall, sunFind, sunHop, sunOldThumb, sunOut, sunPlay, sunStand, sunStepBack, sunThrow, sunUnknowing, sunVine, sunRuns, sunRunsOn, sunSlow, sunStays, sunCard, sunLate } from '../../tools/inspect/sunGames.ts';

const row: SunRow = { floor: 1000, trees: [{ x: 100, y: 1000, edge: 200 }, { x: 900, y: 1000, edge: 690 }], leaves: [{ x: 300, y: 1000, way: 'on' }, { x: 300, y: 800, way: 'up' }, { x: 600, y: 1000, way: 'on' }] };
const run = (s: Sun, secs: number, thumb = true, over = -1) => { for (let i = 0; i < Math.round(secs * 30); i++) s.step(1 / 30, thumb, over, true); };

test('it waits for his thumb, then the low leaf goes and the one over it stays', () => {
  const s = new Sun(row);
  run(s, 3, false);
  assert.equal(s.foot, 200);
  assert.ok([0, 1, 2].every((i) => s.holds(i)));
  run(s, 100 / SUN.v + SUN.droop + 0.1);
  assert.deepEqual([0, 1, 2].map((i) => s.holds(i)), [false, true, true], 'low and near is shut; high at the same place, and low farther on, are open');
});
test('it comes no farther than the next tree lets it before he is there', () => {
  const s = new Sun(row); run(s, 60);
  assert.equal(s.foot, 690);
  assert.ok(s.holds(1), 'the high one is in the sun still');
  s.reach(1); run(s, SUN.looks - 0.1); assert.equal(s.foot, 690, 'and at the tree it gives him time to look');
  run(s, 1); assert.ok(s.foot > 690);
});
test('a leaf that folds waits for whoever is coming down on it, and not for ever', () => {
  const a = new Sun(row), b = new Sun(row), t = 100 / SUN.v + SUN.droop + 0.15;
  run(a, t); run(b, t, true, 0);
  assert.equal(a.holds(0), false); assert.equal(b.holds(0), true);
  run(b, SUN.waits + SUN.droop, true, 0); assert.equal(b.holds(0), false);
});
test('after a fall all is as it was when he came to his last tree', () => {
  const s = new Sun(row); run(s, 4); s.again();
  assert.equal(s.foot, 200); assert.ok(s.holds(0)); run(s, 2, false); assert.equal(s.foot, 200);
});
test('nobody is ever stuck: who stands at his tree till every way is shut sees the sun once more', () => {
  const s = new Sun({ ...row, trees: [row.trees[0], { ...row.trees[1], edge: 1200 }], leaves: row.leaves.map((l) => ({ ...l, of: 0 })) });
  let shut = false, open = false;
  for (let i = 0; i < 40 * 30 && !open; i++) { s.step(1 / 30, i < 60, -1, true); if ([0, 1, 2].every((n) => !s.holds(n))) shut = true; open = shut && s.stands === Infinity; }
  assert.ok(shut && open, 'and it waits for his thumb'); assert.ok([0, 1, 2].every((n) => s.leaves[n].is === 'open'));
});
test('nor who is on a leaf already, waiting to be thrown: then it does not wait for his thumb', () => {
  const s = new Sun(row); for (let i = 0; i < 60; i++) s.step(1 / 30, false, -1, false); assert.ok(s.foot > 300);
});
test('nor who waits for a trunk to pass: its shadow does not wait for him', () => {
  const s = new Sun({ ...row, trees: [{ ...row.trees[0], edge: 75, trunk: { ahead: 200, wide: 50 } }, { ...row.trees[1], edge: 1200 }] });
  s.again(); assert.equal(s.holds(0), false, 'it lies on the first leaf'); let open = false;
  for (let i = 0; i < 3 * 30; i++) { s.step(1 / 30, false, -1, true); open ||= s.holds(0); } assert.ok(open);
});
test('a child who hops on his bough in the dark sees the sun again too (the piece asks where he is, not if he stands)', () => {
  const r = sunHop(); assert.ok(r.dark, 'every way was shut'); assert.ok(r.light, 'and opened again while he hopped');
});
test('every child gets home, whatever it chooses (the hands that were once stuck in the dark)', () => {
  for (const [react, seed, set] of [[9, 5, 'normal'], [15, 9, 'normal'], [15, 1, 'normal'], [15, 10, 'normal'], [9, 1, 'easy'], [15, 1, 'easy']] as const) { const q = sunPlay('all', react, 'new', seed, 240, true, set); assert.ok(q.home && q.still < 5, `${react} ${seed}: home ${q.home}, ${q.still.toFixed(0)} s with nothing to do`); }
});
test('the lesson costs nothing, whatever he does there; and Easy is easier, for every child', () => {
  let normal = 0, easy = 0;
  for (const react of [9, 15]) for (const style of ['new', 'on', 'up', 'read'] as const) for (const seed of [1, 2, 3]) {
    const a = sunPlay('all', react, style, seed, 240, true), b = sunPlay('all', react, style, seed, 240, true, 'easy'), first = a.P.log.findIndex((q) => q.what === 'tree');
    assert.ok(a.home && b.home, `${react} ${style} ${seed}`); assert.ok(!a.P.log.slice(0, first).some((q) => q.what === 'falls'), 'a try lost over the ground'); normal += a.falls; easy += b.falls;
  }
  assert.ok(easy < normal * 0.7, `easy ${easy}, normal ${normal}`);
});
test('on every bough of the level: who stands there and does nothing is in the dark for 2 seconds at most, then the sun is back', () => {
  let dark = 0;
  FORKS.forEach((f, i) => { const r = sunStand(i); assert.equal(r.tree, i, f.is); assert.equal(r.falls, 0); assert.ok(r.most <= 2, `tree ${i} (${f.is}): every way shut for ${r.most.toFixed(1)} s`); if (r.was) dark++; });
  assert.ok(dark >= 8, `it got dark at ${dark} of ${FORKS.length}`);
});
test('the last climb: who looks 0.3 s before each hop gets up it at the first try', () => {
  for (const react of [9, 15]) for (const seed of [1, 2, 3]) { const q = sunPlay('all', react, 'read', seed, 240, false, 'normal', 9); assert.ok(q.home); assert.equal(q.falls, 0, `${react} ${seed}: lost ${q.falls}`); }
});
test('the end: the last sun waits till he has stood in it; then a star; then the leaves are held open one after another; a fall there brings them back', () => {
  const e = new LastSun(3), go = (secs: number, inIt: boolean, on = -1) => { const said: string[] = []; for (let i = 0; i < Math.round(secs * 30); i++) { const q = e.step(1 / 30, inIt, on); if (q) said.push(q); } return said; };
  assert.deepEqual(go(30, false), [], 'he runs past, or never comes: it shines');
  assert.deepEqual(go(SUN.end.stand + SUN.end.go + 0.2, true), ['out', 'star', 'holds']);
  assert.deepEqual([0, 1, 2].map((i) => e.open(i)), [true, false, false]);
  assert.deepEqual(go(1, false, 0), ['holds']); assert.deepEqual([0, 1, 2].map((i) => e.open(i)), [true, true, false]);
  assert.deepEqual(go(1, false, 1), ['holds']); assert.deepEqual([0, 1, 2].map((i) => e.open(i)), [false, true, true]);
  e.again(); assert.deepEqual([0, 1, 2].map((i) => e.open(i)), [true, true, false], 'and from then on one more is open ahead of him (12-26)');
  go(1, false, 0); go(1, false, 1); assert.deepEqual(go(1, false, 2), ['away']);
});
test('a row that cannot be played is named', () => { assert.deepEqual(sunFaults(row), []); assert.equal(sunFaults({ ...row, trees: [row.trees[0]] }).length, 1); });
test('the first fork twice: who looks loses nothing; who always goes low pays for it; who always goes up has no petals', () => {
  for (const react of [9, 15]) {
    const read = sunPlay('first', react, 'read', 1), up = sunPlay('first', react, 'up', 1), on = [1, 2, 3, 4].map((n) => sunPlay('first', react, 'on', n));
    assert.ok(read.home && up.home && on.every((q) => q.home));
    assert.deepEqual([read.falls, up.falls], [0, 0]); assert.ok(on.reduce((n, q) => n + q.falls, 0) >= 3, `on lost ${on.map((q) => q.falls)}`);
    assert.ok(read.petals > up.petals);
  }
});
test('all of it: every hand gets to the treetop, a child among them, and nobody has nothing to do for 4 seconds', () => {
  for (const react of [9, 15]) for (const style of ['read', 'on', 'up', 'new'] as const) for (const seed of [1, 2]) {
    const q = sunPlay('all', react, style, seed, 240, true); // (a child's thumbs, whatever it chooses)
    assert.ok(q.home, `${style} ${react} ${seed} did not get there`); assert.ok(q.falls <= 14, `${style} ${react} ${seed} lost ${q.falls}`); assert.ok(q.still < 4, `${style} ${react} ${seed}: ${q.still} s`);
  }
});
test('the last climb is laid for a thumb that leans late: every step he must make has its near edge within 60 px of straight up', () => {
  FORKS.filter((f) => (f.lean ?? 0) > 4).forEach((f) => {
    const must = [...(f.both ?? f.up), f.next] as ReadonlyArray<readonly [number, number, number?, number?]>; let from = f.on[f.on.length - 1]?.[0] ?? 0;
    must.forEach(([x, up], i, all) => { const half = i === all.length - 1 ? 75 : SUN.wide / 2; assert.ok(Math.abs(x - from) - half <= 60, `${f.is}: to ${x}, ${up} from ${from}`); from = x; });
  });
});
test('after a fall at any tree of the level, who looks 0.3 s before every hop gets to the next one at once by the high way; and so by the low way, but where low is the wrong answer', () => {
  const wrong = new Set<number>();
  FORKS.forEach((f, i) => { for (const react of [9, 15]) for (const looks of [9, 12]) for (const seed of [1, 2]) {
    assert.ok(sunAfterFall(i, react, 'up', seed, looks).there, `tree ${i} (${f.is}): up, react ${react}, looks ${looks}`);
    if (!f.trunk && !sunAfterFall(i, react, 'on', seed, looks).there) wrong.add(i);
  } });
  // (two trees till 12-26. At the trap tree the high way's second leaf hangs in a throw's reach now, so who went low by mistake there and does as Dot says is saved by it: a taught move is never worse than leaving it)
  assert.ok(wrong.size >= 1 && [...wrong].every((i) => FORKS[i].comes === true), `low goes wrong at ${[...wrong]}`);
});
test('the petal beside the first vine: a straight climb goes by it, a leap that leans gets it', () => {
  assert.equal(sunVine('straight').petal, false); for (const up of [90, 150, 210, 280]) assert.equal(sunVine('leans', up).petal, true, `a leap from ${up} over the bough`);
});
test('put back with his thumb still down: he stands, and the shadow with him, till a fresh push', () => {
  const q = sunOldThumb(); assert.equal(q.one.falls, 1); assert.deepEqual(q.four, q.one, 'the old thumb moved something'); assert.ok(q.fresh.x > q.four.x, 'a fresh push moves him'); assert.ok(q.then.foot > q.four.foot, 'and the shadow, a breath later');
});
test('on the real pictures the level has a light and an air of its own; in gray nothing of it, and the leaves are the same', () => {
  const at = (id: string, lay: typeof sunToyLayout) => { const r = chairToy(id, lay, 'normal'); return (r.e.pieces as Array<{ kind: string; ownAir?: boolean; hourBy?(): unknown; dustless?(x: number, y: number): boolean; sun?: Sun }>).find((q) => q.kind === 'sun')!; };
  const paint = at(SUN_PAINT_TOY, sunPaintLayout), gray = at(SUN_TOY, (s) => sunLayout('level', s));
  assert.equal(paint.ownAir, true); assert.equal(gray.ownAir, false);
  // a leaf throws up no dust, a bough does
  const l0 = paint.sun!.row.leaves[0], t0 = paint.sun!.row.trees[1]; assert.equal(paint.dustless!(l0.x, l0.y), true); assert.equal(paint.dustless!(t0.x, t0.y), false);
  // the night: on the real pictures only, not begun at the start, and whole before the first star can be
  const { lit, ...hour } = paint.hourBy!() as { set: string; k: number; near: boolean; lit?: string }; assert.deepEqual(hour, { set: NIGHT.set, k: 0, near: false }); assert.match(lit!, /^255, 150, 24, 0\.\d+$/, 'and the evening gold is asked for, to be laid into its paint once'); assert.equal(gray.hourBy!(), null); assert.ok(NIGHT.over < SUN.end.stand + SUN.end.star); assert.deepEqual(paint.sun!.row, gray.sun!.row);
});
test('leaves one over another share one stem that winds, each on its own arm; a pair is one plant; a leaf alone grows from out of sight; and open, folding and shut are three pictures', () => {
  const stair = Array.from({ length: 8 }, (_, k) => ({ x: 1000 + (k % 2 ? 60 : -60), y: 2000 - k * 130 })), g = growLeaves([...stair, { x: 3000, y: 2000 }, { x: 3020, y: 1850 }, { x: 4000, y: 2000 }]);
  assert.equal(g.stems.length, 1); const st = g.stems[0];
  for (let i = 1; i < st.length; i++) assert.ok(st[i][1] >= st[i - 1][1] && Math.abs(st[i][0] - st[i - 1][0]) < 20, 'the stem has no break and no corner');
  stair.forEach((l, i) => { assert.equal(g.own[i], null); const a = g.arms[i]; if (i === 7) return; assert.ok(Math.abs(a![0][0] - l.x) < 1, 'the arm ends under its leaf'); const e = a![a!.length - 1]; assert.ok(st.some((p) => Math.hypot(p[0] - e[0], p[1] - e[1]) < 1), 'and starts on the stem'); });
  assert.deepEqual([g.own[8]![0], g.own[9]![0], g.own[10]![0]], [Infinity, 2000, Infinity]);
  assert.equal(leafCell(0, true), GREAT_LEAF.lit); assert.equal(leafCell(0, false), GREAT_LEAF.open); assert.equal(leafCell(1, false), GREAT_LEAF.shut); const half = leafCell(0.5, true); assert.ok(half > GREAT_LEAF.open && half < GREAT_LEAF.shut);
});
test('the painted toy: every floor is a treetop of the piece, and none is gray ground; a trunk under each, more under a long one, none under a crown over another', () => {
  const l = sunPaintLayout('normal'); for (const f of l.beats[0].floors!) assert.equal(f.kit, true);
  const low = { x0: 0, x1: 150, y: 1000 }, long = { x0: 700, x1: 1300, y: 1000 }, over = { x0: 60, x1: 210, y: 400 }, all = [low, long, over];
  assert.deepEqual(trunksOf(low, all), [75]); assert.equal(trunksOf(long, all).length, 2); assert.deepEqual(trunksOf(over, all), []);
  const R = l.beats[0].sun!.nook!.room; for (const f of l.beats[0].floors!) if (f.x1 - f.x0 > 60 && !(f.x0 > R.x0 && f.x1 < R.x1 && f.y > R.y0 && f.y < R.y1)) /* (a trunk that stops him is no crown, nor a ledge in the hollow) */ assert.ok(f.x1 - f.x0 + 2 * CROWN.over >= CROWN.bush, 'its two ends never lie over each other');
});
test('no screen shows more than six petals, the widest view (1350 px, a phone held sideways) too', () => {
  for (const r of [sunPaintLayout('normal').beats[0].sun!, sunLevel().row]) { const P = [...r.leaves.filter((l) => l.petal), ...(r.air ?? [])];
  for (const p of P) assert.ok(P.filter((q) => q.x >= p.x && q.x <= p.x + 1350 && Math.abs(q.y - p.y) < 640).length <= 6, `at ${p.x}`); }
});
test('the way in: no shadow till the long bough; there it wakes behind him, comes in while he looks, and is at the lesson in time; the forks after it are the toy\'s own', () => {
  const row = sunLevel().row, k = WAY_IN_TREES; assert.deepEqual(sunFaults(row), []); assert.equal(row.trees.findIndex((t) => t.wakes), k); assert.equal(row.trees.length, k + 1 + FORKS.length + /* the throw's lesson, the hollow */ 2 + 1);
  const S = new Sun(row); for (let i = 1; i < k; i++) { S.reach(i); for (let t = 0; t < 120; t++) S.step(1 / 30, true); assert.ok(S.edge(row.trees[i].y) < row.trees[i].x - 2000, `tree ${i}: none to be seen`); assert.ok(S.leaves.every((l) => l.row.kept || l.row.lamp || l.is === 'open')); }
  S.reach(k); const T = row.trees[k], at = () => T.x - S.edge(T.y); assert.ok(at() > 700 && at() < 1400, `it wakes ${at()} px behind him`); let last = at(); for (let t = 0; t < SUN.wakes.stand * 30; t++) { S.step(1 / 30, false, -1, true); assert.ok(at() <= last + 0.01 && last - at() < 40, 'it comes, and never leaps'); last = at(); }
  assert.ok(last > 100 && last < 300, `it stands ${last} px behind him`); const used = S.leaves.filter((l) => l.row.of! === k - 1); assert.equal(used.length, 2); assert.ok(used.every((l) => l.is !== 'open'), 'both leaves he has just used fold behind him while he looks');
  S.reach(k + 1); for (let t = 0; t < 30; t++) S.step(1 / 30, false, -1, true); assert.ok(Math.abs(S.edge(row.trees[k + 1].y) - row.trees[k + 1].edge) < 12, 'at the lesson it is at its place when he has looked');
});
test('where he starts there is no shadow to be seen, on a phone held upright, however long he stands there, on either setting; nor on his run to the first leaf; planted: as if he had set off already, it comes while he stands', () => {
  for (const s of ['normal', 'easy'] as const) for (const plant of [false, true]) {
    const r = chairToy(SUN_PAINT_TOY, sunPaintLayout, s), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, T = P.sun.row.trees[0];
    // (measured on the page: the lowest corner of his picture on the left lies 123 px behind him, 559 under his feet)
    const clear = () => P.sun.edge(r.p.y + 560) < r.p.x - 125; if (plant) P.sun.stands = 0;
    for (let t = 0; t < 30 * 40; t++) { r.frame({}); if (!plant) assert.ok(clear(), `${s}: it is there after ${(t / 30).toFixed(0)} s`); } if (plant) { assert.ok(!clear()); continue; }
    for (let t = 0; t < 300 && r.p.x < T.x + 60; t++) { r.frame({ right: true, press: r.p.grounded && r.p.vx < 5 && t > 20, jump: true }); assert.ok(clear(), `${s}: on his run, at ${Math.round(r.p.x)}`); } assert.ok(r.p.x >= T.x + 60);
  }
});
test('the level in gray, way in and all: hands that look get home, and the way in takes a quick one about a quarter of a minute', () => {
  for (const [style, seed] of [['read', 1], ['read', 2], ['up', 1]] as const) { const q = sunPlay('level', 9, style, seed); assert.ok(q.home && q.falls <= 2, `${style} ${seed}: ${q.falls} falls`); const t = q.P.log.find((e) => e.what === 'tree' && e.leaf === WAY_IN_TREES + 1)!.t; const plain = (q.P.sun.row.trees[0].x - 420) / 300; assert.ok(t - plain > 13 && t - plain < 20, `${t}, ${plain} of it the plain ground before it (safeStart.test.ts)`); }
});
test('the quiet place: the shadow waits at its door however long he stays; two leaves and he is up; who stands still in the patch of sun has a guest, who walks through has none', () => {
  const row = sunLevel().row, N = row.nook!, T = row.trees[N.tree]; assert.equal(T.rest, true); const S = new Sun(row); S.reach(N.tree); for (let t = 0; t < 30 * 30; t++) S.step(1 / 30, true);
  assert.ok(S.edge(T.y) <= T.edge + 1, 'it stands at the door'); assert.ok(S.leaves.filter((l) => l.row.of === N.tree).every((l) => l.is === 'open'), 'and what is inside stays open');
  const go = (stays: boolean) => { const r = chairToy(SUN_TOY, (s) => sunLayout('level', s), 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece; r.p.x = N.x - 60; r.p.y = N.y; r.p.vx = r.p.vy = 0; P.sun.reach(N.tree);
    for (let t = 0; t < 90; t++) r.frame({ right: !stays || r.p.x < N.x - 6 }); return P.log.filter((q) => q.what === 'rests').length; };
  assert.equal(go(true), 1); assert.equal(go(false), 0);
});
test('the find: only the leaf that folds throws him up there, whenever he jumps again on the way; his best jump off the open leaf never does; and from there he gets on without a fall', () => {
  for (const second of [9, 13, 17, 99]) for (const lean of [-30, 0, 30]) { const a = sunFind(true, second, lean), b = sunFind(false, second, lean); assert.deepEqual([a.has, a.on, a.falls], [true, true, 0], `folding, ${second} ${lean}`); assert.equal(b.has, false, `open, ${second} ${lean}`); }
  for (const second of [9, 13, 17, 99]) for (const lean of [-30, 0, 30]) { assert.equal(sunFind(true, second, lean, true).has, true, `flying by, ${second} ${lean}`); assert.equal(sunFind(false, second, lean, true).has, false, `open, flying by, ${second} ${lean}`); }
});
test('the way out: he brings the light: wherever he stands on a bough or a leaf\'s near side and waits, the next leaf opens, with two lights or with all; the one after it stays shut', () => {
  const O = sunLevel().row.last!.out!, lamps = sunLevel().row.leaves.filter((l) => l.lamp), spots = [...lamps.map((l) => ({ x: l.x, y: l.y, half: SUN.wide / 2 })), ...O.boughs.map((b) => ({ x: (b.x0 + b.x1) / 2, y: b.y, half: (b.x1 - b.x0) / 2 }))].sort((a, b) => a.x - b.x);
  const first = lamps[0]; assert.ok(first.x > O.low[0].x0 && first.x < O.low[0].x1 && O.low[0].y - first.y < 160, 'the first one hangs over solid ground');
  for (const n of [2, 7]) spots.forEach((s, i) => { const next = spots[i + 1]; if (!next || !lamps.some((l) => l.x === next.x)) return; for (const at of s.half < 60 ? [-50, 0, 50] : [s.half - 60, s.half - 10]) {
    const C = new Carried(s.x - 400, s.y); C.n = n; let t = 0; for (; t < 150 && !C.lights(next.x, next.y); t++) C.step(1 / 30, { x: s.x + at, y: s.y }, lamps, null); assert.ok(t / 30 + SUN.lamp.opens < 3, `${n} lights, spot ${i} ${at}: ${t / 30} s`);
    for (; t < 200; t++) C.step(1 / 30, { x: s.x + at, y: s.y }, lamps, null); assert.ok(C.lights(next.x, next.y)); if (s.half < 60) assert.ok(C.lights(s.x, s.y), 'and his own stays open'); const far = spots[i + 2]; if (far && lamps.some((l) => l.x === far.x)) assert.equal(C.lights(far.x, far.y), false, `spot ${i} ${at}: the one after it`);
  } });
  // (no other way up: his best jump is 189, from the long boughs and from their top steps too; and the first bough's trunk, like the others, goes up into its wood)
  for (const [n, b] of [[0, 1], [1, 2]] as const) { const at = O.steps.find((q) => q.x1 === O.boughs[b].x0)!; assert.ok(at.x0 > O.low[n].x0); assert.ok(at.y - O.boughs[b].y > 200, `${at.y - O.boughs[b].y}`); assert.ok(at.y - lamps.filter((l) => l.x < O.boughs[b].x0).at(-1)!.y <= 145, 'the last leaf hangs one good jump over the top step'); }
  assert.ok(O.low[0].y - O.boughs[0].y > 200); for (const l of [sunLevel().layout]) for (const b of O.boughs) { const post = l.beats[0].floors!.find((f) => f.x0 === b.x0 && f.x1 - f.x0 < 60)!; assert.ok(post.y - b.y < 12, 'nobody slips in over it'); }
});
test('the way out, played: who waits never falls; who does not wait falls to the long bough and goes on there, up its steps, loses no try, and is home about as soon; two falls and Dot says her one line; the door is open before he is there', () => {
  let few = 0, all = 0;
  for (const seed of [1, 2, 3]) for (const react of [9, 15]) { const a = sunOut(0, seed, react); assert.deepEqual([a.home, a.drops, a.falls, a.lights, a.openFirst], [true, 0, 0, 5, true], `${seed} ${react}`); assert.ok(a.t > 14 && a.t < 28, `${a.t}`); assert.ok(a.h.most / 30 < 2.4, `he waits ${a.h.most / 30} s`);
    const two = sunOut(0, seed, react, false); assert.ok(two.home && !two.drops && two.t < a.t + 9, `two lights: ${two.t}, all: ${a.t}`); few += two.t; all += a.t; }
  assert.ok(few > all, `with two lights ${few} s in six plays, with all ${all}`);
  for (const hasty of [0.12, 0.3, 1]) for (const seed of [1, 2, 3, 4]) { const b = sunOut(hasty, seed), a = sunOut(0, seed); assert.ok(b.home && !b.falls && b.openFirst); assert.ok(b.drops <= 3, `${hasty} ${seed}: he fell ${b.drops} times`); assert.ok(b.t > a.t - 6 && b.t < a.t + 6, `${hasty} ${seed}: ${b.t}, who waits ${a.t}`); }
  // (who does not wait was a second or more behind till 12-26, for the walk back. The lead: nobody walks back; the long bough leads on, so the low road is about as quick)
  assert.equal(LAMP_LINE.after, 2); assert.ok(LAMP_LINE.text.split(' ').length <= 8);
});
test('at night nobody walks back: whose thumb only pushes right, and hops where something stops him, is home without one step back; at the first trunk the leaf opens over his head, in his picture, within a second and a half (SCOUT-W6: a wall, 900 px too far, and 128 s without a word)', () => {
  for (const s of ['normal', 'easy'] as const) for (const every of [15, 24, 40]) { const q = sunRuns(every, s); assert.ok(q.home && q.t < 20, `${s} ${every}: ${JSON.stringify(q)}`); assert.ok(q.back < 60 && q.seen && q.leaf < 1.5, JSON.stringify(q)); }
});
test('who only ever runs is over the last bough and the bird\'s leaves after two falls at most: after the first the last sun catches him, for 3 s, thumb down or not, and then the bird keeps a leaf ahead (SCOUT-W6: 17 falls in 55 s, and nothing said stand still)', () => {
  for (const s of ['normal', 'easy'] as const) for (const early of [4, 12, 20, 30, 45]) { const q = sunRunsOn(early, s); assert.ok(q.over && q.t < 20 && q.falls <= 2 && q.before === 1, `${s} ${early}: ${JSON.stringify(q)}`); assert.ok(q.held > 2 && q.held < 3.5, `${q.held}`); }
  // (who falls nowhere sees the bird one leaf at a time, as it was)
  const e = new LastSun(5); for (let t = 0; t < 120; t++) e.step(1 / 30, true, -1); assert.deepEqual([0, 1, 2].map((i) => e.open(i)), [true, false, false]); e.again(); assert.deepEqual([0, 1, 2].map((i) => e.open(i)), [true, true, false]);
});
test('whoever does as Dot tells him is thrown: every leaf from the first fork on, that is open when he comes to it, folds under him who stays, within 4 s; and the shadow is back at its place on the next tree when he has looked (ENG-BOTS2: four never did)', () => {
  let asked = 0; for (const s of ['normal', 'easy'] as const) { const row = sunLevel(s).row; row.leaves.forEach((l, i) => { if (l.of === undefined || l.of <= WAY_IN_TREES) return; const q = sunStays(i, s); if (Number.isNaN(q.s)) return; asked++; assert.ok(q.s < 4, `${s}, tree ${l.of}, ${l.way ?? 'both'} ${l.x - row.trees[l.of].x}: ${q.s} s`); if (!row.trees[l.of + 1].lean) assert.ok(q.after < 90, `${s}, tree ${l.of}: ${q.after} px past it`); }); } assert.ok(asked > 80, `${asked}`);
});
test('the golden tree: a slow thumb that does as Dot says is up each of its trees at the third try at the latest: on Easy 0.3 to 0.7 s after it sees the leaf shake, on Normal 0.5; planted: with the old shake and the old patience it was not (READ-2 and ENG-BOTS2)', () => {
  const T = sunLevel().row.trees, up = T.flatMap((t, k) => (t.lean ? [k] : [])); assert.equal(up.length, 4);
  for (const [s, lates] of [['easy', [0.3, 0.5, 0.7]], ['normal', [0.3, 0.5]]] as const) for (const late of lates) for (const k of up) for (const lean of [-20, 0, 20]) { const q = sunSlow(k, late, s, lean); assert.ok(q.up && q.falls <= 2, `${s}, tree ${k}, ${late} s, ${lean}: ${JSON.stringify(q)}`); }
  const W = SUN as unknown as { climb: number; often: { fell: number } }, was = [W.climb, W.often.fell]; W.climb = 0; W.often.fell = 5; try { assert.ok(up.some((k) => { const q = sunSlow(k, 0.5, 'normal'); return !q.up || q.falls > 4; })); } finally { [W.climb, W.often.fell] = was; }
  const n = sunLevel().row, e = sunLevel('easy').row, i = n.leaves.findIndex((l) => l.of === up[0]), j = e.leaves.findIndex((l) => l.of === up[0]); assert.ok(new Sun(n).climbs(i) && !new Sun(n).climbs(0)); assert.ok(Math.abs(new Sun(e).trembles(e.leaves[j]) - new Sun(n).trembles(n.leaves[i]) - 0.3) < 1e-9, 'and longer yet on Easy');
});
test('"I\'ll wait!" is true: while the throw\'s card stands, or one that says so, the shadow and his leaf hold, 3 s at most, and then the leaf shakes its whole time anew; under any other card, or none, nothing waits (READ-2: shut 1.5 s after the promise)', () => {
  for (const s of ['normal', 'easy'] as const) {
    const S = new Sun(sunLevel(s).row), on = S.row.leaves.flatMap((l, i) => (l.of !== undefined && S.climbs(i) && S.needs(i) ? [i] : [])); assert.ok(on.length >= 5);
    for (const i of on) {
      const q = sunCard(i, 0.3, 0.5, 2, s); assert.ok(Math.abs(q.held - 2.5) < 0.05 && q.crept === 0 && q.shook === 0 && Math.abs(q.then - q.long) < 0.07 && !q.leaps, `${s}, leaf ${i}: ${JSON.stringify(q)}`);
      const long = sunCard(i, 0.3, 0, 9, s); assert.ok(long.held <= SUN.card.lies + 0.05 && long.held > 2.9 && Math.abs(long.then - long.long) < 0.07, `a card nobody closes: ${JSON.stringify(long)}`);
    }
    assert.ok(sunCard(on[0], 0.3, 0.5, 2, s, { text: 'Something else.', waits: true }).held > 2.4, 'whatever says that it waits is waited for'); assert.equal(sunCard(on[0], 0.3, 0.5, 2, s, { text: 'Something else.', waits: false }).held, 0);
  }
});
test('a leap up to 0.2 s after the leaf has shut still throws him, as high as one just before it, wherever only the throw gets him on; a third of a second after it is too late (READ-2: 93 px where the throw gives 200)', () => {
  for (const s of ['normal', 'easy'] as const) {
    const S = new Sun(sunLevel(s).row); S.row.leaves.forEach((l, i) => { if (l.of === undefined || !S.climbs(i) || !S.needs(i)) return; const as = sunLate(i, -0.1, s);
      for (const late of [1, 2, 3, 4, 5, 6]) { const q = sunLate(i, late / 30, s); assert.ok(q.thrown && q.top > as.top - 20, `${s}, leaf ${i}, ${late} frames: ${JSON.stringify(q)}, before it ${as.top}`); } assert.ok(!sunLate(i, 0.34, s).thrown); });
  }
});
test('from the throw\'s lesson to the hollow (trees 9 to 15) every leaf shakes at least 0.6 s longer on Easy; at the drop and the crown (12 and 14) who waits half a second after the shake is over at the second try at the latest, their leaves shake that much longer; on Normal nothing has moved', () => {
  const row = sunLevel('easy').row, n = sunLevel().row, slow = [9, 10, 11, 12, 13, 14, 15]; for (const k of slow) { assert.ok(!row.trees[k].lean && row.leaves.filter((l) => l.of === k).every((l) => (l.holds ?? 0) >= 0.6), `tree ${k}`); assert.ok(n.leaves.filter((l) => l.of === k).every((l) => !l.holds || (k === 15 && l.holds === 0.8) || (k === 10 && l.holds === 0.5))); }
  for (const k of [12, 14]) for (const lean of [-20, 0, 20]) { const q = sunSlow(k, 0.5, 'easy', lean); assert.ok(q.up && q.falls <= 1, `tree ${k}, ${lean}: ${JSON.stringify(q)}`); }
});
test('who runs past the leaf of the throw\'s lesson and only hops at the trunk behind it hears Dot too, after three hops (SCOUT-W6: 60 s and not a word)', () => {
  const r = chairToy(SUN_PAINT_TOY, sunPaintLayout, 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, T = P.sun.row.trees, k = T.findIndex((t) => t.throws); P.sun.reach(k); r.p.x = T[k].x + 330; r.p.y = T[k].ground!; let t = 0;
  for (; t < 300 && P.sun.short < THROW_LINE.after; t++) r.frame({ right: true, press: t % 36 === 20, jump: t % 36 >= 20 && t % 36 < 32 }); assert.ok(P.sun.short >= THROW_LINE.after && t / 30 < 8, `${P.sun.short} counted in ${t / 30} s`); assert.ok(!P.log.some((q) => q.what === 'on' || q.what === 'up'), 'and he was never on it');
});
test('the throw is taught before anything needs it: over ground, one leaf, the next bough out of his own reach; who does not know it is up in 18 s at most and loses no try', () => {
  const row = sunLevel().row, k = row.trees.findIndex((t) => t.throws), needs = row.trees.findIndex((t, i) => i > WAY_IN_TREES && i !== k && !row.leaves.some((l) => l.of === i && l.way === 'on') && !t.rest);
  assert.ok(k > 0 && k < needs && k < row.find!.tree, `taught at ${k}, needed at ${needs}`); const T = row.trees[k], L = row.leaves.filter((l) => l.of === k); assert.equal(L.length, 1); assert.ok(L[0].y - row.trees[k + 1].y > 200, 'out of his reach'); assert.ok(T.ground! - T.y < 90 && T.ground! - L[0].y < 90, 'one hop back up');
  for (const react of [4, 9, 15, 24]) for (const rests of [0, 6, 15, 30, 60]) { const q = sunThrow(rests, react); assert.ok(q.up && !q.falls && q.leaps >= 1 && q.t < 18, `${react} ${rests}: ${JSON.stringify(q)}`); }
  assert.ok(THROW_LINE.text.split(' ').length <= 8);
});
test('a fall makes no tree harder: however often he fell there, no first leaf that was open is shut, and a crown\'s shadow lies where it lay (READ-1: a leaf that never opened again)', () => {
  for (const row of [sunLevel().row, sunLevel('easy').row]) row.trees.forEach((_, i) => { const S = new Sun(row); S.reach(i); const open = (): boolean[] => S.leaves.filter((l) => l.row.of === i).map((l) => l.is === 'open'); S.again(); const one = open(), x = S.trunk?.stays ? S.foot + S.trunk.ahead : 0; for (let f = 0; f < 4; f++) { S.again(); open().forEach((o, j) => assert.ok(o || !one[j], `tree ${i}, leaf ${j}, after ${f + 2} falls`)); if (S.trunk?.stays) assert.ok(Math.abs(S.foot + S.trunk.ahead - x) < 0.01); } });
});
test('the wood under the road stands in no rows: some crowns are missing, and hardly two side by side at one height', () => {
  for (const row of [0, 1]) { const all = Array.from({ length: 200 }, (_, n) => underCrown(n, row)), gone = all.filter((c) => !c).length / 200; assert.ok(gone > 0.12 && gone < 0.32, `${gone} of them missing`); let level = 0, pairs = 0; all.forEach((c, i) => { const b = all[i + 1]; if (!c || !b) return; pairs++; if (Math.abs(c.down - b.down) < 14) level++; }); assert.ok(level / pairs < 0.18, `${level} of ${pairs} pairs at one height`); for (const c of all) if (c) assert.ok(c.down > 60, 'never near the road, where one could be taken for a floor'); }
  assert.ok(UNDER.sink.wide > UNDER.sink.at);
});
test('from the low bough under the second flight the first leaf opens over his head, wherever he stands under it, stays open, and is one good jump up (READ-1: it shut for good over the light he brought)', () => {
  const O = sunLevel().row.last!.out!, lamps = sunLevel().row.leaves.filter((l) => l.lamp), low = O.low[1], first = lamps.find((l) => l.x > O.boughs[1].x1)!; assert.ok(low.y - first.y <= 145, `${low.y - first.y} up`);
  for (const n of [2, 6]) for (const dx of [-100, -60, -20, 0, 30, 60, 100]) { const C = new Carried(first.x - 300, first.y); C.n = n; let lit = 0; for (let t = 0; t < 240; t++) { C.step(1 / 30, { x: first.x + dx, y: low.y }, lamps, null); if (t >= 120 && C.lights(first.x, first.y)) lit++; } assert.equal(lit, 120, `${n} lights, he stands ${dx} from it`); }
});
test('nothing he needs stays shut: after a fall he steps back along his bough, however far it goes, and does nothing: the light comes back to a first leaf by itself, every tree, Normal and Easy (DIRECT-64: shut for good behind the small board)', () => {
  const T = sunLevel().row.trees, L = sunLevel().row.leaves; let far = 0; for (const s of ['normal', 'easy'] as const) for (let i = 1; i < T.length - 1; i++) { if (!L.some((l) => l.of === i)) continue; for (const back of [130, 320]) { const q = sunStepBack(i, back, s); far = Math.max(far, q.back); assert.ok(q.most <= 2.5 && q.tree === i, `${s}, tree ${i}, ${back} back: ${JSON.stringify(q)}`); } } assert.ok(far > 250, 'some boughs are long');
});
test('the tower, by thumbs that have not noticed the throw and never wait: up every tree of it, 0.2 to 0.8 s on a leaf; Dot has said her line once by then (DIRECT-64: fourteen falls at one tree, and nobody helped)', () => {
  const T = sunLevel().row.trees; let said = 0; T.forEach((t, i) => { if (!t.lean) return; for (const react of [6, 9, 15, 24]) { const q = sunUnknowing(i, react); assert.ok(q.up && q.t < 75, `tree ${i}, ${react}: ${JSON.stringify(q)}`); assert.ok(q.falls <= 6 && q.said <= 1, JSON.stringify(q)); said += q.said; } }); assert.ok(said >= 4, `${said}`);
});
test('no way down between a bank and the ground that catches him: under every bank with ground after it stands a trunk', () => {
  const l = sunLevel().layout, F = l.beats[0].floors!, row = sunLevel().row; row.trees.forEach((t, i) => { if (!t.ground || !i) return; const g = F.find((f) => f.y === t.ground && f.x1 > t.x + 200)!, post = F.find((f) => f.x1 - f.x0 < 60 && f.x0 >= t.x && f.x1 <= t.x + 75 && f.y > t.y)!; assert.ok(post && g.x0 <= post.x0, `tree ${i}`); assert.ok(t.ground! - (post.y + post.thin!) < 40, 'he does not fit under it'); });
});
test('the last light goes out before his eyes, whatever he did before: who runs through it, or stands in it a blink and leaves, has the evening back (DIRECT-58: the night was up already)', () => {
  const e = new LastSun(5); for (let t = 0; t < 12; t++) e.step(1 / 30, true, -1); assert.ok(e.stood > 0.3 && e.out < 0); for (let t = 0; t < 12; t++) e.step(1 / 30, false, -1); assert.equal(e.stood, 0); assert.equal(e.out, -1);
  const r = chairToy(SUN_PAINT_TOY, sunPaintLayout, 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, T = P.sun.row.trees.at(-1)!, L = P.sun.row.last!; P.sun.reach(P.sun.row.trees.length - 1);
  r.p.x = L.x - 30; r.p.y = T.y; for (let t = 0; t < 10; t++) r.frame({}); for (let t = 0; t < 60 && r.p.x > T.x - 40; t++) r.frame({ left: true }); for (let t = 0; t < 30; t++) r.frame({}); assert.equal(P.hourBy!()!.k, 0, 'he left it: it is evening');
  for (let t = 0; t < 90 && r.p.x < L.x - 4; t++) r.frame({ right: true }); for (let t = 0; t < 30 * 3; t++) r.frame({}); assert.equal(P.hourBy!()!.k, 1, 'he stood in it: it is night'); assert.ok(P.sun.last!.out > 0);
});
test('the throw forgives a blink too early, where only the throw gets him on, and nowhere else; there a leaf folds slower; and it stirs before it folds (DIRECT-58: half a second, and nothing said why)', () => {
  const row = sunLevel().row, i = row.trees.findIndex((t, k) => t.lean && row.leaves.some((l) => l.of === k && l.way === 'on')), at = row.leaves.findIndex((l) => l.of === i && l.way === 'on'), S = new Sun(row); assert.equal(S.needs(at), true); assert.ok(S.trembles(row.leaves[at]) >= SUN.droop + SUN.early.slower); assert.ok(SUN.early.stirs > SUN.early.leap);
  S.reach(i); S.again(); let soon = 0, open = 0; for (let t = 0; t < 30 * 6 && S.leaves[at].is === 'open'; t++) { S.step(1 / 30, true); if (S.leaves[at].is === 'open') { open++; if (S.soon(at, SUN.early.leap)) soon++; else assert.equal(soon, 0, 'only the last of it'); } } assert.ok(soon >= 6 && soon <= 10 && open > soon, `${soon} steps early`);
  const easy = row.leaves.findIndex((l, k) => l.of === 6 && l.way === 'on' && !S.needs(k)); assert.ok(easy >= 0 && S.trembles(row.leaves[easy]) < SUN.droop + SUN.early.slower);
});
test('thrown anywhere on the last bough, or on any that goes on beyond its tree, he has arrived: the last light burns, and after a fall there he is put back on it, never below the tower (DIRECT-58: past its first 95 px nothing had come)', () => {
  for (const s of ['normal', 'easy'] as const) {
    const lay = sunPaintLayout(s), T = sunLevel(s).row.trees, last = T.length - 1, end = lay.beats[0].floors!.find((f) => f.y === T[last].y && f.x0 <= T[last].x && f.x1 >= T[last].x)!; assert.ok(end.x1 - T[last].x > 400, 'it is a long one');
    for (let x = T[last].x - 80; x <= end.x1 - 4; x += 40) {
      const r = chairToy(SUN_PAINT_TOY, sunPaintLayout, s), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece; P.sun.reach(last - 1); r.p.x = x; r.p.y = T[last].y - 60; r.p.vy = 200; r.p.grounded = false; for (let t = 0; t < 20; t++) r.frame({});
      assert.equal(P.sun.tree, last, `${s}: he came down ${Math.round(x - T[last].x)} px along it`); assert.ok(P.sun.last && P.sun.last.out < 0, 'and the last light burns');
      for (let t = 0; t < 30 * 8 && Math.abs(r.p.y - T[last].y) < 300; t++) r.frame({ right: true }); for (let t = 0; t < 30 * 4 && !(r.p.grounded && Math.abs(r.p.y - T[last].y) < 8); t++) r.frame({});
      assert.equal(P.sun.tree, last); assert.ok(Math.abs(r.p.y - T[last].y) < 8 && Math.abs(r.p.x - T[last].x) < 120, `${s}, ${Math.round(x - T[last].x)}: put back at ${Math.round(r.p.x - T[last].x)}, ${Math.round(r.p.y - T[last].y)}`);
    }
    // (and the long one where the shadow wakes: thrown far along it, it wakes all the same)
    const w = T.findIndex((t) => t.wakes); for (const on of [110, 200, 400]) { const r = chairToy(SUN_PAINT_TOY, sunPaintLayout, s), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece; P.sun.reach(w - 1); r.p.x = T[w].x + on; r.p.y = T[w].y - 30; for (let t = 0; t < 20; t++) r.frame({}); assert.equal(P.sun.tree, w, `${on} along`); }
  }
});
test('whoever is lit is in the light: from its middle to its very edge, on both sides, the last light goes out over him, and the quiet place gives him its guest; a step beyond it nothing comes (DIRECT-58)', () => {
  const at = (what: 'last' | 'rest', dx: number) => {
    const r = chairToy(SUN_PAINT_TOY, sunPaintLayout, 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, T = P.sun.row.trees, N = P.sun.row.nook!, L = P.sun.row.last!;
    P.sun.reach(what === 'last' ? T.length - 1 : N.tree); r.p.x = (what === 'last' ? L.x : N.x) + dx; r.p.y = what === 'last' ? T.at(-1)!.y : N.y; r.p.vy = 0; for (let t = 0; t < 30 * 4; t++) r.frame({}); return what === 'last' ? P.sun.last!.out > 0 : P.log.some((q) => q.what === 'rests');
  };
  for (const dx of [-SUN.end.lit + 2, -66, 0, 66, SUN.end.lit - 2]) assert.ok(at('last', dx), `the last light, ${dx}`); assert.ok(!at('last', -SUN.end.lit - 6));
  for (const dx of [-SUN.end.rest + 2, 0, SUN.end.rest - 2]) assert.ok(at('rest', dx), `the quiet place, ${dx}`); assert.ok(!at('rest', -SUN.end.rest - 6));
});
