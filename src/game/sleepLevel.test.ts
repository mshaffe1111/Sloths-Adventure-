/** 8-7 with both halves joined (a gray toy; ENG-W6HERD): nobody is left out, whom he has brought is whom he finds in the tree, and one flick takes him up from the ground */
import assert from 'node:assert/strict';
import test from 'node:test';
import './headlessDom.ts';
import { SLEEP_TOY, sleepLayout } from './direct/sleepwalkHarness.ts';
import { GROUND, GroundWalk } from './sleepGround.ts';
import type { Him, Sleepwalk } from './sleepwalk.ts';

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
