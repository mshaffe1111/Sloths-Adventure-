/** THE TREE THAT WON'T GO TO BED (nightTree.ts, pieces/nightTreePiece.ts; 8-8; ENG-W6LIGHTS): bump from below, roll into a hollow; a full one is shut; never a dead end; nobody is hurt; one screen */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { NIGHT_TREE_TOY, nightTreeLayout, TREES, type TreeToy } from './direct/nightTreeHarness.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { BEASTS, boughY, HIS, NightTree, TREE, treeFaults, type Beast, type BeastKind, type NightTreeRow, type TreeEvent, type TreeHim } from './nightTree.ts';
import { oneScreenView } from './oneScreen.ts';
import type { NightTreePiece } from './pieces/nightTreePiece.ts';
import { TreeHand } from '../../tools/inspect/treeHand.ts';

/** the pure rules on a tree with short boughs (80 at two ends): the hardest there is */
const SHORT = [{ up: 1, x0: 0, x1: 360 }, { up: 1, x0: 480, x1: 560 }, { up: 2, x0: 0, x1: 80 }, { up: 2, x0: 200, x1: 560 }, { up: 3, x0: 0, x1: 225 }, { up: 3, x0: 335, x1: 560 }];
const TWO = TREES.two, GAPS = [1, 2, 3].map((up) => { const [a, b] = TWO.boughs.filter((q) => q.up === up).sort((p, q) => p.x0 - q.x0); return [up, (a.x1 + b.x0) / 2] as const; });
const DT = 1 / 30, R: NightTreeRow = { ...TREES.all, boughs: SHORT }, L = R.x, F = R.floor, FAR: TreeHim = { x: -9999, y: 9999, vx: 0, vy: 0, grounded: false, steer: 0 };
/** a tree with one of each on it where it is told, and the hollows that are full */
const tree = (put: Array<{ kind: BeastKind; up: number; x: number; d?: -1 | 1; over?: boolean }>, full: number[] = [], easy = false, row: NightTreeRow = R) => {
  const t = new NightTree({ ...row, beasts: put.map((q) => ({ kind: q.kind, hollow: 0 })), hollows: row.hollows }, easy);
  t.beasts.forEach((b, i) => Object.assign(b, { mode: put[i].over ? 'over' : 'stroll', t: put[i].over ? BEASTS[b.kind].lies[t.set] : 0, up: put[i].up, x: L + put[i].x, y: boughY(row, put[i].up), d: put[i].d ?? 1 }));
  full.forEach((k) => { t.hollows[k].full = 90 + k; });
  return t;
};
const H = (up: number, end: -1 | 1) => R.hollows.findIndex((h) => h.up === up && h.end === end);
const run = (t: NightTree, s: number, him: TreeHim | (() => TreeHim) = FAR): TreeEvent[] => { const out: TreeEvent[] = []; for (let i = 0; i < s * 30; i++) out.push(...t.step(DT, typeof him === 'function' ? him() : him).out); return out; };
const bump = (t: NightTree, up: number, x: number) => { const o: TreeEvent[] = []; t.bump(up, L + x, o); return o.map((e) => `${e.what}${e.who ?? ''}`); };
const has = (o: TreeEvent[], what: string) => o.some((e) => e.what === what);
/** he rolls the i-th to `side` for so long at a run, his feet on its bough */
const roll = (t: NightTree, i: number, side: -1 | 1, s: number): TreeEvent[] => { const b = t.beasts[i]; let x = b.x - side * 60; return run(t, s, () => { x += (side * 285) / 30; if (b.up >= 0) x = side > 0 ? Math.min(x, b.x - 20) : Math.max(x, b.x + 20); return { x, y: b.y, vx: side * 285, vy: 0, grounded: true, steer: side }; }); };

test('so near is near enough and no nearer: 45 px from his head it goes over, 46 it does not; and her first bump is not forgotten when she runs up the bark', () => {
  for (const s of [-1, 1]) { const t = tree([{ kind: 'tayra', up: 2, x: 300 }]); assert.deepEqual(bump(t, 2, 300 + s * 46), ['bump', 'startled0']); const u = tree([{ kind: 'tayra', up: 2, x: 300 }]); assert.deepEqual(bump(u, 2, 300 + s * 45), ['bump', 'over0']); }
  // (every hollow from her storey down is full: up the bark she goes, and one more is enough)
  const o = tree([{ kind: 'ocelot', up: 1, x: 200 }], [H(0, -1), H(0, 1), H(1, -1), H(1, 1)]); assert.deepEqual(bump(o, 1, 200), ['bump', 'cross0']);
  for (let f = 0; f < 600 && o.beasts[0].up !== 2; f++) o.step(DT, FAR); assert.equal(o.beasts[0].up, 2); assert.deepEqual(bump(o, 2, o.beasts[0].x - L), ['bump', 'over0']);
});
test('the lowest bough: when nothing over it is open she stays up on it and paces, his to bump, and does not run off its short end at once; and her hops keep to it; with an open one higher up she goes on', () => {
  const low = R.hollows.map((_, i) => i).filter((i) => ![H(1, 1), H(0, -1), H(0, 1)].includes(i));
  for (const kind of ['tayra', 'ocelot', 'harpy'] as const) for (const easy of [false, true]) {
    const on = (full: number[]) => { const t = tree([{ kind, up: 1, x: 530, d: -1 }], full, easy); let f = 0; for (; f < 600 && t.beasts[0].up === 1 && t.beasts[0].x > L + 479; f++) { t.dull = 0; t.step(DT, FAR); } return f / 30; }; // (dull = 0: her walking alone)
    assert.ok(on(low) > TREE.walks - 0.1 && on(low) < TREE.walks + 4, `${kind}: on the short bough ${on(low).toFixed(1)} s`); assert.ok(on([]) < 3, `${kind}: with open ones higher up ${on([]).toFixed(1)} s`);
  }
});
test('she goes up the bark at the end that has the open hollow over it, though the other is nearer; and when nobody can be bumped the next one comes before her time', () => {
  for (const end of [-1, 1] as const) { const full = R.hollows.map((_, i) => i).filter((i) => i !== H(2, end)), t = tree([{ kind: 'tayra', up: 1, x: end < 0 ? 540 : 40 }], full); let f = 0; for (; f < 900 && !t.beasts[0].climb; f++) t.step(DT, FAR); assert.equal(Math.sign(t.beasts[0].x - L - R.w / 2), end, `the open one is at ${end}`); }
  const t = new NightTree({ ...R, every: 60 }, false); let f = 0; for (; f < 3000 && t.beasts[0].mode !== 'stroll'; f++) t.step(DT, FAR);
  Object.assign(t.beasts[0], { mode: 'home', t: 1e9 }); const from = f; for (; f < 3000 && t.beasts[1].mode === 'wait'; f++) t.step(DT, FAR); assert.ok((f - from) / 30 < 5, `the next after ${((f - from) / 30).toFixed(1)} s, not 60`);
});
test('bumped from under it one goes over; a little further off it starts and turns away; on another bough, nothing; an ocelot takes two, however far she walks between; a harpy only while she is down', () => {
  const t = tree([{ kind: 'tayra', up: 2, x: 300 }, { kind: 'tayra', up: 2, x: 390, d: -1 }, { kind: 'tayra', up: 2, x: 540 }, { kind: 'tayra', up: 1, x: 300 }]);
  assert.deepEqual(bump(t, 2, 300 + TREE.on), ['bump', 'over0', 'over1']);
  const u = tree([{ kind: 'tayra', up: 2, x: 300, d: 1 }, { kind: 'tayra', up: 2, x: 500 }]); assert.deepEqual(bump(u, 2, 300 + TREE.on + 6), ['bump', 'startled0']); assert.equal(u.beasts[0].d, -1);
  const o = tree([{ kind: 'ocelot', up: 2, x: 300 }]); assert.deepEqual(bump(o, 2, 300), ['bump', 'cross0']); /* (she reels on the spot first) */ run(o, 0.6); const v0 = o.beasts[0].x; run(o, 0.5); assert.equal(o.beasts[0].x, v0, 'she reels where she was hit'); run(o, 0.4); const v = o.beasts[0].x; run(o, 0.5); assert.ok(Math.abs(Math.abs(o.beasts[0].x - v) - BEASTS.ocelot.cross / 2) < 3, 'cross, and quicker');
  assert.deepEqual(bump(o, 2, o.beasts[0].x - L), ['bump', 'over0']);
  const h = tree([{ kind: 'harpy', up: 2, x: 300 }]); for (let i = 0; i < 90 && h.beasts[0].hop < 0; i++) h.step(DT, FAR); assert.deepEqual(bump(h, 2, h.beasts[0].x - L), ['bump'], 'in the air it does not reach her'); for (let i = 0; i < 90 && h.beasts[0].hop >= 0; i++) h.step(DT, FAR); assert.deepEqual(bump(h, 2, h.beasts[0].x - L), ['bump', 'over0']);
});
test('it lies there so long, a second longer each time, for it is late; then it is up, cross and quicker, twice and no more; on Easy longer, and never quicker', () => {
  for (const easy of [false, true]) {
    const t = tree([{ kind: 'tayra', up: 2, x: 400 }], [], easy), b = t.beasts[0], v: number[] = [];
    for (let k = 0; k < 4; k++) { bump(t, 2, b.x - L); let s = 0; for (; s < 20 && !has(run(t, DT), 'up'); s += DT); assert.ok(Math.abs(s - BEASTS.tayra.lies[t.set] - k * TREE.late) < 0.3, `the ${k + 1}. time ${s} s: each time one longer`); run(t, 1); const x = b.x; run(t, 0.2); v.push(Math.round(Math.abs(b.x - x) / 0.2)); Object.assign(b, { x: L + 400, up: 2, y: boughY(R, 2), vy: 0 }); }
    assert.deepEqual(v, easy ? [90, 90, 90, 90] : [117, 144, 144, 144]);
  }
});
test('he rolls it before him into the hollow at that end, and it sleeps, and the hollow is shut, for them and for him; through a gap it goes on on the bough below; he does not push it from the air', () => {
  const t = tree([{ kind: 'tayra', up: 2, x: 420, over: true }]), h = t.hollows[H(2, 1)];
  assert.ok(has(roll(t, 0, 1, 1), 'tucked')); assert.deepEqual([t.beasts[0].mode, h.full], ['bed', 0]);
  assert.equal(t.way(h), null); assert.equal(t.way(t.hollows[H(2, -1)]), null, 'and so is the way through it');
  const d = tree([{ kind: 'tayra', up: 3, x: 160, over: true }]); roll(d, 0, 1, 0.9); run(d, 0.6); assert.ok(d.beasts[0].up === 2 && d.beasts[0].mode === 'over', `${d.beasts[0].up}`);
  const a = tree([{ kind: 'tayra', up: 2, x: 420, over: true }]), x = a.beasts[0].x; run(a, 0.3, { x: x - 20, y: a.beasts[0].y - 6, vx: 285, vy: -100, grounded: false, steer: 1 }); assert.equal(a.beasts[0].x, x);
});
test('rolled at a full one it rolls back past him, and at plain bark too, so he can always turn it round; but at a full one it has 2 s left on Normal; on Easy all its time', () => {
  for (const easy of [false, true]) {
    const t = tree([{ kind: 'tayra', up: 2, x: 420, over: true }], [H(2, 1)], easy), left = t.beasts[0].t, o = roll(t, 0, 1, 0.5); assert.ok(has(o, 'full') && !has(o, 'up')); assert.equal(t.hollows[H(2, 1)].full, 90 + H(2, 1)); run(t, 0.6);
    assert.ok(t.beasts[0].mode === 'over' && t.beasts[0].x < L + 480, `back past him, ${t.beasts[0].x - L}`); const up = has(run(t, 2.4), 'up'); assert.equal(up, !easy); assert.ok(!easy || t.beasts[0].t > left - 3.2);
  }
  const b = tree([{ kind: 'tayra', up: 2, x: 420, over: true }], [], false, { ...TWO, boughs: SHORT }); roll(b, 0, 1, 0.5); const wall = b.beasts[0].x; run(b, 0.6, { x: L + 520, y: b.beasts[0].y, vx: 0, vy: 0, grounded: true, steer: 1 }); assert.ok(b.beasts[0].mode === 'over' && b.beasts[0].x < Math.min(wall, L + 500), `past him, from ${wall - L} to ${b.beasts[0].x - L}`);
});
test('a hand that is late: a second bump leaves the one that lies where it lies; bumped as she sits by an open hollow she stays by it; her time stands still while she rolls; and he takes along the one he lands on', () => {
  const t = tree([{ kind: 'tayra', up: 2, x: 300, over: true }]); for (const x of [270, 300, 330]) { bump(t, 2, x); run(t, 0.4); } assert.equal(t.beasts[0].x, L + 300);
  // (up the bark she sits against it, 26 px in: 2 left is open)
  const s = tree([{ kind: 'harpy', up: 2, x: 26 }]); s.beasts[0].sits = 1; bump(s, 2, 26); run(s, 1); assert.ok(s.beasts[0].mode === 'over' && s.beasts[0].x < L + 40, `by it still: ${s.beasts[0].x - L}`); assert.ok(has(roll(s, 0, -1, 0.6), 'tucked'));
  const w = tree([{ kind: 'tayra', up: 0, x: 100, over: true }]); w.beasts[0].t = 0.5; roll(w, 0, 1, 1.2); assert.ok(w.beasts[0].mode === 'over', 'nobody gets up out of his paws'); assert.ok(has(run(w, 3), 'up'));
  const a = tree([{ kind: 'tayra', up: 1, x: 490, over: true }]), q = a.beasts[0]; let x = q.x + 6; run(a, 0.4, () => { x += 285 / 30; return { x, y: q.y, vx: 285, vy: 0, grounded: true, steer: 1 }; }); assert.ok(q.mode === 'bed' || q.x > L + 500, `with him to the right: ${q.x - L}`);
});
test('the crossness wears off, a step every 8 s, and all of it in the tree; a harpy coming down where the bough still shakes goes over; and one long on her feet sits down and yawns', () => {
  const t = tree([{ kind: 'tayra', up: 2, x: 400 }], [H(2, 1), H(2, -1)]), b = t.beasts[0]; b.times = 2; b.calm = 7.5; run(t, 0.4); assert.equal(b.times, 2); run(t, 0.3); assert.equal(Number(b.times), 1); assert.equal(b.mode, 'stroll'); assert.ok(b.calm < 0.3, 'and eight seconds more for the next');
  const h = tree([{ kind: 'harpy', up: 2, x: 230 }]), q = h.beasts[0]; for (let i = 0; i < 90 && q.hop < 0.4; i++) h.step(DT, FAR); assert.deepEqual(bump(h, 2, q.from + q.far - L), ['bump']); assert.ok(has(run(h, 0.4), 'over'), 'where she was going to land');
const y = tree([{ kind: 'tayra', up: 3, x: 60 }]), z = y.beasts[0]; z.awake = 11; run(y, 0.9); assert.ok(z.sits <= 0); run(y, 0.3); const at = z.x; assert.ok(z.sits > 2 && z.yawn >= 0, 'twelve seconds on her feet'); run(y, 1); assert.equal(z.x, at); assert.deepEqual(bump(y, 3, z.x - L), ['bump', 'over0']);
});
test('NEVER A DEAD END: where every hollow from her storey down is full she goes up the bark, of herself and when she is rolled at it, under an open one if there is one, and sits a while; and from any place, whatever is full, somebody gets to a storey with an open one', () => {
  const low = [H(0, -1), H(0, 1), H(1, -1), H(1, 1)], t = tree([{ kind: 'tayra', up: 1, x: 300, over: true }], [...low, H(2, 1)]);
  assert.ok(has(roll(t, 0, -1, 1.5), 'climbs')); run(t, 1); assert.ok(t.beasts[0].up === 2 && t.beasts[0].sits > 0 && t.beasts[0].x < L + 80, 'up on the stub, by the open one'); const x = t.beasts[0].x; run(t, 0.5); assert.equal(t.beasts[0].x, x, 'she sits');
  // (dull = 0: her walking alone is asked here, not that she nods off when nothing happens)
  // (all the ways the hollows can be full with one or two open, she strolling on every storey, by herself: she comes to an open one's storey, and is not for ever where no bump tells)
  let n = 0, longest = 0;
  for (let a = 0; a < 8; a++) for (let b = a; b < 8; b++) for (const kind of ['tayra', 'ocelot', 'harpy'] as const) for (const up of [0, 1, 2, 3]) {
    const full = R.hollows.map((_, i) => i).filter((i) => i !== a && i !== b), s = tree([{ kind, up, x: up === 2 ? 400 : 100 }], full), q = s.beasts[0], want = new Set([R.hollows[a].up, R.hollows[b].up]); let dark = 0, there = false; n++;
    for (let f = 0; f < 60 * 30; f++) { s.dull = 0; s.step(DT, FAR); if (q.mode === 'stroll' && q.up > 0) dark = 0; else dark += DT; longest = Math.max(longest, dark); if (q.up > 0 && want.has(q.up)) there = true; }
    assert.ok(there || (want.size === 1 && want.has(0)), `${kind} from ${up}, open ${a} ${b}: never there`);
  }
  assert.ok(n === 432 && longest < 7, `${n}: nobody to bump for ${longest.toFixed(1)} s`);
});
test('the way in: through the tree on its own storey; from the foot always up, to the highest that is open, never round and round down there', () => {
  const t = tree([]); assert.equal(t.way(t.hollows[H(2, -1)]), t.hollows[H(2, 1)]); assert.equal(t.way(t.hollows[H(0, -1)]), t.hollows[H(3, 1)]);
  t.hollows[H(3, 1)].full = 1; t.hollows[H(3, -1)].full = 2; assert.equal(t.way(t.hollows[H(0, -1)]), t.hollows[H(2, 1)]);
  for (const h of t.hollows) if (h.up) h.full = 1; assert.equal(t.way(t.hollows[H(0, -1)]), null);
});
test('the hollow log: everybody who has a floor under them goes over; so many times, and it has split', () => {
  const t = tree([{ kind: 'tayra', up: 3, x: 100 }, { kind: 'ocelot', up: 0, x: 400 }, { kind: 'harpy', up: 1, x: 100 }]); t.beasts[2].hop = 0.2; const o: TreeEvent[] = []; t.thump(o);
  assert.deepEqual(o.map((e) => `${e.what}${e.who ?? ''}`), ['log', 'over0', 'over1']); assert.equal(t.log.left, 2);
  t.thump(o); const p: TreeEvent[] = []; t.thump(p); assert.equal(p[0].what, 'split'); const q: TreeEvent[] = []; t.thump(q); assert.deepEqual(q, []);
});

