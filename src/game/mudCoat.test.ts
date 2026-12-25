/** THE COAT OF WET MUD (ENG-W9HEAT for 9-6; mudCoat.ts, pieces/coatPiece.ts): the rule, then the gray level in the real engine: what is too high, what is not, that nobody is stuck, and three thumbs */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { COAT_TOY, COAT_TOY_ROW as T, coatToyLayout } from './direct/coatHarness.ts';
import type { Setting } from './direct/lay.ts';
import { COAT, HUNTER, coatFaults, newCoatRun, stepCoat, type CoatEvent, type CoatRow, type HunterPhase } from './mudCoat.ts';
import type { CoatPiece } from './pieces/coatPiece.ts';
import type { HeatPiece } from './pieces/heatPiece.ts';

const S = ['normal', 'easy'] as const, H = T.coat.hunters, P = T.coat.puddles;
const toy = (s: Setting) => { const sim = chairToy(COAT_TOY, coatToyLayout, s); sim.safe = false; sim.p.invincibleTimer = 0; const of = <X,>(k: string) => (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === k) as unknown as X; return { sim, coat: of<CoatPiece>('coat'), heat: of<HeatPiece>('heat') }; };
const ONE: CoatRow = { puddles: [{ x: 0, w: 120, y: 0 }], hunters: [{ x: 500, y: 0, who: 'small' }] }, FL = [{ x0: -500, x1: 2000, y: 0 }];
const run = (l: CoatRow, easy = false) => { const r = newCoatRun(l), log: CoatEvent[] = []; return { r, log, go: (x: number, s: number, y = 0) => { for (let t = 0; t < s; t += DT) stepCoat(l, r, DT, { x, y, grounded: true }, easy, log); return log.map((e) => e.what); } }; };

test('mud is a coat, and he has it till somebody takes it', () => { const q = run(ONE); q.go(0, 0.1); assert.ok(q.r.on); q.go(200, 60); assert.ok(q.r.on && !q.r.bare); assert.deepEqual(q.log.map((e) => e.what), ['mud']); });
test('he shivers first, then he is out for a moment; he takes a coat and sleeps for good; bare it is a bump', () => {
  const wet = run(ONE); wet.go(0, 0.1); wet.go(500, 0.5); assert.equal(wet.r.hunters[0].phase, 'shivers'); wet.go(500, 5); assert.deepEqual(wet.log.map((e) => e.what), ['mud', 'shivers', 'pops', 'takes', 'sleeps']); wet.go(500, 20); assert.equal(wet.r.hunters[0].phase, 'sleeps'); assert.equal(wet.log.length, 5);
  const bare = run(ONE); assert.deepEqual(bare.go(500, 1), ['shivers', 'pops', 'bump']);
  const over = run(ONE); assert.deepEqual(over.go(500, 2, -HUNTER.small.tall - 5), ['shivers', 'pops'], 'over his head is over him');
});
test('bumped by the same one three times, he shivers longer', () => {
  const q = run(ONE); let t = 0; while (q.r.hunters[0].bumps < COAT.kind && t++ < 2000) q.go(500, DT);
  q.log.length = 0; let at = 0, from = -1, to = -1; while (to < 0 && at < 20) { q.go(500, DT); at += DT; if (from < 0 && q.log.some((e) => e.what === 'shivers')) from = at; if (q.log.some((e) => e.what === 'pops')) to = at; }
  assert.ok(Math.abs(to - from - COAT.shiver * COAT.longer) < 3 * DT, `${to - from}`);
});
test('handed on: the small one gets the first, the big one comes home, hurts nobody, and takes the second', () => {
  const q = run({ puddles: [{ x: 0, w: 120, y: 0 }], hunters: [{ x: 700, y: 0, who: 'big', gives: 460 }] }), h = q.r.hunters[0];
  q.go(0, 0.1); q.go(700, 1); assert.equal(h.phase, 'puts'); q.go(1000, 8); assert.ok(h.given); assert.equal(h.phase, 'shy'); assert.equal(h.x, 700);
  q.go(700, 6); assert.ok(!q.log.some((e) => e.what === 'bump')); q.go(0, 0.1); q.go(700, 2); assert.equal(h.phase, 'sleeps');
});
test('a level is told in words what is wrong with it', () => {
  assert.deepEqual(coatFaults(ONE, FL), []);
  const said = (l: Partial<CoatRow>, f = FL) => coatFaults({ ...ONE, ...l }, f).join('; ');
  assert.match(said({}, [{ x0: -500, x1: 600, y: 0 }, { x0: 600, x1: 900, y: -250 }]), /a pocket/);
  assert.match(said({ puddles: [] }), /never be given any/); assert.match(said({ puddles: [{ x: 300, w: 120, y: 0 }] }), /pops out over the puddle/); assert.match(said({ hunters: [{ x: 500, y: 0, who: 'small' }, { x: 640, y: 0, who: 'big' }] }), /too near/);
  assert.match(said({ hunters: [{ x: 1990, y: 0, who: 'big' }] }), /no floor under all of him/); assert.match(said({ puddles: [{ x: 0, w: 60, y: 0 }] }), /runs over it/); assert.match(said({ hunters: [{ x: 500, y: 0, who: 'big', gives: 3000 }] }), /does not lie on his floor/);
});

