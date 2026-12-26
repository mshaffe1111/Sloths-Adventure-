/** THE COAT OF WET MUD (ENG-W9HEAT for 9-6; mudCoat.ts, pieces/coatPiece.ts): the rule, then the gray level in the real engine: what is too high, what is not, that nobody is stuck, and three thumbs */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { COAT_TOY, COAT_TOY_ROW as T, coatToyLayout } from './direct/coatHarness.ts';
import { UP } from './direct/level96.ts';
import type { Setting } from './direct/lay.ts';
import { COAT, HUNTER, coatFaults, newCoatRun, stepCoat, type CoatEvent, type CoatRow, type HunterPhase } from './mudCoat.ts';
import type { CoatPiece } from './pieces/coatPiece.ts';
import type { HeatPiece } from './pieces/heatPiece.ts';

const S = ['normal', 'easy'] as const, H = T.coat.hunters, P = T.coat.puddles, SHELF = T.shelves[0];
const toy = (s: Setting) => { const sim = chairToy(COAT_TOY, coatToyLayout, s); sim.safe = false; sim.p.invincibleTimer = 0; const of = <X,>(k: string) => (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === k) as unknown as X; return { sim, coat: of<CoatPiece>('coat'), heat: of<HeatPiece>('heat') }; };
const ONE: CoatRow = { puddles: [{ x: 0, w: 120, y: 0 }], hunters: [{ x: 500, y: 0, who: 'small' }] }, BIG: CoatRow = { puddles: [{ x: 0, w: 120, y: 0 }], hunters: [{ x: 500, y: 0, who: 'big' }] }, FL = [{ x0: -500, x1: 2000, y: 0 }];
const run = (l: CoatRow, easy = false) => { const r = newCoatRun(l), log: CoatEvent[] = []; return { r, log, go: (x: number, s: number, y = 0, still = false) => { for (let t = 0; t < s; t += DT) stepCoat(l, r, DT, { x, y, grounded: true, still }, easy, log); return log.map((e) => e.what); } }; };

