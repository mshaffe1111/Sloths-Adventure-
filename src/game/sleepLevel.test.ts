/** 8-7 with both halves joined (a gray toy; ENG-W6HERD): nobody is left out, whom he has brought is whom he finds in the tree, and one flick takes him up from the ground */
import assert from 'node:assert/strict';
import test from 'node:test';
import './headlessDom.ts';
import { SLEEP_TOY, sleepLayout, sleepPainted, TREE } from './direct/sleepwalkHarness.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CLIMB_CLEAR } from './vineTop.ts';
import { GROUND, GroundWalk } from './sleepGround.ts';
import { Sleepwalk, type Him } from './sleepwalk.ts';

const DT = 1 / 30, run = (r: Sleepwalk, secs: number, him: Him) => { for (let t = 0; t < secs; t += DT) r.step(DT, him); };
/** so many of them home, and he beside them */
const home = (way: 'ground' | 'level', who: number[]): { r: GroundWalk; him: Him } => {
  const r = new GroundWalk(sleepLayout(way).sleepwalk!), h = r.row.ground!.home, him: Him = { x: h.x + 120, y: h.y, vx: 0, vy: 0, grounded: true };
  who.forEach((i, k) => { r.of[i].found = true; Object.assign(r.walkers[i], { how: 'home', t: 0, x: h.x + GROUND.heap * k, y: h.y }); }); return { r, him };
};
test('over the ground alone no round ends while one is out: the fireflies bring them, one after the other; unless he goes out for them himself', () => {
  const { r, him } = home('ground', [0, 1, 2, 3, 4]); run(r, GROUND.fetch - 0.5, him); assert.ok(r.ready); assert.ok(!r.done); assert.equal(r.home, 5); run(r, 6, him); assert.equal(r.home, 7); assert.ok(r.done);
  const q = home('ground', [0, 1, 2, 3, 4]); run(q.r, 2, q.him); run(q.r, 10, { ...q.him, x: q.him.x + GROUND.off }); assert.equal(q.r.home, 5); assert.ok(!q.r.ready);
});
test('everybody sits at their door: it ends wherever he stands on that side; from further off the light leads him home; at the tree, in, when he has had his quiet', () => {
  const all = [0, 1, 2, 3, 4, 5, 6], a = home('ground', all); run(a.r, 1, { ...a.him, x: a.him.x + 250 }); assert.ok(a.r.done);
  const b = home('ground', all), far = { ...b.him, x: b.him.x + 900 }; run(b.r, 3, far); assert.ok(!b.r.done); assert.ok(b.r.want(far)!.x < far.x); assert.ok(b.r.idle > 2);
  const c = home('level', all); run(c.r, GROUND.quiet - 1, c.him); assert.equal(c.r.want(c.him), null); run(c.r, 4, c.him); assert.ok(c.r.want(c.him)!.x < c.r.row.ground!.home.x); assert.ok(c.r.idle > 1.5);
});
for (const who of [[0, 1, 2, 3, 4], [0, 1, 3, 4, 5, 2], [0, 1, 2, 3, 4, 5, 6]]) test(`into the tree with ${who.length}: those he found sleep in its two doors, and the bed gets all seven`, () => {
  const { r, him } = home('level', who); run(r, 9, him); assert.ok(r.ready); assert.ok(!r.done, 'it goes on up there'); assert.equal(r.home, who.length, 'and nobody is fetched yet');
  const up = r.upstairs(); assert.equal(up.run.walkers.length, who.length); assert.deepEqual([...up.ids.slice(0, who.length)].sort(), [...who].sort()); assert.equal(up.run.walkers.length + up.run.row.late!, 7); assert.equal(new Set(up.ids).size, 7);
});
const { chairToy } = await import('./direct/chairsToy.ts');
for (const held of [1, 3, 7]) test(`under a gap one flick takes him up into it, the thumb on it for ${held} frames`, () => {
  const t = chairToy(SLEEP_TOY, (s) => sleepLayout('tree', s), 'normal'), piece = () => (t.e as unknown as { pieces: Array<{ kind: string; run: Sleepwalk }> }).pieces.find((q) => q.kind === 'sleepwalk')!; t.frame({});
  const g = piece().run.row.gaps.find((q) => q.y === 1350 && q.x0 > 700)!; Object.assign(t.p, { x: g.x0 + 40, y: 1500, vx: 0, vy: 0 }); for (let i = 0; i < 8; i++) t.frame({});
  for (let i = 0; i < held; i++) t.frame({ press: i === 0, jump: true }); for (let i = 0; i < 40 && !piece().run.hangs; i++) t.frame({}); assert.equal(piece().run.hangs && piece().run.row.gaps[piece().run.hangs!.gap], g);
});
type Piece = { kind: string; run: Sleepwalk; land_: GroundWalk; tree: { run: Sleepwalk; n: number }; dot: unknown; tells: { say: string; n: number } };
const level = () => { const t = chairToy(SLEEP_TOY, (s) => sleepLayout('level', s), 'normal'), q = (t.e as unknown as { pieces: Piece[] }).pieces.find((z) => z.kind === 'sleepwalk')!, wait = (secs: number, keys = {}) => { for (let k = 0; k < secs * 30; k++) t.frame(keys); }; t.frame({}); return { t, q, wait }; };
test('he begins up in the empty tree and comes down the liana past every floor, on to the ground', () => {
  const { t, q, wait } = level(), top = q.tree.run.row.nest.y; assert.equal(t.p.y, top); assert.equal(q.run, q.tree.run); assert.equal(q.run.walkers.length, 0);
  wait(2, { right: true }); assert.equal(t.p.y, top, 'the bough holds him at its end'); let hung = 0; for (let k = 0; k < 150 && q.run !== q.land_; k++) { t.frame({ down: true }); if (t.p.climbing) hung++; } wait(1); assert.ok(hung > 60); assert.equal(q.run, q.land_); assert.equal(t.p.y, q.land_.row.ground!.home.y);
});
test('the liana hangs clear in front of the bough he comes from, in gray and in paint: on no wood; wherever he stands on it a pull down takes it, or she sends him further out', () => {
  for (const lay of [sleepLayout, sleepPainted]) {
    const L = lay('level', 'normal'), S = layDirect(threadFixtureLevel(SLEEP_TOY), L, 'normal'), v = S.vines.find((q) => q.vineType === 'tree_climb')!, end = v.x - CLIMB_CLEAR;
    assert.ok(S.platforms.some((p) => p.x + p.width === end && p.y === v.topY - 4), 'the bough ends there'); assert.deepEqual(S.platforms.filter((p) => p.y + p.height > v.topY && p.y < v.bottomY && v.x + 21 > p.x && v.x - 21 < p.x + p.width).map((p) => [p.x, p.y]), []);
    if (lay === sleepPainted) assert.equal(v.hung, end);
  }
  let near = 0, far = 0;
  for (let back = 16; back < 130; back += 6) {
    const { t, q, wait } = level(), y = t.p.y, e = q.tree.run.row.ends!.find((z) => z.y === y && z.dir > 0)!; Object.assign(t.p, { x: e.x - back, y, vx: 0, vy: 0 }); wait(0.2); let say = ''; const g = q as unknown as { tell: (c: unknown, h: unknown, say: string) => void; draw: (c: unknown, layer: string, h: unknown) => void }, pen: unknown = new Proxy(function () {}, { get: (_t, k) => (k === 'measureText' ? () => ({ width: 10 }) : pen), apply: () => pen, set: () => true }); g.tell = (_c, _h, s) => { say = s; };
    for (let k = 0; k < 400 && !say; k++) { t.frame({}); for (const layer of ['under', 'world', 'front', 'glow']) g.draw(pen, layer, (t.e as unknown as { pieceHost: unknown }).pieceHost); } assert.ok(say, `at ${back} px she says something`);
    for (let k = 0; k < 10; k++) t.frame({ down: true }); assert.equal(t.p.climbing, say === 'Pull down. Slide.', `${back} px before the end she says "${say}"`); if (t.p.climbing) near++; else far++;
  }
  assert.ok(near >= 5 && far >= 5, `${near} ${far}`);
});
test('on the way out a thumb held right takes him over every gap after a moment, with nobody near; with one of them near he stays lying, and so he does on the way home', () => {
  const at = (g: { x0: number; x1: number; y: number }, dir: 1 | -1, near: boolean) => {
    const { t, q } = level(), L = q.land_; Object.assign(t.p, { x: dir > 0 ? g.x0 - 80 : g.x1 + 80, y: g.y, vx: 0, vy: 0, climbing: false }); for (let k = 0; k < 6; k++) t.frame({}); L.walkers.forEach((w, i) => { if (near && !i) { L.of[i].found = L.of[i].fooled = true; Object.assign(w, { how: 'waits', t: 0, x: g.x1 + 20, y: g.y, dir: -1 }); } });
    let lay = 0; for (let k = 0; k < 75; k++) { t.frame(dir > 0 ? { right: true } : { left: true }); if (q.run.hangs) lay++; } return { lay: lay / 30, x: t.p.x, hangs: !!q.run.hangs };
  };
  const G = level().q.land_.row.gaps; for (const g of G.slice(0, 3)) { const o = at(g, 1, false); assert.ok(o.lay > 0.7 && o.lay < 1.1, `${g.x0}: he lay ${o.lay} s`); assert.ok(o.x > g.x1 + 60, `${g.x0}: ${o.x}`); }
  assert.ok(at(G[0], 1, true).hangs, 'one near him'); assert.ok(at(G[1], -1, false).hangs, 'homeward');
});
test('a petal comes down on to him in a gap once everybody he has found is over it: never on the way out, never while one of them is on him or still to come, and he has it without moving', () => {
  type Item = { type: string; x: number; y: number; hidden?: boolean; collected: boolean }; const { t, q } = level(), L = q.land_, k = 2, g = L.row.gaps[k], all = (t.e as unknown as { collectibles: Item[] }).collectibles, mid = (g.x0 + g.x1) / 2, own = all.find((c) => c.type === 'flower' && c.x === mid && Math.abs(c.y - g.y) < 40)!;
  assert.ok(own.hidden); Object.assign(t.p, { x: mid, y: g.y - 12, vx: 0, vy: 60, grounded: false, climbing: false }); for (let i = 0; i < 60; i++) t.frame({}); assert.equal(q.run.hangs?.gap, k); assert.ok(own.hidden && !own.collected, 'on the way out');
  for (const [i, x] of [[0, g.x1 + 60], [1, g.x1 + 100], [2, g.x1 + 260]] as const) { L.of[i].found = L.of[i].fooled = true; Object.assign(L.walkers[i], { how: 'walks', t: 0, x, y: g.y, dir: -1, back: { x: g.x1 + 14, y: g.y, dir: -1 } }); }
  const his = () => L.walkers.slice(0, 3), over = () => his().every((w) => w.x < g.x0); let came = -1, near = 0, had = 0; for (let i = 0; i < 360 && !own.collected; i++) { t.frame({}); if (came < 0 && !own.hidden) { came = i; assert.ok(his().filter((w) => w.x >= g.x0).length <= 1 && his().every((w) => w.x < mid), his().map((w) => `${w.how}${Math.round(w.x)}`).join(' ')); } if (!over()) { assert.ok(!own.collected); near = i; } if (own.collected) had = i; }
  assert.ok(came > 0 && own.collected, `came ${came}`); assert.ok(had - near <= 6, `he has it as the last one steps off him: ${had - near} frames later`); assert.equal(q.run.hangs?.gap, k, 'he has not moved'); assert.equal(all.filter((c) => c.type === 'flower' && c.hidden).length, 5, 'and no other came');
});
test('a second flick up to 1.25 s after the one that brought him (Easy; Normal 0.7) drops nobody, up or leaning to a side; a later one lets go; and with nobody on him he is out at once, however soon', () => {
  const play = (easy: boolean, after: number, lean: 0 | 1 | -1, walker: boolean) => {
    const t = chairToy(SLEEP_TOY, (s) => sleepLayout('level', s), easy ? 'easy' : 'normal'), q = (t.e as unknown as { pieces: Piece[] }).pieces.find((z) => z.kind === 'sleepwalk')!, L = q.land_, g = L.row.gaps[2]; t.frame({}); Object.assign(t.p, { x: g.x0 - 60, y: g.y, vx: 0, vy: 0, climbing: false }); for (let k = 0; k < 8; k++) t.frame({});
    let k = 0; for (; k < 60 && !L.hangs; k++) t.frame({ right: true, press: k === 0, jump: k < 4 }); assert.ok(L.hangs, 'his flick brings him into the gap'); if (walker) { L.of[0].found = L.of[0].fooled = true; Object.assign(L.walkers[0], { how: 'walks', t: 0, x: g.x1 + 4, y: g.y, dir: -1, back: { x: g.x1 + 14, y: g.y, dir: -1 } }); }
    for (; k < after * 30; k++) { t.frame({}); const w = L.walkers[0]; if (walker && w.x < g.x1 - 40) w.x = g.x1 - 40; /* (she is always on him, not half over) */ } const keys = lean > 0 ? { right: true } : lean < 0 ? { left: true } : {}; let out = -1; for (let i = 0; i < 24; i++) { const w = L.walkers[0]; if (walker && L.hangs && w.x < g.x1 - 40) w.x = g.x1 - 40; t.frame(i < 5 ? { ...keys, press: i === 0, jump: true } : {}); if (out < 0 && !L.hangs) out = i; }
    return { out, fell: L.log.filter((e) => e.what === 'falls').length };
  };
  for (const lean of [0, 1, -1] as const) {
    for (const s of [0.85, 1, 1.15, 1.25]) assert.deepEqual(play(true, s, lean, true), { out: -1, fell: 0 }, `Easy, ${s} s after, lean ${lean}`); assert.deepEqual(play(false, 0.7, lean, true), { out: -1, fell: 0 }, `Normal, lean ${lean}`);
    assert.ok(play(true, 1.7, lean, true).out >= 0, `Easy, late, lean ${lean}`); assert.ok(play(false, 1.2, lean, true).out >= 0, `Normal, late, lean ${lean}`); for (const easy of [true, false]) { const { out } = play(easy, 0.9, lean, false); assert.ok(out >= 0 && out <= 4, `nobody on him, lean ${lean}: ${out}`); }
  }
});
test('who springs off as the petal comes down on him has it; and it is not left hanging in the gap', () => {
  type Item = { type: string; x: number; y: number; hidden?: boolean; collected: boolean }; for (const wait of [1, 4, 8, 12]) {
    const { t, q } = level(), L = q.land_, k = 2, g = L.row.gaps[k], mid = (g.x0 + g.x1) / 2, own = (t.e as unknown as { collectibles: Item[] }).collectibles.find((c) => c.type === 'flower' && c.x === mid && Math.abs(c.y - g.y) < 40)!; Object.assign(t.p, { x: mid, y: g.y - 12, vx: 0, vy: 60, grounded: false, climbing: false }); for (let i = 0; i < 60; i++) t.frame({});
    L.of[0].found = L.of[0].fooled = true; Object.assign(L.walkers[0], { how: 'walks', t: 0, x: g.x1 + 40, y: g.y, dir: -1, back: { x: g.x1 + 14, y: g.y, dir: -1 } }); let i = 0; for (; i < 200 && own.hidden; i++) t.frame({}); assert.ok(!own.hidden); for (let n = 0; n < wait; n++) t.frame({}); if (own.collected) continue;
    for (let n = 0; n < 6; n++) t.frame({ press: n === 0, jump: true }); assert.equal(q.run.hangs, null, `${wait} frames on: he is off`); assert.ok(own.collected, `${wait} frames on: he has it`); assert.equal(L.log.filter((e) => e.what === 'falls').length, 0);
  }
});
test('he goes up with five: she asks, once; he may go out again, and whom he finds then she counts; the bed waits for the others', () => {
  const { t, q, wait } = level(), L = q.land_, h = L.row.ground!.home, put = (x: number, y = h.y) => Object.assign(t.p, { x, y, vx: 0, vy: 0, climbing: false }); put(h.x + 120); wait(0.3); assert.equal(q.run, L);
  L.walkers.forEach((w, i) => { if (i < 5) { L.of[i].found = L.of[i].fooled = true; Object.assign(w, { how: 'home', t: 0, x: h.x + GROUND.heap * i, y: h.y }); } }); wait(0.5); const g = q.tree.run.row.gaps[1], x = (g.x0 + g.x1) / 2; put(x); wait(0.5); assert.equal(q.tree.n, 5);
  t.frame({ press: true, jump: true }); for (let k = 0; k < 40 && q.run === L; k++) t.frame({}); assert.equal(q.run, q.tree.run); wait(0.2); assert.equal(q.tells.say, 'Five...?'); wait(5); assert.equal(q.dot, null);
  q.run.leave(); put(h.x + 300); wait(0.3); assert.equal(q.run, L); assert.ok(q.dot); L.of[6].found = true; Object.assign(L.walkers[6], { how: 'home', t: 0, x: h.x, y: h.y }); wait(2); assert.equal(L.with, 6); assert.equal(q.tree.n + q.tree.run.row.late!, 7);
  // (one drops off: she says so, and wonders)
  Object.assign(q.tells, { n: 6 }); Object.assign(L.walkers[6], { how: 'floats', t: -1 }); wait(0.6); assert.equal(q.tells.say, 'Five. ...Five?');
});
test('the level can ask whether he has brought all seven himself: not with six, not while the seventh is on its way; still so when he is up in the tree', () => {
  const { t, q, wait } = level(), L = q.land_, h = L.row.ground!.home, all = () => (q as unknown as { allSeven: boolean }).allSeven, put = (x: number) => Object.assign(t.p, { x, y: h.y, vx: 0, vy: 0, climbing: false }); assert.equal(all(), false); put(h.x + 120); wait(0.3);
  const sits = (i: number) => { L.of[i].found = L.of[i].fooled = true; Object.assign(L.walkers[i], { how: 'home', t: 0, x: h.x + GROUND.heap * i, y: h.y }); }; for (let i = 0; i < 6; i++) sits(i); wait(0.5); assert.equal(all(), false, 'six');
  L.of[6].found = true; assert.equal(all(), false, 'found, and not home yet'); sits(6); wait(0.5); assert.equal(all(), true);
  const g = q.tree.run.row.gaps[1]; put((g.x0 + g.x1) / 2); wait(0.5); t.frame({ press: true, jump: true }); for (let k = 0; k < 40 && q.run === L; k++) t.frame({}); assert.equal(q.run, q.tree.run); wait(1); assert.equal(all(), true, 'up in the tree');
});
for (const held of [1, 3, 9]) test(`under the bough with the leaves one flick takes him up on to it, the thumb on it for ${held} frames`, () => {
  const t = chairToy(SLEEP_TOY, (s) => sleepLayout('ground', s), 'normal'), l = sleepLayout('ground').sleepwalk!.ground!.leaves![0]; t.frame({}); Object.assign(t.p, { x: l.x - 60, y: 1000, vx: 0, vy: 0 }); for (let i = 0; i < 8; i++) t.frame({});
  for (let i = 0; i < held; i++) t.frame({ press: i === 0, jump: true }); for (let i = 0; i < 40; i++) t.frame({}); assert.equal(t.p.y, l.y); assert.ok(t.p.grounded);
});
for (let wait = 0; wait <= 30; wait++) test(`two thumbs: he hangs where they meet, one leans, the other flicks up ${wait} frames later (up to a second): into the gap a floor up on that side`, () => {
  for (const dir of [-1, 1]) for (const k of [TREE.walls[0], TREE.meet]) {
    const t = chairToy(SLEEP_TOY, (s) => sleepLayout('tree', s), 'normal'), run = () => (t.e as unknown as { pieces: Array<{ kind: string; run: Sleepwalk }> }).pieces.find((q) => q.kind === 'sleepwalk')!.run, y = TREE.foot - TREE.storey * k, lean = dir < 0 ? { left: true } : { right: true }; t.frame({});
    const G = run().row.gaps, from = G.find((q) => q.y === y)!, mid = (q: { x0: number; x1: number }) => (q.x0 + q.x1) / 2, to = G.find((q) => q.y === y - TREE.storey && (mid(q) - mid(from)) * dir > 40), same = G.some((q) => q.y === y && (mid(q) - mid(from)) * dir > 40); if (!to || same) continue;
    Object.assign(t.p, { x: mid(from), y: y - 20, vx: 0, vy: 60, grounded: false }); for (let i = 0; i < 20; i++) t.frame({}); assert.equal(run().row.gaps[run().hangs!.gap], from);
    for (let i = 0; i < wait; i++) t.frame(lean); t.frame({ ...lean, press: true, jump: true }); for (let i = 0; i < 6; i++) t.frame({ ...lean, jump: true }); for (let i = 0; i < 40 && !run().hangs; i++) t.frame({}); assert.equal(run().hangs && run().row.gaps[run().hangs!.gap], to, `floor ${k + 1}, ${dir < 0 ? 'left' : 'right'}`);
  }
});
