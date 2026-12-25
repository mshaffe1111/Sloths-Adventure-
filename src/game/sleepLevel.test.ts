/** 8-7 with both halves joined (a gray toy; ENG-W6HERD): nobody is left out, whom he has brought is whom he finds in the tree, and one flick takes him up from the ground */
import assert from 'node:assert/strict';
import test from 'node:test';
import './headlessDom.ts';
import { SLEEP_TOY, sleepLayout, TREE } from './direct/sleepwalkHarness.ts';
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
test('he goes up with five: she asks, once; he may go out again, and whom he finds then she counts; the bed waits for the others', () => {
  const { t, q, wait } = level(), L = q.land_, h = L.row.ground!.home, put = (x: number, y = h.y) => Object.assign(t.p, { x, y, vx: 0, vy: 0, climbing: false }); put(h.x + 120); wait(0.3); assert.equal(q.run, L);
  L.walkers.forEach((w, i) => { if (i < 5) { L.of[i].found = L.of[i].fooled = true; Object.assign(w, { how: 'home', t: 0, x: h.x + GROUND.heap * i, y: h.y }); } }); wait(0.5); const g = q.tree.run.row.gaps[1], x = (g.x0 + g.x1) / 2; put(x); wait(0.5); assert.equal(q.tree.n, 5);
  t.frame({ press: true, jump: true }); for (let k = 0; k < 40 && q.run === L; k++) t.frame({}); assert.equal(q.run, q.tree.run); wait(0.2); assert.equal(q.tells.say, 'Five...?'); wait(5); assert.equal(q.dot, null);
  q.run.leave(); put(h.x + 300); wait(0.3); assert.equal(q.run, L); assert.ok(q.dot); L.of[6].found = true; Object.assign(L.walkers[6], { how: 'home', t: 0, x: h.x, y: h.y }); wait(2); assert.equal(L.with, 6); assert.equal(q.tree.n + q.tree.run.row.late!, 7);
  // (one drops off: she says so, and wonders)
  Object.assign(q.tells, { n: 6 }); Object.assign(L.walkers[6], { how: 'floats', t: -1 }); wait(0.6); assert.equal(q.tells.say, 'Five. ...Five?');
});
for (const held of [1, 3, 9]) test(`under the bough with the leaves one flick takes him up on to it, the thumb on it for ${held} frames`, () => {
  const t = chairToy(SLEEP_TOY, (s) => sleepLayout('ground', s), 'normal'), l = sleepLayout('ground').sleepwalk!.ground!.leaves![0]; t.frame({}); Object.assign(t.p, { x: l.x - 60, y: 1000, vx: 0, vy: 0 }); for (let i = 0; i < 8; i++) t.frame({});
  for (let i = 0; i < held; i++) t.frame({ press: i === 0, jump: true }); for (let i = 0; i < 40; i++) t.frame({}); assert.equal(t.p.y, l.y); assert.ok(t.p.grounded);
});
/** the higher meeting: three on the left and four on the right, asleep, and they have met before */
const high = () => {
  const R = new Sleepwalk(sleepLayout('high').sleepwalk!.ground!.up!), y = R.row.meets![1], gap = R.row.gaps.findIndex((g) => g.y === y), g = R.row.gaps[gap]; R.met = 1;
  for (const d of [0, 1]) R.walkers.filter((w) => w.den === d).forEach((w, i) => { const dir = d ? -1 : 1, slot = (dir > 0 ? g.x0 : g.x1) - dir * (64 + 21 * i); Object.assign(w, { how: 'in', t: 1, rung: 4, across: 3, x: slot, y, slot, dir, back: { x: slot, y, dir } }); });
  const hang: Him = { x: (g.x0 + g.x1) / 2, y: y + 6, vx: 0, vy: 90, grounded: false }, stand = (x: number, vx = 0): Him => ({ x, y, vx, vy: 0, grounded: true }), end = R.row.ends!.find((e) => e.y === y && e.dir > 0)!, falls = () => R.log.filter((e) => e.what === 'falls').length, four = R.walkers.filter((w) => w.den === 1); return { R, gap, hang, stand, end, falls, four };
};
test('the higher meeting: he turns the four, is the bridge of the three, the wall of the four at the bough\'s end, and their bridge; nobody falls', () => {
  const { R, gap, hang, stand, end, falls, four } = high(); run(R, 1.8, stand(four[0].x - 22)); assert.ok(four.every((w) => w.dir > 0), 'turned'); R.take(gap, hang);
  while (!R.walkers.filter((w) => w.den === 0).every((w) => w.across === 4) && R.t < 20) R.step(DT, hang); assert.ok(four.every((w) => w.how === 'in'), 'they sleep till then'); run(R, 0.4, hang); R.leave(); for (let t = 0; t < 1.3; t += DT) R.step(DT, stand(Math.min(end.x - 34, hang.x + 285 * t), 285));
  for (let t = 0; t < 9 && !four.every((w) => w.dir < 0); t += DT) R.step(DT, stand(end.x - 34)); assert.ok(four.every((w) => w.dir < 0)); R.take(gap, hang); run(R, 6, hang); assert.ok(four.every((w) => w.across === 4)); assert.equal(falls(), 0);
});
test('the higher meeting: nobody stands at the end: they waver there, go back to their places, and cross when he hangs there', () => {
  const { R, gap, hang, stand, falls, four } = high(); run(R, 1.8, stand(four[0].x - 22)); R.take(gap, hang); run(R, 18, hang); assert.equal(falls(), 0); assert.ok(four.every((w) => w.across === 4), 'he only had to go on hanging there');
});
test('the higher meeting: he turns both rows: the first turns back, and nobody waits for ever', () => {
  const { R, gap, hang, stand, falls, four } = high(), three = R.walkers.filter((w) => w.den === 0); run(R, 1.8, stand(four[0].x - 22)); run(R, 1.8, stand(three[0].x + 22)); run(R, 0.2, stand(1000)); assert.ok(four.every((w) => w.dir < 0)); assert.ok(three.every((w) => w.dir < 0));
  R.take(gap, hang); run(R, 24, hang); assert.ok(R.walkers.every((w) => w.across === 4)); assert.equal(falls(), 0);
});
for (const wait of [0, 1, 3, 7]) test(`two thumbs: he hangs where they meet, one leans, the other flicks up ${wait} frames later: into the gap a floor up on that side`, () => {
  for (const dir of [-1, 1]) for (const k of [TREE.walls[0], TREE.meet]) {
    const t = chairToy(SLEEP_TOY, (s) => sleepLayout('tree', s), 'normal'), run = () => (t.e as unknown as { pieces: Array<{ kind: string; run: Sleepwalk }> }).pieces.find((q) => q.kind === 'sleepwalk')!.run, y = TREE.foot - TREE.storey * k, lean = dir < 0 ? { left: true } : { right: true }; t.frame({});
    const G = run().row.gaps, from = G.find((q) => q.y === y)!, mid = (q: { x0: number; x1: number }) => (q.x0 + q.x1) / 2, to = G.find((q) => q.y === y - TREE.storey && (mid(q) - mid(from)) * dir > 40), same = G.some((q) => q.y === y && (mid(q) - mid(from)) * dir > 40); if (!to || same) continue;
    Object.assign(t.p, { x: mid(from), y: y - 20, vx: 0, vy: 60, grounded: false }); for (let i = 0; i < 20; i++) t.frame({}); assert.equal(run().row.gaps[run().hangs!.gap], from);
    for (let i = 0; i < wait; i++) t.frame(lean); t.frame({ ...lean, press: true, jump: true }); for (let i = 0; i < 6; i++) t.frame({ ...lean, jump: true }); for (let i = 0; i < 40 && !run().hangs; i++) t.frame({}); assert.equal(run().hangs && run().row.gaps[run().hangs!.gap], to, `floor ${k + 1}, ${dir < 0 ? 'left' : 'right'}`);
  }
});