test('mud is a coat, and he has it till somebody has it from him', () => { const q = run(ONE); q.go(0, 0.1); assert.ok(q.r.on); q.go(200, 60); assert.ok(q.r.on && !q.r.bare); assert.deepEqual(q.log.map((e) => e.what), ['mud']); });
test('a little one shivers first, then he is out for a moment; he grabs a coat and sleeps for good; bare it is a bump; over his head is over him', () => {
  const w = run(ONE); w.go(0, 0.1); w.go(500, 0.5); assert.equal(w.r.hunters[0].phase, 'shivers'); w.go(500, 5); assert.deepEqual(w.log.map((e) => e.what), ['mud', 'shivers', 'pops', 'takes', 'sleeps']); w.go(500, 20); assert.equal(w.r.hunters[0].phase, 'sleeps'); assert.equal(w.log.length, 5);
  const bare = run(ONE); assert.deepEqual(bare.go(500, 1), ['shivers', 'pops', 'bump']);
  const over = run(ONE); assert.deepEqual(over.go(500, 2, -HUNTER.small.tall - 5), ['shivers', 'pops']);
});
test('a big one never takes and never hurts: he has it when Pokey stays beside him: standing, pushing on there, or with a hop as he lands; never in passing, never from too far', () => {
  const q = run(BIG); q.go(500, 20); assert.equal(q.log.length, 0); assert.ok(q.r.hunters[0].sad > 1, 'no mud: he is sad'); q.go(0, 0.1); assert.equal(q.r.hunters[0].sad, 0);
  q.go(500 - COAT.give.big - 5, 5, 0, true); assert.equal(q.r.hold, 0, 'too far'); for (let x = 200; x < 800; x += 285 * DT) q.go(x, DT); assert.ok(q.r.on, 'going by gives nothing'); assert.deepEqual(q.log.map((e) => e.what), ['mud']);
  q.go(560, COAT.give.wait - 0.1, 0, true); assert.ok(q.r.on && q.r.hold > COAT.give.shows); q.go(560, 0.15, 0, true); assert.equal(q.r.hunters[0].phase, 'puts'); assert.ok(!q.r.on && q.r.bare); q.go(560, 2); assert.equal(q.r.hunters[0].phase, 'sleeps');
  const p = run(BIG); p.go(0, 0.1); p.go(560, COAT.give.busy - 0.1); assert.ok(p.r.on); p.go(560, 0.2); assert.ok(!p.r.on, 'pushing at the wall beside him');
  const h = run(BIG); h.go(0, 0.1); h.go(560, 0.1); for (let k = 0; k < 15; k++) stepCoat(BIG, h.r, DT, { x: 560, y: -150, grounded: false }, false, h.log); assert.ok(h.r.on, 'not in the air'); h.go(560, DT); assert.ok(!h.r.on, 'the hop beside him: as he lands');
  const over = run(BIG); over.go(0, 0.1); for (let k = 0; k < 20; k++) stepCoat(BIG, over.r, DT, { x: 440 + k * 9, y: -100, grounded: false }, false, over.log); over.go(620, DT); assert.ok(over.r.on, 'a leap that only comes down beside him gives nothing');
});
const FOL: CoatRow = { puddles: [{ x: 0, w: 120, y: 0 }], hunters: [{ x: 600, y: 0, who: 'big', follows: [400, 1200] }] };
test('one who follows: after the coat at some distance, near once Pokey has stood; he lies where he gets it; by the end of his way he shuffles up to the wall; in the wrong place fresh mud wakes him, in the right one never', () => {
  const q = run(FOL), h = q.r.hunters[0]; q.go(300, 3); assert.equal(h.x, 600, 'no coat, no following'); q.go(0, 0.1); q.go(300, 0.2); assert.equal(h.phase, 'follows');
  for (let x = 300; x <= 1000; x += 130 * DT) q.go(x, DT); assert.ok(h.x > 780 && h.x < 1000 - COAT.give.big, `${h.x}: a short stop gives nothing`); assert.ok(q.r.on);
  q.go(1000, COAT.stood + 0.4 + COAT.give.wait, 0, true); assert.equal(h.phase, 'puts'); const lies = h.x; q.go(1100, 3); assert.equal(h.phase, 'sleeps'); assert.equal(h.x, lies);
  q.go(h.x, 5); assert.equal(h.phase, 'sleeps', 'bare, he sleeps on'); q.go(0, 0.1); q.go(h.x - 80, 0.1); assert.equal(h.phase, 'follows'); for (let x = h.x; x <= 1210; x += 130 * DT) q.go(x, DT); q.go(1210, 4, 0, true); q.go(1210, 2); assert.equal(h.phase, 'sleeps'); assert.equal(h.x, 1200);
  q.go(0, 0.1); q.go(1150, 5); assert.equal(h.phase, 'sleeps', 'he is a step now'); q.go(1200, 3, -HUNTER.big.h); assert.equal(h.phase, 'sleeps');
  const on = run(FOL), b = on.r.hunters[0]; b.phase = 'sleeps'; b.x = 700; b.t = 5; on.r.on = true; on.go(700, 0.1, -HUNTER.big.h); assert.equal(b.phase, 'follows', 'mud on his back wakes him too');
});
test('Easy: who reaches out and gets nothing waits, up, till Pokey has gone; Normal: he goes down again', () => {
  for (const easy of [true, false]) { const q = run(ONE, easy); q.go(0, 0.1); q.go(500 + HUNTER.small.reach + 30, 8); assert.equal(q.r.hunters[0].phase === 'up', easy || q.r.hunters[0].phase === 'up'); if (easy) { q.go(500, DT * 2); assert.ok(q.log.some((e) => e.what === 'takes')); } }
  const gone = run(ONE, true); gone.go(560, 3); assert.equal(gone.r.hunters[0].phase, 'up'); gone.go(500 + COAT.waits + 10, 0.2); assert.equal(gone.r.hunters[0].phase, 'sinks');
});
test('bumped by the same one three times, he shivers longer', () => {
  const q = run(ONE); let t = 0; while (q.r.hunters[0].bumps < COAT.kind && t++ < 3000) q.go(500, DT);
  q.log.length = 0; let at = 0, from = -1, to = -1; while (to < 0 && at < 20) { q.go(500, DT); at += DT; if (from < 0 && q.log.some((e) => e.what === 'shivers')) from = at; if (q.log.some((e) => e.what === 'pops')) to = at; }
  assert.ok(Math.abs(to - from - COAT.shiver * COAT.longer) < 3 * DT, `${to - from}`);
});
const TWO: CoatRow = { puddles: [{ x: 0, w: 120, y: 0 }], hunters: [{ x: 700, y: 0, who: 'big', gives: 510 }] };
test('handed on: the small one gets the first, the big one comes home and asks for the next', () => {
  const q = run(TWO), h = q.r.hunters[0]; q.go(0, 0.1); q.go(740, 1, 0, true); assert.equal(h.phase, 'puts'); q.go(1000, 8); assert.ok(h.given); assert.equal(h.phase, 'shy'); assert.equal(h.x, 700);
  q.go(0, 0.1); q.go(740, 3, 0, true); assert.equal(h.phase, 'sleeps');
});
test('or Pokey gives it to the tired one himself: the big one looks on, and is next', () => {
  const q = run(TWO), h = q.r.hunters[0]; q.go(0, 0.1); q.go(480, 1, 0, true); assert.deepEqual(q.log.map((e) => e.what), ['mud', 'given']); assert.ok(h.given && h.phase === 'shy' && !q.r.on); q.go(0, 0.1); q.go(740, 3, 0, true); assert.equal(h.phase, 'sleeps');
});
test('Pokey was kind to the small one: the big one smiles, and is not sad though Pokey stands there with nothing; he walks off and comes again without mud: then he is', () => {
  const q = run(TWO), h = q.r.hunters[0]; q.go(0, 0.1); q.go(480, 1, 0, true); assert.ok(h.given && h.glad >= 0); q.go(600, 6); assert.ok(h.glad > COAT.over && h.sad === 0);
  q.go(700 - COAT.walked - 10, 0.2); assert.equal(h.glad, -1); q.go(640, 1); assert.ok(h.sad > 0.5);
  // (and when he has handed it on himself, he comes home and is not sad at once)
  const p = run(TWO), b = p.r.hunters[0]; p.go(0, 0.1); p.go(740, 8, 0, true); assert.ok(b.given && b.phase === 'shy' && b.sad === 0 && b.glad === -1);
});
test('a level is told in words what is wrong with it', () => {
  assert.deepEqual(coatFaults(ONE, FL), []); assert.deepEqual(coatFaults(TWO, FL), []);
  const said = (l: Partial<CoatRow>, f = FL) => coatFaults({ ...ONE, ...l }, f).join('; ');
  assert.match(said({}, [{ x0: -500, x1: 600, y: 0 }, { x0: 600, x1: 900, y: -250 }]), /a pocket/);
  assert.match(said({ puddles: [] }), /never be given any/); assert.deepEqual(coatFaults(FOL, FL), []); assert.match(said({ hunters: [{ x: 600, y: 0, who: 'big', follows: [400, 3000] }] }), /his way/); assert.match(said({ hunters: [{ x: 500, y: 0, who: 'small', follows: [400, 700] }] }), /his way/);
  assert.deepEqual(coatFaults({ puddles: [{ x: 0, w: 120, y: 0 }], hunters: [{ x: 900, y: -218, who: 'big' }] }, [{ x0: -500, x1: 600, y: 0 }, { x0: 600, x1: 1600, y: -218 }]), [], 'mud at the foot of his floor'); assert.match(said({ puddles: [{ x: 300, w: 120, y: 0 }] }), /pops out over the puddle/); assert.match(said({ hunters: [{ x: 500, y: 0, who: 'small' }, { x: 640, y: 0, who: 'big' }] }), /too near/);
  assert.match(said({ hunters: [{ x: 1990, y: 0, who: 'big' }] }), /no floor under all of him/); assert.match(said({ puddles: [{ x: 0, w: 60, y: 0 }] }), /runs over it/); assert.match(said({ hunters: [{ x: 500, y: 0, who: 'big', gives: 3000 }] }), /does not lie on his floor/); assert.match(said({ hunters: [{ x: 500, y: 0, who: 'small', gives: 700 }] }), /hands nothing on/);
});