/** hops to the right as high as he can, again and again, from x: how high did his feet get him to stand */
const tries = (sim: RealPlay, from: number, y: number, ledge: number, past = -1e9): boolean => {
  for (const back of [30, 60, 100, 150, 200]) for (const second of [6, 9, 12, 15]) {
    sim.stand(from - back, y); sim.frame({});
    for (let k = 0; k < 120; k++) { sim.frame({ right: true, jump: true, press: k === 0 || k === second }); if (sim.p.grounded && sim.p.y <= ledge + 1 && sim.p.x > past) return true; if (k > 4 && sim.p.grounded) break; }
  }
  return false;
};
for (const s of S) test(`${s}: no jump gets him up a ledge, the lip and the leaf too; from the back of who sleeps there it does; from a small one's it does not`, () => {
  for (const [i, x] of [[1, 1500], [3, 2760], [7, 5000]] as const) {
    const h = H[i], top = h.y - T.up, q = toy(s); q.coat.run.hunters.forEach((z) => { z.phase = 'sleeps'; q.coat.run.safe = 1e9; });
    const { sim } = q; sim.frame({}); sim.frame({});
    const g = toy(s); g.coat.run.safe = 1e9; assert.equal(tries(g.sim, x, h.y, top), false, `bare to the ledge at ${x}`);
    assert.equal(tries(sim, h.x + 40, h.y - HUNTER.big.h, top), true, `from his back to the ledge at ${x}`);
  }
});
for (const s of S) test(`${s}: the shelf in the hard place: out of reach from the ground and from a small one, not from the big one under it; and from the shelf he gets to the ledge`, () => {
  const y = H[5].y, up = (from: number, at: number) => { for (const second of [6, 9, 12, 15]) for (const dx of [-50, 0, 50]) { const { sim, coat } = toy(s); coat.run.safe = 1e9; coat.run.hunters.forEach((h) => { h.phase = 'sleeps'; }); sim.frame({}); sim.stand(at + dx, from); sim.frame({}); for (let k = 0; k < 60; k++) { sim.frame({ jump: true, press: k === 0 || k === second }); if (sim.p.grounded && sim.p.y <= T.shelf.y + 1) return true; if (k > 4 && sim.p.grounded) break; } } return false; };
  assert.equal(up(y, 3700), false); assert.equal(up(y - HUNTER.big.h, H[5].x), true); assert.equal(up(y - HUNTER.small.h, H[4].x), false);
  const { sim } = toy(s); assert.equal(tries(sim, T.shelf.x1 + 10, T.shelf.y, T.floors[3].y, 4020), true);
  const g = toy(s); g.coat.run.safe = 1e9; g.coat.run.hunters[6].phase = 'sleeps'; assert.equal(tries(g.sim, 4040, y, T.floors[3].y), false, 'nor from the ground to the ledge');
});
test('in a wet coat nothing warms him; beside who sleeps, and on him, it is cool', () => {
  const { sim, coat, heat } = toy('normal'), hot = T.hot[2]; sim.stand(P[2].x, P[2].y); sim.frame({}); sim.frame({}); assert.ok(coat.run.on);
  sim.stand(hot.x0 + 30, hot.y); sim.wait(2); assert.equal(heat.run.heat, 0); coat.run.on = false; sim.wait(2); assert.ok(heat.run.heat > 0.2);
  coat.run.hunters[2].phase = 'sleeps'; sim.stand(H[2].x + 70, H[2].y); sim.frame({}); sim.frame({}); assert.equal(heat.run.heat, 0); assert.ok(!heat.isHot(H[2].x + 70, H[2].y));
});
test('a lost life takes his coat; who sleeps sleeps on, and nobody is left on his way', () => {
  for (const at of ['puts', 'looks', 'brings', 'comes'] as HunterPhase[]) { const { sim, coat } = toy('normal'); sim.frame({}); const h = coat.run.hunters[7]; h.phase = at; h.x = 4700; coat.run.hunters[0].phase = 'sleeps'; coat.run.on = true; coat.respawn(); assert.equal(coat.run.on, false); assert.equal(coat.run.hunters[0].phase, 'sleeps'); assert.ok(h.given && h.phase === 'shy' && h.x === H[7].x); }
});
for (const s of S) test(`${s}: bare, a bump is ${s === 'easy' ? 'no heart, he is thrown back' : 'a heart, and one only'}; in a coat it is none`, () => {
  const { sim, coat } = toy(s), hp = sim.p.hp; sim.stand(H[0].x, H[0].y); sim.wait(1.3); assert.equal(sim.p.hp, s === 'easy' ? hp : hp - 1); if (s === 'easy') assert.ok(Math.abs(sim.p.x - H[0].x) > 20); assert.equal(coat.log.filter((e) => e.what === 'bump').length, 1);
  const w = toy(s); w.sim.stand(P[0].x, P[0].y); w.sim.frame({}); w.sim.frame({}); w.sim.stand(H[0].x, H[0].y); w.sim.wait(3); assert.equal(w.sim.p.hp, hp); assert.equal(w.coat.run.hunters[0].phase, 'sleeps');
});
test('after a coat is taken he steps aside, so the face stays free; the first time he is held till he has looked at his shorts and at us, after that only while he stands; nothing warms him meanwhile', () => {
  const { sim, coat, heat } = toy('normal'), give = (i: number) => { const h = H[i]; coat.run.on = true; sim.stand(h.x - 20, h.y); let n = 0; while (coat.log.filter((e) => e.what === 'takes' && e.who === i).length === 0 && n++ < 90) sim.frame({}); assert.ok(n < 90); };
  const looks = () => (coat as unknown as { looks: string | null }).looks;
  give(0); const saw: string[] = []; let held = 0;
  for (let t = 0; t < COAT.us + 0.3; t += DT) { const x = sim.p.x; sim.frame({ right: true }); const l = looks(); if (l && saw.at(-1) !== l) saw.push(l); if (l && Math.abs(sim.p.x - x) < 0.5) held += DT; if (l) { assert.ok(Math.abs(sim.p.x - H[0].x - COAT.aside.small) < 2, 'beside him'); assert.equal(heat.run.heat, 0); } }
  assert.deepEqual(saw, ['look_down', 'shock']); assert.ok(held > COAT.us - COAT.steps - 0.15, `${held}`); assert.ok(sim.p.x > H[0].x + COAT.aside.small + 10, 'and on he goes');
  give(3); for (let t = 0; t < COAT.steps + 0.1; t += DT) sim.frame({}); assert.equal(looks(), 'look_down'); assert.ok(Math.abs(sim.p.x - H[3].x - COAT.aside.big) < 2);
  sim.frame({ left: true }); sim.frame({ left: true }); sim.frame({ left: true }); assert.equal(looks(), null, 'the second time he goes when he likes');
});
for (const s of S) test(`${s}: the fork: over the top he keeps his coat, straight on he loses it; and mud is close behind the wrong one`, () => {
  const way = (over: boolean) => {
    const { sim, coat } = toy(s); coat.run.on = true; sim.stand(T.fork.x0 - 70, H[2].y); sim.frame({});
    for (let k = 0; k < 110 && sim.p.x < T.fork.x1 + 60; k++) sim.frame({ right: true, jump: over && k < 14, press: over && k === 0 });
    return coat.run.on;
  };
  assert.equal(way(true), true); assert.equal(way(false), false);
  assert.ok(H[2].x - P[2].x < 420 && H[2].x > T.fork.x0 && H[2].x < T.fork.x1);
});
test('while a coat is handed on the picture holds all three of them, and lets go when he is home', () => {
  const { sim, coat } = toy('normal'), h = H[7]; let asked = 0; const host = (sim.e as unknown as { pieceHost: { frame(b: { x0: number; x1: number }): void } }).pieceHost, was = host.frame.bind(host);
  host.frame = (b) => { if (b.x0 <= h.gives! - 60 && b.x1 >= h.x) asked++; was(b); };
  coat.run.on = true; sim.stand(h.x - 20, h.y); sim.wait(1.5); assert.ok(asked > 10); let n = 0; while (coat.run.hunters[7].phase !== 'shy' && n++ < 300) sim.frame({}); asked = 0; sim.wait(0.5); assert.equal(asked, 0);
});