const toy = (what: TreeToy, set: 'normal' | 'easy' = 'normal') => { const r = chairToy(NIGHT_TREE_TOY, () => nightTreeLayout(what), set), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece; return { r, P, T: P.tree }; };
const wait = (r: RealPlay, n: number) => { for (let i = 0; i < n; i++) r.frame({}); };
/** nobody about: only he and the tree (one is asleep for good) */
const alone = (what: TreeToy, set: 'normal' | 'easy' = 'normal') => { const q = toy(what, set); q.T.beasts = [{ ...q.T.beasts[0], mode: 'home', t: 1e9 }]; q.T.him.safe = 9999; return q; };
test('on the engine: under any bough his head stops at it, and bumps it where he is; he is up by every gap in two hops, on both sides of it, both settings; and the sides hold him', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, P, T } = alone('two', set);
    for (const up of [1, 2, 3]) for (const x of [30, 60, 120, 300, 420, 530]) { const b = TWO.boughs.find((q) => q.up === up && x > q.x0 + 20 && x < q.x1 - 20), s = TWO.boughs.find((q) => q.up === up - 1 && x > q.x0 + 10 && x < q.x1 - 10); if (!b || (up > 1 && !s) || (up === 1 && Math.abs(x - 180) < 70)) continue; const n = P.log.length; r.stand(L + x, boughY(R, up - 1)); wait(r, 6); let top = 9999; for (let f = 0; f < 25; f++) { r.frame({ press: f === 0 || f === 8, jump: true }); top = Math.min(top, r.p.y); } assert.ok(boughY(R, up - 1) - top <= TREE.storey - TREE.thick - TREE.tall + 1, `${set}: under ${up} at ${x} he rose ${boughY(R, up - 1) - top}`); const e = P.log.slice(n).find((q) => q.what === 'bump'); assert.ok(e && Math.abs(e.x! - L - x) < 4, `bump at ${x}`); }
    for (const [up, g] of GAPS) for (const side of [-1, 1]) for (const k of [7, 9, 11, 13]) { r.stand(L + g + side * 15, boughY(R, up - 1)); wait(r, 6); let ok = false; for (let f = 0; f < 50; f++) { r.frame({ press: f === 0 || f === k, jump: true, right: side > 0 && f > k, left: side < 0 && f > k }); if (r.p.grounded && f > 8) { ok = r.p.y === boughY(R, up); break; } } assert.ok(ok, `${set}: gap ${up}, side ${side}, second hop at ${k}`); }
    r.stand(L + 60, boughY(R, 1)); for (let f = 0; f < 40; f++) r.frame({ left: true }); assert.ok(Math.abs(r.p.x - L - TREE.half) < 1, `no hollow there: the bark holds him (${r.p.x - L})`); void T;
  }
});
test('his paws have a bough\'s end when his second hop comes too soon or too late: up at every one of them, where his feet alone get him up half the time', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r } = alone('two', set); let up1 = 0, n = 0;
    for (const [up, g] of GAPS) for (const side of [-1, 1]) for (const off of [-25, 0, 25]) for (const k of [4, 8, 12, 15]) { if (up > 1 && !TWO.boughs.some((q) => q.up === up - 1 && g + off > q.x0 + 4 && g + off < q.x1 - 4)) continue; r.stand(L + g + off, boughY(R, up - 1)); wait(r, 6); n++; for (let f = 0; f < 60; f++) { r.frame({ press: f === 0 || f === k, jump: true, right: side > 0 && f > k + 5, left: side < 0 && f > k + 5 }); if (r.p.grounded && f > 8) { if (r.p.y === boughY(R, up)) up1++; break; } } }
    assert.ok(n >= 60); assert.equal(up1, n, `${set}: up ${up1} of ${n}`);
  }
});
test('he goes in at an open hollow, and out at the one it leads to; a full one is a wall to him; nobody left up, the last hollow is his: no thumb, and he sleeps; then it is another night', () => {
  const { r, P, T } = alone('two');
  r.stand(L + 60, boughY(R, 3)); let f = 0; for (; f < 60 && !P.log.some((e) => e.what === 'through'); f++) r.frame({ left: true }); for (f = 0; f < 30 && r.p.x < L + 400; f++) r.frame({}); assert.ok(r.p.x > L + 500 && r.p.y === boughY(R, 3), `out at the right: ${r.p.x - L}`);
  T.hollows[0].full = 5; r.stand(L + 60, boughY(R, 3)); for (f = 0; f < 40; f++) r.frame({ left: true }); assert.ok(Math.abs(r.p.x - L - TREE.half) < 1);
  const q = toy('two'); q.T.beasts.forEach((b, i) => { Object.assign(b, { mode: 'bed', hollow: i, x: q.T.hollows[i].x, y: q.T.hollows[i].y }); q.T.hollows[i].full = i; });
  q.r.stand(L + 520, F); q.r.p.vx = 0; wait(q.r, 30); assert.equal(q.T.hollows[2].full, HIS); assert.ok(q.P.hold.hidden && q.P.log.some((e) => e.what === 'his'));
  wait(q.r, Math.round(TREE.snore * 30) + 5); assert.equal(q.T.night, 2); assert.ok(q.T.hollows.every((h) => h.full === null) && !q.P.hold.hidden && q.r.p.y === F);
});
test('nobody is hurt: he and one who is up both yawn, it does not hold him: his thumb pushes and he goes; nobody meets him for a while after; from above he bounces off its back; he can hop over it; never a heart', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, P, T } = toy('two', set), b = T.beasts[0]; r.safe = false; const hp = r.p.hp, put = (x: number, d: -1 | 1) => { Object.assign(b, { mode: 'stroll', up: 1, x: L + x, y: boughY(R, 1), d, yawn: -1, vy: 0, hits: 0 }); };
    T.him.safe = 0; r.stand(L + 200, boughY(R, 1)); put(290, -1); let f = 0; for (; f < 60 && T.him.yawn <= 0; f++) r.frame({}); assert.ok(b.yawn >= 0 && !P.hold.held); const x = r.p.x; for (f = 0; f < 60 && T.him.yawn > 0; f++) { r.frame({ left: true }); assert.ok(!P.hold.held); if (f === 12) assert.ok(r.p.x < x - 40, `his thumb pushed 0.4 s: ${r.p.x - x}`); }
    assert.ok(Math.abs(f / 30 - TREE.yawn[set]) < 0.15, `${f / 30}`); assert.ok(T.him.safe > 1);
    T.him.safe = 0; put(300, 1); const n = P.log.length; r.stand(L + 300, boughY(R, 1) - 20); r.p.vy = 200; r.p.y = boughY(R, 1) - 26; wait(r, 2); assert.ok(P.log.slice(n).some((e) => e.what === 'bounce') && !P.log.slice(n).some((e) => e.what === 'yawn'), P.log.slice(n).map((e) => e.what).join());
    let over = 0; for (const k of [70, 80, 90, 100, 110]) { T.him.safe = 0; r.stand(L + 120, boughY(R, 1)); r.p.vx = 0; put(330, -1); const m = P.log.length; let hop = -1; for (f = 0; f < 50 && r.p.x < b.x + 40; f++) { if (hop < 0 && b.x - r.p.x < k) hop = f; r.frame({ right: true, press: f === hop, jump: hop >= 0 && f - hop < 6 }); } if (!P.log.slice(m).some((e) => e.what === 'yawn')) over++; } assert.ok(over >= 2, `${set}: over it ${over} times of 5`);
    assert.equal(r.p.hp, hp);
  }
});
test('one screen: the whole tree, on every phone, both ways up, and he is 40 px or more; and the view never moves', () => {
  const { r, P } = toy('two'), b = P.oneScreen, e = r.e as unknown as { camera: { x: number; y: number } };
  for (const [w, h] of [[390, 844], [360, 640], [844, 390], [782, 288]]) { const v = oneScreenView(b, w, h); assert.ok(89 * v.zoom >= 40, `${w} x ${h}: ${(89 * v.zoom).toFixed(1)}`); assert.ok(v.x <= b.x0 + 0.01 && v.x + w / v.zoom >= b.x1 - 0.01 && v.y <= b.y0 + 0.01 && v.y + h / v.zoom >= b.y1 - 0.01, `${w} x ${h}: whole`); assert.ok(Math.abs((b.x0 - v.x) - (v.x + w / v.zoom - b.x1)) < 0.01, 'and in the middle'); }
  wait(r, 5); const at = [e.camera.x, e.camera.y]; for (let f = 0; f < 60; f++) r.frame({ left: true, press: f % 20 === 0, jump: true }); assert.deepEqual([e.camera.x, e.camera.y], at);
});
test('played: a hand that looks puts two and three to bed, night after night, both settings; one that only hops never does; and there is somebody to bump all but a few seconds', () => {
  for (const what of ['two', 'three'] as const) for (const set of ['normal', 'easy'] as const) for (const blind of [false, true]) {
    const { r, P, T } = toy(what, set), h = new TreeHand(P, 3, blind, 3); let dark = 0, longest = 0, nights = 0;
    for (let f = 0; f < 120 * 30; f++) { r.frame(h.pad(r.p)); dark = T.calm >= 0 || T.him.bed >= 0 || T.beasts.some((b: Beast) => b.mode === 'over' || (b.mode === 'stroll' && b.up > 0)) ? 0 : dark + DT; if (f > 90) longest = Math.max(longest, dark); }
    nights = P.log.filter((e) => e.what === 'his').length; assert.ok(blind ? nights === 0 : nights >= 1, `${what} ${set}: ${nights} nights`); assert.ok(longest < 5, `${what} ${set}: ${longest.toFixed(1)} s with nobody`);
  }
});
test('a tree that cannot be is refused in words', () => {
  for (const t of Object.values(TREES)) assert.deepEqual(treeFaults(t), []);
  const bad = (q: Partial<NightTreeRow>) => treeFaults({ ...R, ...q }).join('; ');
  assert.match(bad({ w: 700 }), /700 wide: upright he would be under/); assert.match(bad({ boughs: R.boughs.filter((b) => b.up !== 2) }), /no bough on storey 2/); assert.match(bad({ boughs: [...R.boughs, { up: 4, x0: 0, x1: 560 }] }), /a bough on storey 4/);
  assert.match(bad({ boughs: R.boughs.map((b) => (b.up === 1 && b.x0 ? { ...b, x0: 400 } : b)) }), /no gap of 100/); assert.match(bad({ hollows: R.hollows.filter((h) => h.up) }), /no hollow at the foot.*one each, and one for him/); assert.match(bad({ hollows: [...R.hollows.slice(1), R.hollows[1]] }), /two hollows at one end/);
  assert.match(bad({}), /the bough at the left end of storey 2 is 80 long and has a hollow: 150/);
  assert.match(bad({ log: { x: 420, w: 84, over: 96, bumps: 1 } }), /hangs from nothing/); assert.match(bad({ log: { x: 180, w: 84, over: 60, bumps: 1 } }), /he walks under it/); assert.match(bad({ boughs: R.boughs.map((b) => (b.up === 3 && !b.x0 ? { ...b, x0: 40 } : b)) }), /does not reach both ends/);
  assert.throws(() => { const l = nightTreeLayout('two'); l.beats.push({ ...l.beats[0], name: 'again', floors: [] }); layDirect(threadFixtureLevel(NIGHT_TREE_TOY), l, 'normal'); }, /a second night tree/);
});
test('A CHILD IS THE HAND HALF A SECOND LATE: from a fresh start it has three in bed inside 60 s and all seven inside 3 minutes, both settings, whether it reads where she will be or only sees her (tools/inspect/treeFirst.ts plays 24 starts of each)', () => {
  for (const [what, most] of [['three', 60], ['all', 180]] as const) for (const set of ['normal', 'easy'] as const) for (const reads of [true, false]) for (const s of [0, 5, 11]) {
    const { r, P } = toy(what, set), h = new TreeHand(P, 15, false, s * 7 + 3, reads); for (let i = 0; i < s * 7; i++) r.frame(i < s * 3 ? { right: true } : {});
    let f = 0; for (; f < most * 30 && !P.log.some((e) => e.what === 'his'); f++) r.frame(h.pad(r.p)); assert.ok(f < most * 30, `${what} ${set}, start ${s}: not in bed after ${most} s`);
  }
});
test('the ocelot looks before she steps down, 0.7 s, over the spot where she comes down, and each edge once; one that has been bumped does not wait', () => {
  const t = tree([{ kind: 'ocelot', up: 2, x: 300, d: -1 }], [], false, { ...TWO, hollows: R.hollows }), b = t.beasts[0]; let looks = 0, x = 0, to = 0, f = 0; for (; f < 300 && b.up === 2; f++) { t.step(DT, FAR); if (b.peek > 0) { looks++; x = b.x + b.d * 24; to = t.below(b); } }
  assert.ok(Math.abs(looks * DT - 0.7) < 0.1, `${looks}`); for (; f < 600 && b.up < 0; f++) t.step(DT, FAR); assert.ok(b.y === to && Math.abs(b.x - x) < 45, `seen at ${x - L}, down at ${b.x - L}`);
  const c = tree([{ kind: 'ocelot', up: 2, x: 300, d: -1 }]); c.beasts[0].hits = 1; let n = 0; for (let k = 0; k < 90 && c.beasts[0].up === 2; k++) { c.step(DT, FAR); if (c.beasts[0].peek > 0) n++; } assert.equal(n, 0);
});
test('a small tree first: all in bed there, he sleeps, and wakes at the foot of the great one, the whole of it in the picture; and for each one in bed a petal hops out of its hollow, his to have', () => {
  const { r, P } = toy('first'), small = P.tree, e = r.e as unknown as { collectibles: Array<{ arc?: boolean; hidden?: boolean; collected: boolean; x: number; y: number }>; camera: { x: number; y: number } }, petals = () => e.collectibles.filter((q) => q.arc && !q.collected && !q.hidden);
  assert.equal(petals().length, 0); assert.equal(small.r.next!.beasts.length, 7);
  // (one rolled into 2 right by the rules' own hand)
  const b = small.beasts[0], h = small.hollows.find((q) => q.up === 2 && q.end === 1)!; r.stand(h.x - 90, h.y); wait(r, 3); Object.assign(b, { mode: 'over', t: 5, up: 2, x: h.x - 40, y: h.y, vx: 0, vy: 0 });
  for (let f = 0; f < 30 && b.mode !== 'bed'; f++) r.frame({ right: true }); assert.equal(b.mode, 'bed'); r.stand(h.x - 300, small.r.floor); wait(r, 30); const p = petals(); assert.equal(p.length, 1); assert.ok(p[0].y < h.y && p[0].y > h.y - 40 && h.x - p[0].x > 60 && h.x - p[0].x < 130, `${h.x - p[0].x}, ${h.y - p[0].y}`);
  r.stand(p[0].x, h.y); wait(r, 6); assert.equal(petals().length, 0, 'he has it');
  const o = small.beasts[1], g = small.hollows.find((q) => q.up === 2 && q.end === -1)!; Object.assign(o, { mode: 'bed', hollow: small.hollows.indexOf(g), x: g.x, y: g.y }); g.full = 1; const last = small.hollows.find((q) => !q.up)!;
  r.stand(last.x - 40, small.r.floor); wait(r, 40 + TREE.snore * 30); const T = P.tree; assert.ok(T !== small && T.r === small.r.next && r.p.x > T.r.x && r.p.x < T.r.x + T.r.w && r.p.y === T.r.floor && !P.hold.hidden);
  assert.ok(e.camera.x <= P.oneScreen.x0 + 1 && P.oneScreen.x0 > T.r.x - 100, 'the view is on it');
});