/** hops to the right as high as he can, again and again, from x: how high did his feet get him to stand */
const tries = (sim: RealPlay, from: number, y: number, ledge: number, past = -1e9): boolean => {
  for (const back of [30, 60, 100, 150, 200]) for (const second of [6, 9, 12, 15]) {
    sim.stand(from - back, y); sim.frame({});
    for (let k = 0; k < 120; k++) { sim.frame({ right: true, jump: true, press: k === 0 || k === second }); if (sim.p.grounded && sim.p.y <= ledge + 1 && sim.p.x > past) return true; if (k > 4 && sim.p.grounded) break; }
  }
  return false;
};
/** who is the step at each ledge: the last big one of each place */
const WALLS = T.floors.slice(0, -1).map((f) => [H.findLastIndex((h) => h.y === f.y && h.who === 'big'), f.x1] as const), LAST = H.findIndex((h) => h.gives !== undefined && !h.follows), SMALL = 1;
const asleep = (q: ReturnType<typeof toy>) => { q.coat.run.safe = 1e9; q.coat.run.hunters.forEach((z, i) => { z.phase = 'sleeps'; z.x = H[i].follows?.[1] ?? H[i].x; }); q.sim.frame({}); q.sim.frame({}); };
for (const s of S) test(`${s}: no jump gets him up a ledge, the lip and the leaf too; from the back of who sleeps there it does, an early second hop or a late one`, () => {
  for (const [i, x] of WALLS) {
    const h = { ...H[i], x: H[i].follows?.[1] ?? H[i].x }, top = h.y - UP, g = toy(s); g.coat.run.safe = 1e9; assert.equal(tries(g.sim, x, h.y, top), false, `bare to the ledge at ${x}`);
    // (the ledge forgives: from the middle of his back, right held, whenever the second hop comes)
    for (const second of [3, 6, 9, 12, 15, 18]) { const q = toy(s); asleep(q); q.sim.stand(h.x, h.y - HUNTER.big.h); q.sim.frame({}); let up = false; for (let k = 0; k < 90 && !up; k++) { q.sim.frame({ right: true, jump: k < 12 || (k >= second && k < second + 12), press: k === 0 || k === second }); up = q.sim.p.grounded && q.sim.p.y <= top + 1; } assert.ok(up, `ledge at ${x}, second hop after ${(second * DT).toFixed(2)} s`); }
  }
});
for (const s of S) test(`${s}: one hop is enough to get on to who sleeps, big or little, from the side or from before him`, () => {
  for (const i of [0, 1, 3]) for (const dx of [-60, -30, 0, 30]) { const q = toy(s), h = H[i], K = HUNTER[h.who]; asleep(q); if (Math.abs(dx) > K.w / 2 - 20) continue; q.sim.stand(h.x + dx, h.y); q.sim.frame({}); let up = false; for (let k = 0; k < 40 && !up; k++) { q.sim.frame({ jump: k < 8, press: k === 0 }); up = q.sim.p.grounded && Math.abs(q.sim.p.y - (h.y - K.h)) < 2; } assert.ok(up, `${h.who}, from ${dx}`); }
});
for (const s of S) test(`${s}: the choice: the shelf only from the back of the big one under it, and from the shelf over the gap; the ledge from the other's`, () => {
  const h = H[3], up = (from: number, at: number) => { for (const second of [6, 9, 12, 15]) for (const dx of [-40, 0, 40]) { const q = toy(s); asleep(q); q.sim.stand(at + dx, from); q.sim.frame({}); for (let k = 0; k < 60; k++) { q.sim.frame({ jump: true, press: k === 0 || k === second }); if (q.sim.p.grounded && q.sim.p.y <= SHELF.y + 1) return true; if (k > 4 && q.sim.p.grounded) break; } } return false; };
  assert.equal(up(h.y, h.x + 200), false); assert.equal(up(h.y - HUNTER.big.h, h.x), true);
  assert.equal(tries(toy(s).sim, SHELF.x1 + 10, SHELF.y, T.floors[3].y, T.floors[2].x1 - 20), true);
});
test('in a coat nothing warms him; beside who sleeps, and on him, it is cool', () => {
  const { sim, coat, heat } = toy('normal'), hot = T.hot[1]; sim.stand(P[1].x, P[1].y); sim.frame({}); sim.frame({}); assert.ok(coat.run.on);
  sim.stand(hot.x0 + 30, hot.y); sim.wait(2); assert.equal(heat.run.heat, 0); coat.run.on = false; sim.wait(2); assert.ok(heat.run.heat > 0.2);
  coat.run.hunters[1].phase = 'sleeps'; sim.stand(H[1].x + 70, H[1].y); sim.frame({}); sim.frame({}); assert.equal(heat.run.heat, 0); assert.ok(!heat.isHot(H[1].x + 70, H[1].y));
});
test('a lost life takes his coat; who sleeps sleeps on, who asks asks on, and nobody is left on his way', () => {
  for (const at of ['puts', 'looks', 'brings', 'comes'] as HunterPhase[]) { const { sim, coat } = toy('normal'); sim.frame({}); const h = coat.run.hunters[LAST]; h.phase = at; h.x = H[LAST].x - 170; coat.run.hunters[1].phase = 'sleeps'; coat.run.on = true; coat.respawn(); assert.equal(coat.run.on, false); assert.equal(coat.run.hunters[1].phase, 'sleeps'); assert.equal(coat.run.hunters[0].phase, 'shy'); assert.ok(h.given && h.phase === 'shy' && h.x === H[LAST].x); }
});
for (const s of S) test(`${s}: bare, a little one's bump is ${s === 'easy' ? 'no heart, he is thrown back' : 'a heart, and one only'}; a big one's never; in a coat it is none`, () => {
  const { sim, coat } = toy(s), hp = sim.p.hp; sim.stand(H[1].x, H[1].y); sim.wait(1.3); assert.equal(sim.p.hp, s === 'easy' ? hp : hp - 1); if (s === 'easy') assert.ok(Math.abs(sim.p.x - H[1].x) > 20); assert.equal(coat.log.filter((e) => e.what === 'bump').length, 1);
  const b = toy(s); b.sim.stand(H[0].x, H[0].y); b.sim.wait(10); assert.equal(b.sim.p.hp, hp); assert.equal(b.coat.log.length, 0);
  const w = toy(s); w.coat.run.on = true; w.sim.stand(H[1].x, H[1].y); w.sim.wait(3); assert.equal(w.sim.p.hp, hp); assert.equal(w.coat.run.hunters[1].phase, 'sleeps');
});
for (const s of S) test(`${s}: a thumb that only holds right: the greedy one has his coat; at the first ledge he pushes, or hops, beside the big one, and has given`, () => {
  const { sim, coat } = toy(s); coat.run.on = true; sim.stand(P[1].x + 90, P[1].y); sim.wait(0); for (let k = 0; k < 4 / DT; k++) sim.frame({ right: true }); assert.equal(coat.run.hunters[1].phase, 'sleeps', 'the game happens');
  // (and at the first ledge: he runs on to the wall, pushes, and has given)
  const q = toy(s); q.coat.run.on = true; q.sim.stand(H[0].x - 300, H[0].y); for (let k = 0; k < 1.2 / DT; k++) q.sim.frame({ right: true }); assert.equal(q.coat.run.hunters[0].phase, 'shy', 'going by gives nothing');
  for (let k = 0; k < 2.5 / DT; k++) q.sim.frame({ right: true }); assert.ok(['puts', 'sleeps'].includes(q.coat.run.hunters[0].phase));
  // (hopping at the ledge gives as well)
  const j = toy(s); j.coat.run.on = true; j.sim.stand(T.floors[0].x1 - 20, H[0].y); for (let k = 0; k < 5 / DT; k++) j.sim.frame({ right: true, jump: k % 24 < 12, press: k % 24 === 0 }); assert.ok(['puts', 'sleeps'].includes(j.coat.run.hunters[0].phase));
});
test('after a coat is taken he steps aside, so the face stays free; the first time he is held till he has looked at his shorts and at us, after that only while he stands; nothing warms him meanwhile', () => {
  const { sim, coat, heat } = toy('normal'), give = (i: number) => { const h = H[i]; coat.run.on = true; sim.stand(h.x - 20, h.y); let n = 0; while (coat.log.filter((e) => e.what === 'takes' && e.who === i).length === 0 && n++ < 90) sim.frame({}); assert.ok(n < 90); };
  const looks = () => (coat as unknown as { looks: string | null }).looks;
  give(1); const saw: string[] = []; let held = 0;
  for (let t = 0; t < COAT.us + 0.3; t += DT) { const x = sim.p.x; sim.frame({ right: true }); const l = looks(); if (l && saw.at(-1) !== l) saw.push(l); if (l && Math.abs(sim.p.x - x) < 0.5) held += DT; if (l) { assert.ok(Math.abs(sim.p.x - H[1].x - COAT.aside.small) < 2, 'beside him'); assert.equal(heat.run.heat, 0); } }
  assert.deepEqual(saw, ['look_down', 'shock']); assert.ok(held > COAT.us - COAT.steps - 0.15, `${held}`); assert.ok(sim.p.x > H[1].x + COAT.aside.small + 10, 'and on he goes');
  give(2); for (let t = 0; t < COAT.steps + 0.1; t += DT) sim.frame({}); assert.equal(looks(), 'look_down'); assert.ok(Math.abs(sim.p.x - H[2].x - COAT.aside.big) < 2);
  sim.frame({ left: true }); sim.frame({ left: true }); sim.frame({ left: true }); assert.equal(looks(), null, 'the second time he goes when he likes');
});
test('while a coat is handed on the picture holds all three of them, upright too, and lets go when he is home', () => {
  const { sim, coat } = toy('normal'), h = H[LAST]; let asked = 0, wide = 0; const host = (sim.e as unknown as { pieceHost: { frame(b: { x0: number; x1: number }): void } }).pieceHost, was = host.frame.bind(host);
  host.frame = (b) => { if (b.x0 <= h.gives! - 60 && b.x1 >= h.x) { asked++; wide = Math.max(wide, b.x1 - b.x0); } was(b); };
  coat.run.on = true; sim.stand(h.x - 20, h.y); sim.wait(2.2); assert.ok(asked > 10); assert.ok(wide <= 440, `${wide} px: an upright picture is 440`); let n = 0; while (coat.run.hunters[LAST].phase !== 'shy' && n++ < 300) sim.frame({}); asked = 0; sim.wait(0.5); assert.equal(asked, 0);
});