/** he rolls this one into this hollow */
const abed = (r: ReturnType<typeof toy>['r'], T: NightTree, i: number, up: number, end: -1 | 1) => { const h = T.hollows.find((q) => q.up === up && q.end === end)!, b = T.beasts[i]; r.stand(h.x - end * 90, h.y); wait(r, 3); Object.assign(b, { mode: 'over', t: 5, up, x: h.x - end * 40, y: h.y, vx: 0, vy: 0 }); for (let f = 0; f < 40 && b.mode !== 'bed'; f++) r.frame(end > 0 ? { right: true } : { left: true }); assert.equal(b.mode, 'bed'); return h; };
test('A PETAL HE LEFT LYING IS NOT HIS: it had counted as picked (Green Thumb for nothing, 12-25). None is before one sleeps; the one he took counts, the other stays behind with its tree, not taken', () => {
  const { r, P } = toy('first'), small = P.tree, e = r.e as unknown as { collectibles: Array<{ arc?: boolean; hidden?: boolean; collected: boolean; x: number; y: number }>; buildStats(win: boolean, stars: number): { floraCollected: number; floraTotal: number } };
  const mine = () => e.buildStats(true, 3).floraCollected, lies = () => e.collectibles.filter((q) => q.arc && !q.collected && !q.hidden); assert.equal(mine(), 0); assert.equal(lies().length, 0);
  const h = abed(r, small, 0, 2, 1); r.stand(h.x - 300, small.r.floor); wait(r, 30); assert.equal(lies().length, 1); assert.equal(mine(), 0, 'it lies there');
  r.stand(lies()[0].x, h.y); wait(r, 6); assert.equal(mine(), 1);
  abed(r, small, 1, 2, -1); r.stand(small.r.x + 260, small.r.floor); wait(r, 20); assert.equal(lies().length, 1, 'the second lies there');
  const last = small.hollows.find((q) => !q.up)!; r.stand(last.x - 40, small.r.floor); wait(r, 40 + TREE.snore * 30); assert.ok(P.tree !== small, 'the next tree'); assert.equal(mine(), 1, 'the one he left is not his'); assert.equal(lies().length, 0);
});
test('WITH EVERY ONE IN BED THE MUSIC GETS THINNER, over all its trees, and one up again gives it back; the lullaby only when the last of the last tree sleeps; a tree that begins again has nothing to say', () => {
  const { r, P } = toy('first'), small = P.tree, all = small.beasts.length + small.r.next!.beasts.length, near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a}, ${b}`);
  assert.deepEqual(P.music(), { full: 1, lullaby: false });
  abed(r, small, 0, 2, 1); near(P.music()!.full, 1 - 1 / all);
  abed(r, small, 1, 2, -1); const last = small.hollows.find((q) => !q.up)!; r.stand(last.x - 40, small.r.floor); wait(r, 40 + TREE.snore * 30); assert.ok(P.tree !== small); near(P.music()!.full, 1 - small.beasts.length / all); assert.equal(P.music()!.lullaby, false);
  const T = P.tree; for (const b of T.beasts) b.mode = 'bed'; T.calm = -1; near(P.music()!.full, 0); assert.equal(P.music()!.lullaby, false); T.calm = 0.5; assert.equal(P.music()!.lullaby, true); T.beasts[0].mode = 'stroll'; T.calm = -1; near(P.music()!.full, 1 / all); assert.equal(P.music()!.lullaby, false);
  const e = r.e as unknown as { musicState(n: number): { full?: number | null } }; near(e.musicState(0).full!, 1 / all);
  assert.equal(toy('two').P.music(), null);
});

// LIGHT SLEEPERS (8-8's twist, the lead 12-24): a bump shakes them too
const light = (set: 'normal' | 'easy' = 'normal') => { const t = new NightTree(TREES.quiet, set === 'easy'); const bed = (i: number, up: number, end: -1 | 1) => { const h = t.hollowAt(up, end)!; Object.assign(t.beasts[i], { mode: 'bed', hollow: t.hollows.indexOf(h), x: h.x, y: h.y, up: -1 }); h.full = i; return h; }; return { t, bed, bump: (up: number, x: number) => { const out: TreeEvent[] = []; t.bump(up, x, out); return out.map((e) => e.what).filter((w) => w !== 'bump'); } }; };
const still = (t: NightTree, s: number) => { for (let k = 0; k < s * 30; k++) t.step(1 / 30, { x: -9999, y: 9999, vx: 0, vy: 0, grounded: false, steer: 0 }); };
test('LIGHT SLEEPERS: the first bump by one opens an eye, the second while it is open wakes her; it shuts again; on another bough, further along or in a tree of sound sleepers nobody hears', () => {
  const { t, bed, bump } = light(), h = bed(2, 3, -1), reach = t.reach(h);
  assert.deepEqual(bump(3, h.x + reach + 1), []); assert.deepEqual(bump(2, h.x + 20), []);
  assert.deepEqual(bump(3, h.x + reach - 1), ['eye']); still(t, TREE.eye + 0.1); assert.deepEqual(bump(3, h.x + 20), ['eye'], 'it had shut again');
  still(t, TREE.eye - 0.5); assert.deepEqual(bump(3, h.x + 20), ['woken']); assert.equal(h.full, null); assert.equal(t.beasts[2].mode, 'home');
  const stone = new NightTree(TREES.all, false), g = stone.hollowAt(3, -1)!; stone.beasts[0].mode = 'bed'; g.full = 0; const out: TreeEvent[] = []; stone.bump(3, g.x + 20, out); stone.bump(3, g.x + 20, out); assert.deepEqual(out.map((e) => e.what), ['bump', 'bump']); assert.equal(g.full, 0);
});
test('LIGHT SLEEPERS: the middle of every bough is always free, whoever sleeps at its ends, and she is heard no further than 115 px', () => {
  for (const r of [TREES.quiet, TREES.light7]) {
    const t = new NightTree(r, false); t.hollows.forEach((h) => { h.full = 0; });
    for (const b of r.boughs) { const mid = r.x + (b.x0 + b.x1) / 2; for (const d of [-TREE.half, 0, TREE.half]) assert.deepEqual(t.hears(b.up, mid + d), [], `storey ${b.up} at ${mid + d}`); }
    for (const h of t.hollows) if (h.up) { assert.ok(t.reach(h) <= TREE.near && t.reach(h) >= 45, `${t.reach(h)}`); assert.equal(t.hears(h.up, h.x - h.end * 10).length, 1); }
  }
});
test('LIGHT SLEEPERS: woken she is drowsy, slower, and one bump is enough, for an ocelot too; the log wakes nobody; nor does a hop when all are in bed', () => {
  const { t, bed, bump } = light(), o = t.beasts.findIndex((q) => q.kind === 'ocelot'), h = bed(o, 3, -1);
  const out: TreeEvent[] = []; t.thump(out); assert.ok(!out.some((e) => e.what === 'eye' || e.what === 'woken'));
  bump(3, h.x + 20); bump(3, h.x + 20); still(t, TREE.eyes + 0.2); const b = t.beasts[o], x = b.x; assert.equal(b.mode, 'stroll'); still(t, 0.5); assert.ok(Math.abs(Math.abs(b.x - x) - BEASTS.ocelot.v * TREE.drowsy * 0.5) < 6, `${b.x - x}`);
  assert.deepEqual(bump(b.up, b.x), ['over']);
  const q = light(); q.t.beasts.forEach((b, i) => { const g = q.t.hollows[i - q.t.beasts.filter((o, k) => k <= i && q.t.r.beasts[k].twin).length]; q.bed(i, g.up, g.end); void b; }); still(q.t, 0.2); assert.ok(q.t.calm >= 0); const g = q.t.hollows[0]; assert.deepEqual([...q.bump(g.up, g.x + 20), ...q.bump(g.up, g.x + 20)], []);
});
test('EVERY NIGHT ENDS: woken three times (Easy: two) she pulls the leaf over her ears; over eight times she goes home of herself from anywhere, and a bump only makes her hop; and running up the bark is no rest', () => {
  for (const set of ['normal', 'easy'] as const) { const { t, bed, bump } = light(set), h = bed(0, 3, 1); for (let k = 0; k < TREE.deep[set]; k++) { assert.deepEqual([...bump(3, h.x - 20), ...bump(3, h.x - 20)], ['eye', 'woken']); bed(0, 3, 1); } assert.ok(t.deaf(h)); assert.deepEqual([...bump(3, h.x - 20), ...bump(3, h.x - 20)], []); }
  for (const kind of ['tayra', 'ocelot', 'harpy'] as const) for (const from of [0, 1, 2, 3]) for (const open of [0, 1, 2, 3, 4, 5]) for (const x of [60, 500]) {
    const { t, bump } = light(), b = t.beasts[0], r = t.r; t.beasts.forEach((q, i) => { if (i) q.mode = 'bed'; }); t.hollows.forEach((h, i) => { h.full = i === open ? null : 1; });
    Object.assign(b, { kind, mode: 'stroll', late: TREE.gives, up: from, x: r.x + x, y: r.floor - from * TREE.storey, d: 1, hits: 0 });
    if (from && t.beasts[0].up === from) { bump(from, b.x); assert.equal(b.mode, 'stroll', 'a bump does not tip her any more'); }
    let s = 0; for (; s < 40 && (b.mode as string) !== 'bed'; s += 0.5) still(t, 0.5); assert.equal(b.mode, 'bed', `${kind} from storey ${from} at ${x}, open ${t.hollows[open].up}${t.hollows[open].end}: not home in 40 s`);
  }
  const { t } = light(), b = t.beasts[0]; Object.assign(b, { mode: 'stroll', up: 1, x: t.r.x + 100, y: t.r.floor - TREE.storey, awake: TREE.tires - 1, sits: 0.5 }); still(t, 0.4); assert.ok(b.awake > 10, 'sitting to get her breath she is as tired as before');
});

test('ALL IN BED, THUMBS OFF, ANYWHERE: he goes home by himself and sleeps, from every place on the tree to every bed; a thumb, and he is his own again; with somebody still up he only stands there', () => {
  for (const set of ['normal', 'easy'] as const) {
    const r = chairToy(NIGHT_TREE_TOY, () => nightTreeLayout('quiet'), set), P = (r.e.pieces as unknown as NightTreePiece[]).find((q) => q.kind === 'nightTree')!, T = P.tree, W = T.r;
    const all = (open: number, x: number, from: number) => { let k = 0; T.beasts.forEach((b, i) => { if (W.beasts[i].twin) { const o = T.beasts[i - 1]; Object.assign(b, { mode: 'bed', hollow: o.hollow, x: o.x, y: o.y, up: -1 }); return; } if (k === open) k++; const h = T.hollows[k]; Object.assign(b, { mode: 'bed', hollow: k, x: h.x, y: h.y, up: -1 }); k++; }); T.hollows.forEach((h, i) => { h.full = i === open ? null : T.beasts.findIndex((b) => b.hollow === i); }); Object.assign(T.him, { yawn: 0, safe: 0, to: -1, bed: -1, in: -1, still: 0, off: 0, goes: null }); P.hold = { held: false, hidden: false, to: null, toss: 0 }; r.stand(W.x + x, boughY(W, from)); };
    for (let open = 0; open < T.hollows.length; open++) for (const b of [{ up: 0, x0: 0, x1: W.w }, ...W.boughs]) for (const x of [b.x0 + 26, (b.x0 + b.x1) / 2, b.x1 - 26]) { all(open, x, b.up); let f = 0; for (; f < 12 * 30 && T.him.bed < 0; f++) r.frame({}); assert.ok(T.him.bed >= 0 && T.him.in === open, `${set}, bed ${open}, from storey ${b.up} at ${x}: at ${r.p.x - W.x}, ${W.floor - r.p.y}`); }
    all(0, 500, 0); for (let f = 0; f < 75; f++) r.frame({}); assert.ok(T.him.goes, 'on his way'); const x = r.p.x; for (let f = 0; f < 20; f++) r.frame({ right: true }); assert.ok(!T.him.goes && r.p.x > x + 20, 'a thumb, and he runs');
    all(0, 300, 0); T.beasts[0].mode = 'wait'; for (let f = 0; f < 90; f++) r.frame({}); assert.ok(!T.him.goes && T.him.bed < 0);
  }
});

test('one hop up a storey at a bough\'s end; but over one who lies there by the gap he hops, and is not hauled up to the next bough each time (a late hand never got behind her)', () => {
  const r = chairToy(NIGHT_TREE_TOY, () => nightTreeLayout('quiet'), 'normal'), P = (r.e.pieces as unknown as NightTreePiece[]).find((q) => q.kind === 'nightTree')!, T = P.tree, W = T.r, b = T.beasts[0];
  // (storey 1 goes to 290, storey 2 ends at 150 and begins again at 270)
  const hop = (lies: boolean) => { T.beasts.forEach((q) => { q.mode = 'wait'; }); if (lies) Object.assign(b, { mode: 'over', t: 9, up: 1, x: W.x + 135, y: boughY(W, 1), vx: 0, vy: 0 }); r.stand(W.x + 205, boughY(W, 1)); let top = 0; for (let f = 0; f < 45; f++) { r.frame({ left: f < 24, press: f === 0, jump: f < 14 }); top = Math.max(top, W.floor - r.p.y); if (r.p.grounded && f > 6) break; } return { up: Math.round((W.floor - r.p.y) / TREE.storey), x: r.p.x - W.x }; };
  assert.equal(hop(false).up, 2); const q = hop(true); assert.equal(q.up, 1); assert.ok(q.x < 135 + TREE.push, `by her: ${q.x}`);
});

// (who has a bed of her own, but the last one out; a friend lies in her friend's)
const LAST = TREES.quiet.beasts.length - 1, ONES = TREES.quiet.beasts.flatMap((b, i) => (b.twin || i === LAST ? [] : [i]));
const pals = (t: NightTree) => t.r.beasts.forEach((b, i) => { if (b.twin) { const o = t.beasts[i - 1]; Object.assign(t.beasts[i], { mode: 'bed', hollow: o.hollow, x: o.x, y: o.y, up: -1 }); } });
test('THE LAST ONE OUT is curious: he stands under her bough where nobody snores, and she comes right over him, a harpy too, never to its very tip; with another one still out she strolls as ever; and where somebody snores she turns', () => {
  for (const kind of ['tayra', 'ocelot', 'harpy'] as const) for (const [from, at] of [[200, 480], [500, 400], [340, 281]]) {
    const { t, bed } = light(), b = t.beasts[LAST], r = t.r, up = 2, him = (x: number): TreeHim => ({ x: r.x + x, y: boughY(r, up - 1), vx: 0, vy: 0, grounded: true, steer: 0 });
    if (from < 270 || at < 270) continue; [0, 1, 2, 3, 4].forEach((i) => { const h = [t.hollowAt(3, -1)!, t.hollowAt(3, 1)!, t.hollowAt(1, -1)!, t.hollowAt(2, -1)!, t.hollowAt(1, 1)!][i]; bed(ONES[i], h.up, h.end); }); pals(t);
    Object.assign(b, { kind, mode: 'stroll', up, x: r.x + from, y: boughY(r, up), d: from > at ? 1 : -1, awake: 0 }); let near = 999; for (let f = 0; f < 150; f++) { t.step(DT, him(at)); if (b.up === up && b.hop < 0) near = Math.min(near, Math.abs(b.x - r.x - Math.max(304, at))); }
    assert.ok(near <= 26, `${kind} from ${from} to ${at}: ${near}`); assert.ok(b.up !== up || b.x - r.x > 270 + 8);
  }
  const { t, bed } = light(), b = t.beasts[LAST], r = t.r; bed(ONES[0], 3, 1); bed(ONES[4], 1, 1); Object.assign(b, { mode: 'stroll', up: 3, x: r.x + 420, y: boughY(r, 3), d: 1 }); [1, 2, 3].forEach((i) => bed(ONES[i], [3, 2, 2][i - 1], ([-1, -1, 1] as const)[i - 1])); pals(t); let far = 0; for (let f = 0; f < 90; f++) { t.step(DT, FAR); if (b.up === 3) far = Math.max(far, b.x - r.x); } assert.ok(far < r.w - t.reach(t.hollowAt(3, 1)!) + 16, `${far}`);
});

// THE TWINS (8-8's middle tree, the lead 12-24)
const twins = (set: 'normal' | 'easy' = 'normal') => { const l = light(set), [a, b] = l.t.beasts, r = l.t.r; const on = (x: number, y: number, up = 3) => { Object.assign(a, { mode: 'stroll', up, x: r.x + x, y: boughY(r, up), d: 1 }); Object.assign(b, { mode: 'stroll', up, x: r.x + y, y: boughY(r, up), d: 1 }); }; return { ...l, a, b, r, on }; };
test('THE TWINS come out together, before anybody else, and nobody sleeps yet; they stay on one bough together', () => {
  const { t, a, b } = twins(); let first = -1, apart = 0;
  for (let f = 0; f < 11 * 30; f++) { t.step(DT, FAR); if (a.mode === 'stroll' && b.mode === 'stroll') { if (first < 0) first = f; else if (a.up !== b.up) apart++; } }
  assert.ok(first >= 0 && first < 6 * 30, `${first}`); assert.equal(apart, 0); assert.ok(t.hollows.every((h) => h.full === null));
});
test('THE TWINS: one lies down, the other comes, looks, yawns and lies down beside her, from anywhere on the bough; on another bough she knows nothing of it', () => {
  for (const [x, y] of [[80, 180], [180, 40], [60, 200], [400, 520]]) {
    const { t, a, b, bump, on } = twins(); on(x, y); assert.equal(bump(3, a.x)[0], 'over'); assert.equal(b.mode, 'stroll'); const seen: string[] = []; let yawned = false, s = 0;
    for (; s < 6 && (b.mode as string) !== 'over'; s += DT) { seen.push(...t.step(DT, FAR).out.map((e) => e.what)); yawned ||= b.yawn >= 0; }
    assert.ok((b.mode as string) === 'over' && yawned && seen.includes('copies') && s < 4, `${x} ${y}: ${b.mode}, ${s}`); assert.equal(b.up, 3); assert.ok(Math.abs(a.x - b.x) > 60 && Math.abs(a.x - b.x) < TREE.pair + 3 && a.t >= 2.9 && b.t >= 2.9, `${a.x - b.x} ${a.t} ${b.t}`);
  }
  const { t, a, b, bump, on } = twins(); on(80, 180); Object.assign(b, { up: 1, y: boughY(t.r, 1) }); bump(3, a.x); still(t, 3); assert.notEqual(b.mode, 'over');
});
test('THE HARPY WITH WINGS and her friend: no bump tips her, but wherever her friend lies, on another storey or over the gap, she flies to her, yawns and lies down by her on the bough, with time left to roll both; her friend in bed already, she stays up', () => {
  for (const set of ['normal', 'easy'] as const) for (const [up, x] of [[3, 80], [3, 400], [2, 60], [2, 500], [1, 200], [1, 500]]) for (const [from, at] of [[3, 200], [3, 520], [1, 40], [2, 300]]) {
    const { t, bump } = light(set), i = t.beasts.findIndex((q) => q.wings), w = t.beasts[i], f = t.beasts[w.twin], r = t.r; if (from === up && Math.abs(at - x) < 150) continue;
    t.beasts.forEach((q) => { if (q !== w && q !== f) q.mode = 'bed'; }); Object.assign(w, { mode: 'stroll', up: from, x: r.x + at, y: boughY(r, from), d: 1 }); assert.deepEqual(bump(from, w.x), ['flutter']); assert.equal(w.mode, 'stroll');
    Object.assign(w, { up: from, y: boughY(r, from), vy: 0, start: -1 }); Object.assign(f, { mode: 'over', t: BEASTS.tayra.lies[set], up, x: r.x + x, y: boughY(r, up), vx: 0, vy: 0 }); let s = 0;
    for (; s < 5 && (w.mode as string) !== 'over'; s += DT) t.step(DT, FAR);
    assert.ok((w.mode as string) === 'over' && s < 3.6 && w.t >= 2.9 && f.t >= 2.9, `${set} from ${from} ${at} to ${up} ${x}: ${w.mode} after ${s}`); assert.equal(w.up, up); assert.ok(r.boughs.some((k) => k.up === up && [w, f].every((q) => q.x - r.x >= k.x0 && q.x - r.x <= k.x1)), `not on her bough: ${w.x - r.x}`);
  }
  const { t, bed } = light(), i = t.beasts.findIndex((q) => q.wings), w = t.beasts[i], r = t.r; bed(w.twin, 3, -1); Object.assign(w, { mode: 'stroll', up: 1, x: r.x + 200, y: boughY(r, 1), d: 1 }); still(t, 4); assert.equal(w.mode, 'stroll');
  // (and rolled in at another door she comes out in her friend's bed)
  Object.assign(w, { mode: 'over', ball: true, t: 5, up: 2, x: r.x + r.w - 34, y: boughY(r, 2), vx: 300, vy: 0, hop: -1, fly: null }); t.step(DT, FAR); assert.ok((w.mode as string) === 'bed' && w.hollow === t.beasts[w.twin].hollow && t.hollowAt(2, 1)!.full === null);
});
test('THE TWINS share a bed: rolled from the far side the one takes the other along into it; two bumps by it and both are up again, drowsy; and he always has a bed of his own', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { t, a, b, r, bump } = twins(set), h = t.hollowAt(3, -1)!; for (const [q, x] of [[a, 90], [b, 90 + TREE.pair]] as const) Object.assign(q, { mode: 'over', t: 9, up: 3, x: r.x + x, y: boughY(r, 3), vx: 0, vy: 0 });
    let x = b.x + 50; for (let f = 0; f < 90 && (a.mode !== 'bed' || b.mode !== 'bed'); f++) { x -= 200 * DT; t.step(DT, { x, y: boughY(r, 3), vx: -200, vy: 0, grounded: true, steer: -1 }); }
    assert.ok(a.mode === 'bed' && b.mode === 'bed' && a.hollow === b.hollow && t.hollows[a.hollow] === h, `${a.mode} ${b.mode}`); assert.equal(t.hollows.filter((q) => q.full !== null).length, 1);
    assert.deepEqual([...bump(3, h.x + 20), ...bump(3, h.x + 20)], ['eye', 'woken']); assert.deepEqual([a, b].map((q) => q.mode as string), ['home', 'home']); assert.ok(a.drowsy && b.drowsy); assert.equal(h.full, null);
  }
});

test('the small first tree has an end for the latest thumb too: over so often she goes home of herself, from anywhere on it; but never before he has rolled one to bed himself, or it is late', () => {
  const row: NightTreeRow = { ...TREES.first, gives: 4 };
  for (const easy of [false, true]) for (const i of [0, 1]) for (const [up, x] of [[2, 60], [2, 400], [1, 60], [1, 440], [0, 200]]) {
    const t = new NightTree(row, easy), b = t.beasts[i]; t.beasts[1 - i].mode = 'bed'; t.beasts[1 - i].hollow = 0; t.hollows[0].full = 1 - i; Object.assign(b, { mode: 'stroll', up, x: row.x + x, y: boughY(row, up), late: 3, met: true }); t.rolled = true; still(t, 0.1); assert.equal(b.mode, 'stroll');
    b.late = 4; let s = 0; for (; s < 40 && (b.mode as string) !== 'bed'; s += 0.5) still(t, 0.5); assert.ok((b.mode as string) === 'bed' && s < 30, `${b.kind} from ${up} ${x}: ${b.mode} after ${s} s`);
  }
});

test('TWO FRIENDS: she who comes to look is not bumped over, she only hops; and rolled hard at an open door the first one stops there till the other lies too, then both go in; nobody lies there for ever, and one whose friend cannot come goes in alone', () => {
  const roll = (t: NightTree, y: number, x0: number, s: number, until: () => boolean) => { let x = x0; const r = t.r; for (let f = 0; f < s * 30 && !until(); f++) { x = Math.max(r.x + 20, x - 285 * DT); t.step(DT, { x, y, vx: x > r.x + 20 ? -285 : 0, vy: 0, grounded: true, steer: -1 }); } };
  for (const set of ['normal', 'easy'] as const) {
    const q = twins(set); q.on(80, 200); q.bump(3, q.a.x); still(q.t, 0.8); assert.equal(q.b.mode, 'stroll'); q.bump(3, q.b.x); q.bump(3, q.b.x); assert.equal(q.b.mode, 'stroll', 'a hop, no more'); still(q.t, 3); assert.equal(q.b.mode, 'over');
    const { t, a, b, r, on } = twins(set), y = boughY(r, 3); on(90, 210); Object.assign(a, { mode: 'over', t: 7, vx: 0, vy: 0 });
    roll(t, y, a.x + 45, 0.6, () => false); assert.equal(a.mode, 'over', 'at the door she waits'); let s = 0; for (; s < 5 && (b.mode as string) !== 'over'; s += DT) t.step(DT, FAR); assert.ok((b.mode as string) === 'over' && s < 4, `${s}`);
    roll(t, y, b.x + 60, 2, () => (a.mode as string) === 'bed' && (b.mode as string) === 'bed'); assert.deepEqual([a, b].map((z) => z.mode as string), ['bed', 'bed']); assert.equal(a.hollow, b.hollow);
    // (her friend is not out yet: she gets up again in the end; and with her friend on another bough she goes in by herself)
    const l = twins(set); l.on(60, 200); Object.assign(l.a, { mode: 'over', t: 3, x: r.x + 31 }); Object.assign(l.b, { mode: 'home', t: 2, up: -1 }); l.t.beasts.slice(2).forEach((z) => { z.mode = 'bed'; }); let k = 0; for (; k < 20 && l.a.mode === 'over'; k += DT) l.t.step(DT, FAR); assert.ok(k < 12);
    const o = twins(set); o.on(60, 200); Object.assign(o.a, { mode: 'over', t: 7 }); Object.assign(o.b, { up: 1, y: boughY(r, 1) }); roll(o.t, y, o.a.x + 45, 1, () => (o.a.mode as string) === 'bed'); assert.equal(o.a.mode as string, 'bed');
  }
});

// (W8-PITCH-1's five, 12-24)
test('IT HAS AN END: in the last tree he sleeps on, nobody gets up again, and no thumb wakes him; and at the next tree, the old thumb still down, he stands till a new one', () => {
  const { r, P } = toy('w88'); const bed = () => { const T = P.tree, h = T.hollows.find((q) => !q.up)!; let k = 0; T.beasts.forEach((b, i) => { const pal = T.r.beasts[i].twin ? T.beasts[i - 1].hollow : -1; if (T.hollows[k] === h) k++; const at = pal >= 0 ? pal : k++; Object.assign(b, { mode: 'bed', hollow: at, x: T.hollows[at].x, y: T.hollows[at].y, up: -1 }); T.hollows[at].full ??= i; }); r.stand(h.x - h.end * 70, T.r.floor); };
  for (let n = 0; n < 2; n++) { const was = P.tree, puts = new TreeHand(P, 6, false, 5); bed(); let f = 0; for (; f < (n ? 45 * 30 : 200) && P.tree === was && !P.doors; f++) r.frame(was.sly?.out ? puts.pad(r.p) : { right: true }); // (she who only pretends goes by his doing alone: he puts her to bed)
    // (after the second one the three doors: he creeps by them, and on)
    if (P.doors) { assert.equal(n, 1); assert.equal(P.far(), 0.7, 'the bar and the music: those he has put to bed are in bed yet'); assert.ok(Math.abs(P.music()!.full - 0.3) < 1e-9); const h = new TreeHand(P, 6, false, 3); wait(r, 2); for (f = 0; f < 60 * 30 && P.doors; f++) r.frame(h.pad(r.p)); assert.ok(!P.doors && P.tree.worn?.leaf && P.tree.worn.cap && P.tree.worn.feather, `${f / 30} s`); for (f = 0; f < 3; f++) r.frame({ right: true }); }
    assert.ok(P.tree !== was, 'the next tree'); const x = r.p.x; for (f = 0; f < 45; f++) r.frame({ right: true }); assert.ok(Math.abs(r.p.x - x) < 3, `the old thumb: ${r.p.x - x}`); wait(r, 2); for (f = 0; f < 12; f++) r.frame({ left: true }); assert.ok(r.p.x < x - 15, 'a new one'); }
  bed(); for (let f = 0; f < 60; f++) r.frame({ right: true }); assert.ok(P.tree.him.bed > 0); for (let f = 0; f < 60 * 30; f++) r.frame(f % 40 < 8 ? { left: true, press: f % 40 === 0, jump: true } : {}); assert.ok(P.tree.him.bed > 50 && P.hold.hidden && P.tree.beasts.every((b) => b.mode === 'bed')); assert.equal(P.log.filter((e) => e.what === 'night').length, 2);
});
test('NOTHING CHANGES FOR LONG, and who walks over him gets curious: she comes right over him and stays about there, the nearest one only, both settings, wherever nobody snores; till then she strolls as ever', () => {
  for (const set of ['normal', 'easy'] as const) for (const [up, at, from] of [[1, 200, 60], [1, 120, 240], [2, 340, 500], [2, 480, 300], [3, 400, 520], [3, 100, 200]] as const) {
    const { t } = light(set), r = t.r, b = t.beasts[2], c = t.beasts[5], him: TreeHim = { x: r.x + at, y: up > 1 ? boughY(r, up - 1) : r.floor, vx: 0, vy: 0, grounded: true, steer: 0 };
    const put = () => { Object.assign(b, { kind: 'tayra', mode: 'stroll', up, x: r.x + from, y: boughY(r, up), d: from > at ? 1 : -1, awake: 0 }); t.beasts.forEach((q) => { if (q !== b && q !== c) q.mode = 'wait'; }); Object.assign(c, { mode: 'stroll', up: up === 1 ? 3 : 1, x: r.x + 480, y: boughY(r, up === 1 ? 3 : 1), awake: 0 }); };
    put(); t.dull = TREE.dull[set]; let first = -1, off = 0, n = 0; for (let f = 0; f < 6 * 30; f++) { t.dull = TREE.dull[set]; t.step(DT, him); const d = Math.abs(b.x - him.x); if (first < 0 && d < 26) first = f / 30; else if (first >= 0) { n++; if (d > 60 || b.up !== up) off++; } }
    assert.ok(first >= 0 && first < Math.abs(at - from) / (BEASTS.tayra.v) + 0.6, `${set} ${up} ${from} to ${at}: over him after ${first}`); assert.equal(off, 0, `${set} ${up} ${from} to ${at}: she wandered off`); assert.ok(n > 60);
  }
});

test('AND STILL NOTHING, he being on their own bough, or gone: she who has been up the longest yawns, and tips over by herself; never the harpy of the nest; so nobody waits longer than that, and a hand that does something never sees it', () => {
  for (const set of ['normal', 'easy'] as const) for (const row of [TREES.quiet, TREES.crown, TREES.first]) {
    const t = new NightTree(row, set === 'easy'); let last = 0, most = 0, dozed = 0, at = ''; for (let f = 0; f < 90 * 30; f++) { const o = t.step(DT, FAR).out; if (o.some((e) => e.what === 'over')) { if ((f - last) / 30 > most) { most = (f - last) / 30; at = `${(f / 30).toFixed(0)} s, ${t.beasts.map((b) => `${b.kind[0]} ${b.mode} ${b.up}`)}`; } last = f; if (t.beasts.some((b) => b.mode === 'over' && b.dozes)) dozed++; assert.ok(t.works >= 1 || !o.some((e) => e.what === 'over' && t.beasts[e.who!].wings) || o.some((e) => e.what === 'lulled' || e.what === 'copies'), 'not the winged one'); } if (t.beasts.some((b) => b.mode === 'over') || t.beasts.every((b) => b.mode !== 'stroll' || /* (the nest's own waits for his push: cradle.test.ts) */ (b.wings && t.nest))) last = f; }
    assert.ok(dozed >= 2 && most < TREE.nods[set] + 6, `${set}, ${row.beasts.length}: ${dozed} times, ${most.toFixed(1)} s at the most, ${at}`);
  }
});

test('HE HOPS AT THEM ACROSS THE GAP, where they lie by the open end: his paws have it, he runs on, and both are in bed; on every storey, both sides, one or two, a short hop or a long one; nobody there, and he drops through as ever', () => {
  let n = 0, bed = 0; const went = (up: number, d: -1 | 1, near: number, early: number, hold: number, who: number) => {
    const { r, T } = toy('quiet'), W = T.r, own = W.boughs.find((k) => k.up === up && (d < 0 ? k.x0 <= 0 : k.x1 >= W.w))!, oth = W.boughs.find((k) => k.up === up && k !== own)!, edge = d < 0 ? own.x1 : own.x0, from = d < 0 ? oth.x0 : oth.x1, y = boughY(W, up);
    T.beasts.forEach((b) => { b.mode = 'bed'; }); for (let i = 0; i < who; i++) Object.assign(T.beasts[i], { mode: 'over', t: 9, up, x: W.x + edge + d * (near + i * 100), y, vx: 0, vy: 0, hop: -1 });
    r.stand(W.x + from - d * 80, y); let hop = -1, fell = false, past = false; for (let f = 0; f < 130; f++) { if (hop < 0 && (W.x + from - r.p.x) * d < early) hop = f; r.frame({ ...(d < 0 ? { left: true } : { right: true }), press: f === hop, jump: hop >= 0 && f < hop + hold }); if (r.p.y > y + 70) fell = true; if (who && r.p.grounded && Math.abs(r.p.y - y) < 2 && (r.p.x - T.beasts[0].x) * d > 40) past = true; if (who && T.beasts.slice(0, who).every((b) => b.mode === 'bed')) return 'bed'; } return past ? 'past' : fell ? 'fell' : 'up';
  };
  for (const up of [1, 2, 3]) for (const d of [-1, 1] as const) for (const near of [8, 40]) for (const early of [5, 20, 40]) for (const who of [1, 2]) { n++; const w = went(up, d, near, early, 12, who); if (w === 'bed') bed++; else assert.ok(up === 3 && w === 'past', `${up} ${d} ${near} ${early} ${who}: ${w}`); } // (from the top, nothing overhead, a long hop goes over them)
  assert.ok(bed >= n * 0.8, `${bed} of ${n}`); assert.equal(went(2, -1, 8, 5, 2, 0), 'fell');
});

test('FROM EVERY PLACE SHE COMES TO REST there is floor to push her from, both ways, one or two of them, on every bough of all three trees; and pushed she goes that way', () => {
  const small = { ...TREES.first, gives: 4 }; let n = 0;
  for (const [name, row] of [['first', small], ['quiet', TREES.quiet], ['crown', TREES.crown]] as const) for (const [k, q] of row.boughs.entries()) for (const two of name === 'quiet' ? [false, true] : [false]) for (let x = q.x0 + 1; x < q.x1; x += 9) {
    const put = () => { const t = new NightTree(row, false); t.beasts.forEach((b) => { b.mode = 'bed'; }); t.hollows.forEach((h, i) => { h.full = i === 99 ? 0 : null; }); const y = boughY(row, q.up); const lie = (i: number, at: number) => Object.assign(t.beasts[i], { mode: 'over', t: 9, up: q.up, x: row.x + at, y, vx: 0, vy: 0, turned: true }); lie(0, Math.max(30, Math.min(row.w - 30, x))); if (two) lie(1, Math.max(q.x0 + 3, 30, Math.min(q.x1 - 3, row.w - 30, x + (x > (q.x0 + q.x1) / 2 ? -100 : 100)))); for (let f = 0; f < 45; f++) t.step(DT, FAR); return { t, y }; };
    for (const i of two ? [0, 1] : [0]) for (const d of [-1, 1] as const) {
      const { t, y } = put(), b = t.beasts[i]; if ((b.mode as string) === 'bed') continue; if (d !== (q.x0 > 0 ? -1 : 1) && !t.hollowAt(q.up, d) && Math.abs(b.x - row.x - (d < 0 ? 30 : row.w - 30)) < 25) continue; /* (against the bark, no bed in it: no way there) */ const from = b.x - row.x, side = q.x0 > 0 ? -1 : 1, open = q.x0 > 0 ? from - q.x0 : q.x1 - from; assert.ok(open > 40, `${name} ${k} at ${x}: ${Math.round(open)} from the open end`);
      // (behind her, on this bough: a body's length of floor, or the bark, where he runs over the top of her: TREE.atop)
      let him = b.x - d * 40; const lo = row.x + (q.x0 > 0 ? q.x0 + 4 : TREE.half), hi = row.x + (q.x1 < row.w ? q.x1 - 4 : row.w - TREE.half); him = Math.max(lo, Math.min(hi, him)); const was = b.x; let went = 0;
      if (d === side || Math.abs(him - b.x) >= 30 || Math.abs(him - b.x) < TREE.atop) { for (let f = 0; f < 20; f++) { him += d * 285 * DT; t.step(DT, { x: him, y, vx: d * 285, vy: 0, grounded: true, steer: d }); went = Math.max(went, (b.x - was) * d); if ((b.mode as string) === 'bed') went = 99; } assert.ok(went > 20, `${name} bough ${k}, she at ${Math.round(from)}, pushed ${d}: ${Math.round(went)}`); n++; }
    }
  }
  assert.ok(n > 400, `${n}`);
});
test('PUSHED AWAY FROM THE OPEN BED BESIDE HER the first time she only turns over, and he is past her, on the right side; the second time she rolls; where that bed is full she rolls at once', () => {
  for (const full of [false, true]) { const { t } = light(), b = t.beasts[2], r = t.r, y = boughY(r, 3); t.beasts.forEach((q) => { if (q !== b) q.mode = 'bed'; }); if (full) t.hollowAt(3, -1)!.full = 0; Object.assign(b, { mode: 'over', t: 9, up: 3, x: r.x + 100, y, vx: 0, vy: 0 });
    let x = b.x - 60; const seen: string[] = []; for (let f = 0; f < 9; f++) { x += 285 * DT; seen.push(...t.step(DT, { x, y, vx: 285, vy: 0, grounded: true, steer: 1 }).out.map((e) => e.what)); }
    if (full) assert.ok(!seen.includes('turns') && b.x > r.x + 130, `${b.x - r.x}`); else { assert.ok(seen.includes('turns') && Math.abs(b.x - r.x - 100) < 6 && b.d === 1 && x > b.x, `${b.x - r.x}`); still(t, 0.6); assert.equal(b.up, 3); let z = b.x + 60; for (let f = 0; f < 20 && (b.mode as string) !== 'bed'; f++) { z -= 285 * DT; t.step(DT, { x: z, y, vx: -285, vy: 0, grounded: true, steer: -1 }); } assert.equal(b.mode as string, 'bed'); } }
});
test('THE BEDS WITH ROOM BREATHE while he is by one who lies, all on her storey and no other; on Easy always, on Normal from the first time he rolled one at a full bed, and in the next tree still', () => {
  for (const set of ['normal', 'easy'] as const) { const { t } = light(set), b = t.beasts[2], r = t.r; Object.assign(b, { mode: 'over', t: 9, up: 2, x: r.x + 400, y: boughY(r, 2) }); const by = { x: b.x - 80, y: b.y }, on = () => t.hollows.filter((h) => t.breathes(h, by)).map((h) => `${h.up}${h.end}`).sort().join();
    assert.equal(on(), set === 'easy' ? '2-1,21' : ''); t.knows = true; assert.equal(on(), '2-1,21'); t.hollowAt(2, 1)!.full = 0; assert.equal(on(), '2-1'); assert.ok(!t.breathes(t.hollowAt(2, -1)!, { x: b.x - 80, y: b.y + TREE.storey })); b.mode = 'stroll'; assert.equal(on(), ''); }
  const { P } = toy('w88'); P.tree.knows = true; const T = P.tree; assert.ok(T.r.next);
});
test('DOT comes down as all of them are in bed, in the last tree only, on to the rim of the bed that is his, and stays as he sleeps', () => {
  const { r, P, T } = toy('crown'); let k = 0; assert.equal(P.dot, -1); T.beasts.forEach((b, i) => { const h = T.hollows[k++]; Object.assign(b, { mode: 'bed', hollow: i, x: h.x, y: h.y, up: -1 }); h.full = i; }); wait(r, 30); assert.ok(P.dot >= 0); const h = T.hollows[k], at = P.rim!; assert.ok(Math.abs(at.x - h.x) < 40 && h.y - at.y > 90); wait(r, 30 * 9); assert.ok(T.him.bed > 0); assert.deepEqual(P.rim, at);
  const f = toy('w88'); f.T.beasts.forEach((b, i) => { const g = f.T.hollows[i]; Object.assign(b, { mode: 'bed', hollow: i, x: g.x, y: g.y, up: -1 }); g.full = i; }); wait(f.r, 45); assert.equal(f.P.dot, -1);
});

// (READ-1's cold play on Easy, 12-24)
/** the toy with this tree alone in it, nobody out */
const onTree = (t: NightTreeRow) => { const r = chairToy(NIGHT_TREE_TOY, () => nightTreeLayout('quiet', { ...t, next: undefined, via: undefined }), 'normal'), P = (r.e.pieces as unknown as NightTreePiece[]).find((q) => q.kind === 'nightTree')!; P.tree.beasts.forEach((b) => { b.mode = 'bed'; }); return { r, P }; };
test('NO LEDGE THAT LEADS NOWHERE in the level: from every bough he can get up to the next storey, or there is a bed at its end', () => {
  let n = 0; for (let t: NightTreeRow | undefined = toy('w88').T.r; t; t = t.next) { n++; assert.deepEqual(treeFaults(t), []); const top = Math.max(...t.boughs.map((b) => b.up));
    for (const b of t.boughs) { if (b.up === top) continue; let ups = 0; for (const e of [-1, 1] as const) { if (e < 0 ? b.x0 <= 0 : b.x1 >= t.w) continue; // (from its open end, a hop toward the gap and back over the bough above, or on to the one across)
        for (const back of [30, 45, 60, /* (under the gap, where that is further in) */ 80, 100]) for (const turn of [10, 14, 18]) for (const to of [-1, 1]) { const { r, P } = onTree(t); r.stand(t.x + (e < 0 ? b.x0 + back : b.x1 - back), boughY(t, b.up)); for (let f = 0; f < 60; f++) { const d = f < turn ? e : to; r.frame({ ...(d < 0 ? { left: true } : { right: true }), press: f === 2 || f === 12, jump: f > 1 && f < 30 }); if (r.p.grounded && Math.abs(r.p.y - boughY(t, b.up + 1)) < 3) { ups++; break; } } void P; } }
      assert.ok(ups >= 3 || t.hollows.some((h) => h.up === b.up && (h.end < 0 ? b.x0 <= 0 : b.x1 >= t!.w)), `tree ${n}, storey ${b.up} at ${b.x0}: up ${ups} times, and no bed`); } }
  assert.equal(n, 3);
});
test('ROLLED AT A FULL BED the first push already says so: who is in it pulls the leaf over its head, and the open beds light up: those of her storey, else of the next one down; and stay lit till she is in, or up again', () => {
  for (const other of [false, true]) { const { t, bed } = light(), b = t.beasts[3], r = t.r, y = boughY(r, 3), h = bed(0, 3, -1); if (other) bed(2, 3, 1); Object.assign(b, { mode: 'over', t: 9, up: 3, x: r.x + 150, y, vx: 0, vy: 0 });
    let x = b.x + 60; const seen: string[] = []; let at = 0; for (let f = 0; f < 10; f++) { x -= 285 * DT; const o = t.step(DT, { x, y, vx: -285, vy: 0, grounded: true, steer: -1 }).out.map((e) => e.what); if (o.includes('taken')) { at = b.x - r.x; assert.ok(h.leaf > 1); assert.deepEqual(t.hollows.filter((q) => q.glow > 0).map((q) => `${q.up}${q.end}`).sort(), other ? ['2-1', '21'] : ['31']); } seen.push(...o); }
    assert.equal(seen.filter((e) => e === 'taken').length, 1); assert.ok(at > 80, `long before she is there: ${at}`); assert.ok(t.knows); still(t, TREE.tells + 0.1); assert.ok(t.hollows.every((q) => q.leaf === 0)); assert.ok((b.mode as string) === 'over' && t.hollows.some((q) => q.glow > 0), 'lit as long as she lies'); b.t = 0.05; still(t, 0.1 + TREE.dims + 0.1); assert.ok((b.mode as string) !== 'over' && t.hollows.every((q) => q.glow === 0), 'and out as she is up'); }
});
test('ONE WITH WINGS and no nest: bumped three times, down again she yawns and goes over by herself; and one who comes down on the ground on her back: the low door glows', () => {
  for (const set of ['normal', 'easy'] as const) { const { t, bump } = light(set), i = t.beasts.findIndex((q) => q.wings), w = t.beasts[i], r = t.r; t.beasts.forEach((q) => { if (q !== w && q !== t.beasts[w.twin]) q.mode = 'wait'; }); Object.assign(t.beasts[w.twin], { mode: 'stroll', up: 1, x: r.x + 60, y: boughY(r, 1) });
    Object.assign(w, { mode: 'stroll', up: 3, x: r.x + 420, y: boughY(r, 3), d: 1 }); for (let k = 0; k < 3; k++) { assert.deepEqual(bump(3, w.x).filter((e) => e !== 'startled'), ['flutter']); let g = 0; for (; g < 60 && w.up < 0; g++) t.step(DT, FAR); assert.equal(w.mode, 'stroll'); } let s = 0; for (; s < 4 && (w.mode as string) !== 'over'; s += DT) t.step(DT, FAR); assert.ok((w.mode as string) === 'over' && s > 0.6 && s < 2.5, `${s}`); }
  const { t } = light(), b = t.beasts[2], r = t.r, low = t.hollowAt(0, 1)!; Object.assign(b, { mode: 'over', t: 9, up: -1, x: r.x + 480, y: boughY(r, 1) + 40, vx: 0, vy: 0 }); let g = 0; for (let f = 0; f < 40; f++) { t.step(DT, FAR); if (low.glow > 0) g++; } assert.ok(b.up === 0 && g > 20 && low.glow > 0, `lit ${g} of 40`);
});

test('PUSHED AWAY FROM A BED CLOSE BY she rolls into it, past his feet, whichever side he comes from; from further off she goes the way he pushes; a full one never takes her; on the ground too', () => {
  for (const up of [0, 3]) for (const [x, full, into] of [[40, false, true], [95, false, true], [104, false, false], [70, true, false]] as const) {
    const { t } = light(), b = t.beasts[2], r = t.r, y = boughY(r, up); t.beasts.forEach((q) => { if (q !== b) q.mode = 'bed'; }); const e = up ? -1 : 1, X = (k: number) => (e < 0 ? r.x + k : r.x + r.w - k), h = t.hollowAt(up, e)!; if (full) h.full = 0;
    Object.assign(b, { mode: 'over', t: 9, up, x: X(x), y, vx: 0, vy: 0, turned: true }); let him = b.x + e * 40;
    for (let f = 0; f < 24; f++) { him -= e * 285 * DT; t.step(DT, { x: him, y, vx: -e * 285, vy: 0, grounded: true, steer: -e as -1 | 1 }); }
    assert.equal((b.mode as string) === 'bed' && h.full === 2, into, `storey ${up}, ${x} px from it${full ? ', full' : ''}: ${b.mode}, ${Math.round((b.x - r.x))}`);
  }
});

test('THE NIGHT DOES ITS WORK, and nothing says so: in time nothing is changed; late, whom he has bumped goes half as fast, lies longer, and goes to bed of herself; who has not come out yet may stay in, but never so many that fewer than three are left for him', () => {
  const at = (time: number, before = 0) => { const t = new NightTree(TREES.quiet, false, before); t.time = time; return t; };
  const W = TREE.work, soon = W.tree.normal - 1, late = W.tree.normal + 1; assert.equal(at(soon).works, 0); assert.equal(at(20, W.all.normal - 21).works, 0); assert.ok(at(late).works >= 1 && at(late + W.more).works >= 2); assert.equal(at(1, W.all.normal).works, 0, 'late in the night, and he has put nobody to bed in this tree: no help (the lead, 12-25)'); assert.equal(at(W.first - 1, 300).works, 0); assert.ok(at(W.first + 1, 300).works >= 1, '... or he has been in it for 40 s'); { const t = at(1, W.all.normal); t.rolled = true; assert.ok(t.works >= 1, 'one of them by his own hand'); } const sound = new NightTree(TREES.three, false); sound.time = 500; assert.equal(sound.works, 0);
  // (one bumped, one not: how far they go in a second)
  const goes = (time: number, met: boolean) => { const t = at(time), b = t.beasts[2]; Object.assign(b, { mode: 'stroll', up: 3, x: t.r.x + 60, y: boughY(t.r, 3), d: 1, met }); const x = b.x; for (let k = 0; k < 15; k++) t.step(DT, FAR); return b.x - x; };
  assert.ok(Math.abs(goes(late, true) - goes(10, true) / 2) < 2, `${goes(late, true)} ${goes(10, true)}`); assert.ok(Math.abs(goes(late, false) - goes(10, false) / 2) < 2 || goes(late, false) === goes(10, false));
  // (over once more, she is home before long, by herself)
  const home = (time: number) => { const t = at(time), b = t.beasts[3]; t.beasts.forEach((q, i) => { if (i !== 3) { q.mode = 'bed'; } }); Object.assign(b, { mode: 'over', t: 3, up: 2, x: t.r.x + 400, y: boughY(t.r, 2), met: true, late: 2 }); let f = 0; for (; f < 60 * 30 && (b.mode as string) !== 'bed'; f++) t.step(DT, FAR); return f / 30; };
  assert.ok(home(100) < 14, `${home(100)} s`); assert.ok(home(1) > 24, `${home(1)} s`);
  // (a hand that does nothing at all in the crown, late: they come out, and none of them goes to bed without him)
  const c = new NightTree(TREES.crown, false, 200); const out: string[] = []; for (let f = 0; f < 40 * 30; f++) out.push(...c.step(DT, FAR).out.map((e) => `${e.what}${e.who ?? ''}`)); assert.ok(out.includes('out0') && !out.some((w) => w.startsWith('tucked')), out.join(' '));
});
test('AT LEAST THREE NEED HIM (the lead, 12-25: nothing touched for 17 s, and four of five were in bed): four minutes of nothing, however late it was, and in the middle tree no more than two have gone, in the small ones none; and with a hand that bumps now and then the night does its work for all', () => {
  const small = nightTreeLayout('w88').beats[0].nightTree!, middle = small.next!, last = middle.next!;
  for (const easy of [false, true]) for (const [row, most] of [[small, 0], [middle, 2], [last, 0]] as const) for (const before of [0, 100, 300]) {
    const t = new NightTree(row, easy, before); for (let f = 0; f < 240 * 30; f++) t.step(DT, FAR); const n = t.beasts.filter((b) => b.mode === 'bed').length; assert.ok(n <= most && (!most || n === 2), `${easy ? 'Easy' : 'Normal'}, ${row.beasts.length} of them, ${before} s before: ${n} in bed`);
  }
  for (const easy of [false, true]) { const t = new NightTree(middle, easy, 300); let f = 0; for (; f < 200 * 30 && !t.sly; f++) { if (f % 60 === 0) { const b = t.beasts.find((q) => q.mode === 'stroll' && q.up > 0); if (b) t.bump(b.up, b.x, []); } t.step(DT, FAR); } assert.ok(t.sly, `${easy}: ${t.beasts.map((b) => b.mode)}`); }
});
test('a sleepy harpy on her way down hops INTO the gap, not to and fro over it: from every bough she is in bed in time', () => {
  for (const [row, i] of [[TREES.quiet, 6], [TREES.crown, 2]] as const) for (const q of row.boughs) for (const x of [q.x0 + 40, (q.x0 + q.x1) / 2, q.x1 - 40]) {
    const t = new NightTree(row, false), b = t.beasts[i]; t.beasts.forEach((z) => { if (z !== b) z.mode = 'bed'; }); t.hollows.forEach((h) => { h.full = h.up ? 0 : null; }); Object.assign(b, { mode: 'stroll', up: q.up, x: row.x + x, y: boughY(row, q.up), d: 1, late: 99, met: true });
    let f = 0; for (; f < 40 * 30 && (b.mode as string) !== 'bed'; f++) t.step(DT, FAR); assert.equal(b.mode as string, 'bed', `storey ${q.up} from ${x}: at ${Math.round(b.x - row.x)}`);
  }
});
test('late, not all of them stay in at once: the first who is called stays, the next one comes, and between two who stay there are more than three seconds', () => {
  const t = new NightTree(TREES.quiet, false); t.time = TREE.work.tree.normal + 1; const stays: number[] = [], out: number[] = []; let s = 0; for (let f = 0; f < 9 * 30; f++) { s += DT; for (const e of t.step(DT, FAR).out) { if (e.what === 'tucked') stays.push(s); if (e.what === 'out') out.push(s); } }
  assert.ok(stays.length && out.length, `${stays.length} stayed, ${out.length} came`); const n = new Set(t.beasts.filter((b) => b.mode === 'bed').map((b) => b.hollow)).size; assert.ok(n <= 2, `${n} beds in nine seconds`);
});

test('BY HIS DOING WHILE HE IS TRYING (READ-2, 12-24): z\'s over her, and he runs about under her: she waits, as long as he does; one knock of his by her, not only right under, and she is over, a cat too; and he stands still, and she goes by herself', () => {
  for (const set of ['normal', 'easy'] as const) {
    const make = () => { const t = tree([{ kind: 'ocelot', up: 2, x: 300 }], [], set === 'easy', { ...R, light: true }), b = t.beasts[0]; Object.assign(b, { nods: true, sits: TREE.naps, yawn: -1 }); return { t, b }; }, busy: TreeHim = { x: L + 300, y: boughY(R, 1), vx: 200, vy: 0, grounded: true, steer: 1 }, still: TreeHim = { ...busy, vx: 0, steer: 0 };
    { const { t, b } = make(); assert.ok(!has(run(t, TREE.sat - TREE.naps - 0.5, busy), 'over') && b.mode === 'stroll' && b.nods, 'she waits for him'); assert.deepEqual(bump(t, 2, 300 + 100), ['bump', 'over0'], 'one knock near her'); }
    { const { t } = make(); run(t, 3, busy); const s = run(t, TREE.tries - 0.4, still); assert.ok(!has(s, 'over'), 'not yet: he has only just stopped'); assert.ok(has(run(t, 0.8, still), 'over'), 'and then by herself'); }
    { const { t } = make(); assert.ok(has(run(t, TREE.sat + 1, busy), 'over'), 'nor does he run for ever'); }
  }
});
test('SEEN BEFORE HE TOUCHES HER (READ-2, 12-24): she is over, and the beds with room light up as she lies, the tenth time as the first (READ-1, 12-25: she lay there and no door was lit)', () => {
  const t = tree([{ kind: 'tayra', up: 2, x: 300 }]), h = t.hollows.filter((q) => q.up === 2); assert.deepEqual(bump(t, 2, 300), ['bump', 'over0']); run(t, 1); assert.ok(h.length === 2 && h.every((q) => q.glow > 0), 'both lit, and he has touched nobody');
  const u = tree([{ kind: 'tayra', up: 2, x: 300 }]); u.rolled = true; bump(u, 2, 300); run(u, 1); assert.ok(u.hollows.filter((q) => q.up === 2).every((q) => q.glow > 0), 'and so again once he knows');
});
test('HE NEVER LEAVES THE PICTURE (READ-2, 12-24): in every tree of the level his highest double hop from the top bough is in it, head and all; where there is no room over it the picture goes up with him, and down again (READ-1, 12-25)', () => {
  for (const set of ['normal', 'easy'] as const) for (let k = 0; k < 3; k++) for (const second of [9, 12, 15, 18]) {
    const r = chairToy(NIGHT_TREE_TOY, () => nightTreeLayout('w88'), set), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece, plant = P as unknown as { plant(l: unknown): void; laid: { next?: unknown } }; for (let n = 0; n < k; n++) plant.plant(plant.laid.next);
    const T = P.tree, up = Math.max(...T.r.boughs.map((b) => b.up)), y = boughY(T.r, up); (T as unknown as { came: number; stamped: number }).came = -999; Object.assign(r.p, { x: T.r.x + 60, y, vx: 0, vy: 0, grounded: true }); for (let f = 0; f < 5; f++) r.frame({});
    let top = y, out = -Infinity; const y0 = P.oneScreen.y0, Z = r.e as unknown as { zoom: number; camera: { viewportWidth: number; viewportHeight: number } }, C = Z.camera; for (let f = 0; f < 75; f++) { r.frame(f === 0 || f === second ? { press: true, jump: true } : { jump: true }); top = Math.min(top, r.p.y); out = Math.max(out, oneScreenView(P.oneScreen, C.viewportWidth * Z.zoom, C.viewportHeight * Z.zoom).y - (r.p.y - TREE.tall)); }
    for (let f = 0; f < 60; f++) r.frame({}); assert.ok(Math.abs(P.oneScreen.y0 - y0) < 0.5, 'and it is back where it was');
    assert.ok(out <= 0, `${set}, tree ${k + 1}, the second hop after ${second}: ${out.toFixed(0)} px of him out`); assert.ok(y - top > 90, 'and he hops as high as ever');
  }
});

// ---- the lead's six, after READ-1 (12-25)
/** a tree of the level by its number, from 0 */
const treeOf = (n: number): NightTreeRow => { let q = nightTreeLayout('w88').beats[0].nightTree!; for (let k = 0; k < n; k++) q = q.next!; return q; };
test('A DOOR IS LIT WHEREVER SHE LIES, the tenth time as the first: on her own storey; else on the next one down with room; else on the lowest over her', () => {
  const lit = (full: number[], up: number) => { const t = tree([{ kind: 'tayra', up, x: 300 }], full); t.rolled = true; bump(t, up, 300); run(t, 1); assert.equal(t.beasts[0].mode, 'over'); return [...new Set(t.hollows.filter((q) => q.glow > 0).map((q) => q.up))]; }, on = (...ups: number[]) => R.hollows.flatMap((h, i) => (ups.includes(h.up) ? [i] : []));
  for (const up of [1, 2]) assert.deepEqual(lit([], up), [up]);
  assert.deepEqual(lit(on(2), 2), [1]); assert.deepEqual(lit(on(2, 1), 2), [0]); assert.deepEqual(lit(on(0, 1), 1), [2]); assert.deepEqual(lit(on(0, 1, 2), 1), [3]);
});
test('ONE PUSH, ONE END: rolled at the trunk with no bed from there down, up she runs and into the first open bed at that end, bumped before or not, tired or not', () => {
  for (const set of [false, true]) for (const [late, met] of [[0, false], [0, true], [3, true]] as const) for (const free of [2, 3]) {
    const t = tree([{ kind: 'tayra', up: 1, x: 120, over: true }], R.hollows.flatMap((h, i) => (h.end < 0 && h.up === free ? [] : [i])), set); Object.assign(t.beasts[0], { late, met }); const out = roll(t, 0, -1, 5);
    assert.ok(has(out, 'climbs') && t.beasts[0].mode === 'bed' && t.hollows[t.beasts[0].hollow].up === free, `${set ? 'easy' : 'normal'}, over ${late}, bed on ${free}: ${t.beasts[0].mode} on ${t.beasts[0].up}, ${out.map((e) => e.what)}`);
  }
});
test('TWO FRIENDS FAR OVER HIM, and he waits below: one of them comes to the edge, looks down and yawns; not while he is right under them', () => {
  for (const [he, does] of [[0, true], [2, false]] as const) { const t = new NightTree(treeOf(1), false); t.beasts.slice(0, 2).forEach((b, i) => Object.assign(b, { mode: 'stroll', up: 3, x: t.r.x + 60 + i * 90, y: boughY(t.r, 3), d: 1 })); let becks = 0, edge = Infinity;
    for (let f = 0; f < 8 * 30; f++) { t.step(DT, { x: t.r.x + (he ? 500 : 480), y: boughY(t.r, he), vx: 0, vy: 0, grounded: true, steer: 0 }); const b = t.beasts.find((q) => q.becks > 0.9 && q.becks < TREE.becks); if (b) { becks++; const k = t.r.boughs.find((q) => q.up === 3 && q.x0 <= 0)!; edge = Math.min(edge, t.r.x + k.x1 - b.x); } }
    assert.equal(becks > 0, does, `he on storey ${he}: ${becks}`); if (does) assert.ok(edge < 40, `${edge} from the edge`); }
});
test('HER LIGHT KEEPS HER AWAKE: with the bird up in the last tree the nest is lit before he does anything, it is in her eyes; it swings, the light sinks, she follows it for over a second, and is over', () => {
  for (const set of ['normal', 'easy'] as const) {
    const t = new NightTree(treeOf(2), set === 'easy'), b = t.beasts[2], n = t.nest!; [0, 1].forEach((i) => { Object.assign(t.beasts[i], { mode: 'bed', hollow: i }); t.hollows[i].full = i; }); Object.assign(b, { mode: 'stroll', up: 2, x: t.r.x + 90, y: boughY(t.r, 2), d: -1 }); const him: TreeHim = { x: t.r.x + 430, y: t.r.floor, vx: 0, vy: 0, grounded: true, steer: 0 };
    let glare = 0; for (let f = 0; f < 45; f++) { t.step(DT, him); glare = Math.max(glare, b.glare); } assert.ok(n.lit > 0.95 && glare > 0.8, `${n.lit} ${glare}`); assert.equal(b.mode, 'stroll');
    n.om = 1.7; n.shoves = 1; let s = 0, low = 1; for (; s < 4 && (b.mode as string) === 'stroll'; s += DT) { t.step(DT, him); low = Math.min(low, n.lit); } assert.ok((b.mode as string) === 'over' && s > 1 && s < 3, `${set}: ${b.mode} after ${s}`); assert.ok(low < 0.4, `the light: ${low}`);
  }
});
test('TWO FRIENDS ON A SHORT BOUGH, one by the bark and one by the edge: they lie still, and get up in their time (they had shoved each other to and fro for a minute)', () => {
  for (const set of [false, true]) for (const [a, c] of [[39, 85], [30, 70], [45, 120], [85, 39]]) {
    const t = new NightTree(treeOf(1), set), l = t.r.x; for (const [i, x] of [a, c].entries()) Object.assign(t.beasts[i], { mode: 'over', up: 2, x: l + x, y: boughY(t.r, 2), t: 6, dozes: true }); t.hollows.forEach((h) => { if (h.up === 2) h.full = 2; }); Object.assign(t.beasts[2], { mode: 'bed' });
    let way = 0, late = 0; for (let f = 0; f < 14 * 30; f++) { const w = [0, 1].map((i) => t.beasts[i].x); t.step(DT, FAR); if ([0, 1].every((i) => t.beasts[i].mode === 'over')) { late = f / 30; if (f > 60) way += Math.abs(t.beasts[0].x - w[0]) + Math.abs(t.beasts[1].x - w[1]); } }
    assert.ok(way < 12, `${a}, ${c}: ${way.toFixed(0)} px to and fro`); assert.ok(late < 11, `${a}, ${c}: ${late} s on their backs`);
  }
});
test('INTO THE NEXT TREE the picture stands at once where it belongs: it does not go up for the place he had in the last one', () => {
  const { r, P } = toy('w88'), q = P as unknown as { onward(p: unknown): void; laid: { next?: unknown } }; for (let n = 0; n < 2; n++) { wait(r, 1); q.onward(r.p); const y0 = P.oneScreen.y0; for (let f = 0; f < 20; f++) { r.frame({}); assert.equal(P.oneScreen.y0, y0, `tree ${n + 2}, step ${f}`); } }
});
