/** THE COAT OF WET MUD (ENG-W9HEAT for 9-6; mudCoat.ts, pieces/coatPiece.ts): the rule, then the gray level in the real engine: what is too high, what is not, that nobody is stuck, and three thumbs */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { COAT_TOY, COAT_TOY_ROW as T, coatToyLayout } from './direct/coatHarness.ts';
import { PILED, SHELF as DECK, UP } from './direct/level96.ts';
import type { Setting } from './direct/lay.ts';
import { WAYSIDE } from './wayside.ts';
import { hotCut } from './w9Paint.ts';
import { mudFrom, COAT, COAT_MOMENTS, HELP, HUNTER, PILE, coatFaults, newCoatRun, stepCoat, type CoatEvent, type CoatRow, type HunterPhase } from './mudCoat.ts';
import { coatView } from './coatView.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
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
  for (let x = 300; x <= 1000; x += 130 * DT) q.go(x, DT); assert.ok(h.x > 780 && h.x < 1000 - COAT.give.follows, `${h.x}: a short stop gives nothing`); assert.ok(q.r.on);
  q.go(1000, COAT.stood + 0.4 + COAT.give.wait, 0, true); assert.equal(h.phase, 'puts'); const lies = h.x; q.go(1100, 3); assert.equal(h.phase, 'sleeps'); assert.equal(h.x, lies);
  q.go(h.x, 5); assert.equal(h.phase, 'sleeps', 'bare, he sleeps on'); q.go(0, 0.1); q.go(h.x - 80, 0.1); assert.equal(h.phase, 'follows'); for (let x = h.x; x <= 1210; x += 130 * DT) q.go(x, DT); q.go(1210, 4, 0, true); q.go(1210, 2); assert.equal(h.phase, 'sleeps'); assert.equal(h.x, 1200);
  q.go(0, 0.1); q.go(1150, 5); assert.equal(h.phase, 'sleeps', 'he is a step now'); q.go(1200, 3, -HUNTER.big.h); assert.equal(h.phase, 'sleeps');
  // (a stop of a second laid him down in the wrong place; woken, the same stop does not; standing on does, and at the wall it takes no longer than ever)
  const w = run(FOL), z = w.r.hunters[0]; w.go(0, 0.1); w.go(640, 1.1, 0, true); assert.equal(z.phase, 'puts'); w.go(300, 3); w.go(0, 0.1); w.go(z.x - 60, 0.1); assert.equal(z.woken, 1); w.go(300, 0.3); w.go(z.x + 40, 1.1, 0, true); assert.ok(w.r.on, 'not again'); w.go(z.x + 40, 1.1, 0, true); assert.ok(!w.r.on, 'but if he means it');
  const e = run(FOL), y = e.r.hunters[0]; y.woken = 2; y.x = 1190; e.go(0, 0.1); e.go(1190, 1.1, 0, true); assert.equal(y.phase, 'puts', 'at the wall as ever');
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
const PIL: CoatRow = { puddles: [{ x: 0, w: 120, y: 0 }], hunters: [{ x: 500, y: 0, who: 'small', pile: 1200 }, { x: 850, y: 0, who: 'small', pile: 1200 }] }, FLP = [{ x0: -500, x1: 1200, y: 0 }, { x0: 1200, x1: 2000, y: -PILED }];
test('a pile: whoever has a coat trots to the wall and lies down; the second on top of the first, whichever of them it is', () => {
  for (const [a, b] of [[0, 1], [1, 0]]) {
    const q = run(PIL), one = q.r.hunters[a], two = q.r.hunters[b], has = (i: number) => { q.go(0, 0.1); q.go(PIL.hunters[i].x, 1.2); assert.ok(!q.r.on && q.r.hunters[i].phase === 'puts'); };
    has(a); q.go(0, COAT.puts + 0.1); assert.equal(one.phase, 'trots'); q.go(0, 5); assert.equal(one.phase, 'sleeps'); assert.equal(one.nth, 0); assert.equal(one.x, 1200 - PILE[0].off); assert.equal(two.nth, -1);
    has(b); q.go(0, 6); assert.equal(two.phase, 'sleeps'); assert.equal(two.nth, 1); assert.equal(two.x, 1200 - PILE[1].off);
  }
});
test('he hopped over both and stands at the bare wall in his coat: they come up and beg, the nearer one stretches a paw; nobody bumps him, they never take it from afar; he goes back: the nearer one has it; without a coat nobody begs', () => {
  const q = run(PIL), [far, near] = q.r.hunters; q.go(0, 0.1); q.go(1000, 3); assert.equal(near.phase, 'ash', 'not on his way'); q.go(1180, 0.4); assert.deepEqual([far.phase, near.phase] as HunterPhase[], ['begs', 'begs']); assert.deepEqual([far.first, near.first], [false, true]); q.go(1180, 20); assert.equal(near.phase as HunterPhase, 'begs'); assert.ok(q.r.on);
  for (let x = 1180; x > 850 && q.r.on; x -= 285 * DT) q.go(x, DT); assert.equal(near.phase as HunterPhase, 'puts'); assert.ok(!q.log.some((e) => e.what === 'bump')); q.go(1100, 1); assert.ok(['sinks', 'ash'].includes(far.phase), 'no coat any more: he sinks back');
  const b = run(PIL); b.go(1180, 3); assert.ok(b.r.hunters.every((h) => h.phase === 'ash')); const w = run(PIL); w.go(0, 0.1); w.go(1180, 0.5); w.go(300, 0.5); assert.ok(w.r.hunters.every((h) => h.phase !== 'begs'), 'he has gone off');
});
const TAI: CoatRow = { puddles: [{ x: 0, w: 120, y: 0 }], hunters: [{ x: 690, y: -UP, who: 'big', tail: { x: 574, bottom: -18 } }] }, FLT = [{ x0: -500, x1: 600, y: 0 }, { x0: 600, x1: 2000, y: -UP }];
test('who sits up on the ledge asks down here: he has it from under his edge, never from beside him up there; without mud he is sad', () => {
  const q = run(TAI), h = q.r.hunters[0]; q.go(560, 2, 0, true); assert.ok(h.sad > 1); q.go(0, 0.1); q.go(690, 3, -UP, true); assert.ok(q.r.on, 'not from up there'); q.go(574 - COAT.give.big - 5, 3, 0, true); assert.ok(q.r.on, 'too far');
  q.go(560, 0.5, 0, true); assert.ok(q.r.high && q.r.hold > 0); q.go(560, 0.5, 0, true); assert.equal(h.phase, 'puts'); q.go(560, 2); assert.equal(h.phase, 'sleeps');
});
const LIF: CoatRow = { puddles: [{ x: 0, w: 120, y: 0 }], hunters: [{ x: 1112, y: 0, who: 'big', gives: 830, lifts: { x: 1240, y: -UP } }] }, FLL = [{ x0: -500, x1: 1200, y: 0 }, { x0: 1200, x1: 2000, y: -UP }];
test('who lifts: only once his small one has a coat, from Pokey or from himself; Pokey stays by him with nothing; going by, never; with a coat he has it, and sleeps', () => {
  const q = run(LIF), h = q.r.hunters[0]; q.go(1080, 5, 0, true); assert.equal(h.phase, 'shy', 'not before'); q.go(0, 0.1); q.go(800, 1, 0, true); assert.ok(h.given); assert.equal(h.phase as HunterPhase, 'offers'); q.go(800, 2, 0, true); assert.equal(h.phase, 'offers', 'from afar he does not');
  for (let x = 900; x < 1190; x += 285 * DT) q.go(x, DT); assert.equal(h.phase, 'offers'); q.go(900, 0.1); q.go(1080, COAT.give.wait - 0.1, 0, true); assert.equal(h.phase, 'offers'); q.go(1080, 0.2, 0, true); assert.equal(h.phase, 'lifts'); q.go(1240, HELP.down, -UP); assert.equal(h.phase, 'offers', 'and he would again');
  const p = run(LIF), b = p.r.hunters[0]; p.go(0, 0.1); p.go(1080, 1, 0, true); assert.equal(b.phase, 'puts'); p.go(600, 8); assert.ok(b.given); assert.equal(b.phase as HunterPhase, 'offers'); p.go(0, 0.1); p.go(1080, 3, 0, true); assert.equal(b.phase, 'sleeps', 'a coat of his own');
});
test('a sad one points to the nearest mud: here, or else on the floor below', () => {
  H.forEach((h, i) => { const m = mudFrom(T.coat, i)!; assert.ok(m, `the one at ${h.x}`); const at = h.tail?.x ?? h.x, here = P.filter((q) => q.y === (h.tail ? h.tail.bottom + 18 : h.y)); assert.equal(m.below, here.length === 0); assert.equal(m.way, m.x > at ? 1 : -1); for (const q of here) assert.ok(Math.abs(q.x - at) >= Math.abs(m.x - at)); });
  const up = H.findIndex((h, i) => i > TAILED && h.y === H[TAILED].y && h.who === 'big'), m = mudFrom(T.coat, up)!; assert.ok(m.below && m.way === -1); assert.equal(mudFrom({ puddles: [], hunters: ONE.hunters }, 0), null);
  // (hopping there is being there: a child does nothing else)
  const q = run(BIG), h = q.r.hunters[0]; for (let t = 0; t < COAT.points + 1; t += DT) { const air = t % 0.7 > 0.1; stepCoat(BIG, q.r, DT, { x: 520, y: air ? -100 : 0, grounded: !air }, false, q.log); } assert.ok(h.sad > COAT.points);
});
test('a level is told in words what is wrong with it', () => {
  assert.deepEqual(coatFaults(ONE, FL), []); assert.deepEqual(coatFaults(TWO, FL), []);
  const said = (l: Partial<CoatRow>, f = FL) => coatFaults({ ...ONE, ...l }, f).join('; ');
  assert.match(said({}, [{ x0: -500, x1: 600, y: 0 }, { x0: 600, x1: 900, y: -250 }]), /a pocket/);
  assert.match(said({ puddles: [] }), /never be given any/); assert.deepEqual(coatFaults(FOL, FL), []); assert.match(said({ hunters: [{ x: 600, y: 0, who: 'big', follows: [400, 3000] }] }), /his way/); assert.match(said({ hunters: [{ x: 500, y: 0, who: 'small', follows: [400, 700] }] }), /his way/);
  assert.deepEqual(coatFaults({ puddles: [{ x: 0, w: 120, y: 0 }], hunters: [{ x: 900, y: -218, who: 'big' }] }, [{ x0: -500, x1: 600, y: 0 }, { x0: 600, x1: 1600, y: -218 }]), [], 'mud at the foot of his floor'); assert.match(said({ puddles: [{ x: 300, w: 120, y: 0 }] }), /pops out over the puddle/); assert.match(said({ hunters: [{ x: 500, y: 0, who: 'small' }, { x: 640, y: 0, who: 'big' }] }), /too near/);
  assert.match(said({ hunters: [{ x: 1990, y: 0, who: 'big' }] }), /no floor under all of him/); assert.match(said({ puddles: [{ x: 0, w: 60, y: 0 }] }), /runs over it/); assert.match(said({ hunters: [{ x: 500, y: 0, who: 'big', gives: 3000 }] }), /does not lie on his floor/); assert.match(said({ hunters: [{ x: 500, y: 0, who: 'small', gives: 700 }] }), /hands nothing on/);
  assert.deepEqual(coatFaults(PIL, FLP), []); assert.deepEqual(coatFaults(TAI, FLT), []); assert.deepEqual(coatFaults(LIF, FLL), []);
  assert.match(coatFaults({ ...PIL, hunters: [PIL.hunters[0], { ...PIL.hunters[1], x: 760 }] }, FLP).join(), /whom to go back for/);
  const alone = coatFaults({ ...PIL, hunters: PIL.hunters.slice(1) }, FLP).join(); assert.match(alone, /two little ones/); assert.match(coatFaults({ ...PIL, hunters: PIL.hunters.map((h) => ({ ...h, pile: 1000 })) }, FLP).join(), /two little ones/);
  assert.match(coatFaults({ ...TAI, hunters: [{ ...TAI.hunters[0], tail: { x: 574, bottom: -90 } }] }, FLT).join(), /his tail/); assert.match(coatFaults({ ...TAI, hunters: [{ ...TAI.hunters[0], x: 900 }] }, FLT).join(), /his tail/);
  assert.match(coatFaults({ ...LIF, hunters: [{ ...LIF.hunters[0], lifts: { x: 1150, y: -UP } }] }, FLL).join(), /he lifts/); assert.match(coatFaults({ ...LIF, hunters: [{ x: 1112, y: 0, who: 'big', lifts: { x: 1240, y: -UP } }] }, FLL).join(), /he lifts/);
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
const WALLS = T.floors.slice(0, -1).map((f) => [H.findLastIndex((h) => h.y === f.y && h.who === 'big' && !h.tail), f.x1] as const).filter(([i]) => i >= 0), LAST = H.findIndex((h) => h.gives !== undefined && !h.follows), SMALL = 1;
/** the other three ways: two little ones on each other, a tail, a lift */
const PILES = H.flatMap((h, i) => (h.pile === undefined ? [] : [i])), TAILED = H.findIndex((h) => h.tail), LIFTS = H.findIndex((h) => h.lifts);
const asleep = (q: ReturnType<typeof toy>) => { q.coat.run.safe = 1e9; q.coat.run.hunters.forEach((z, i) => { z.phase = 'sleeps'; z.x = H[i].follows?.[1] ?? H[i].x; if (H[i].pile !== undefined) { z.nth = PILES.filter((k) => k < i && H[k].pile === H[i].pile).length; z.x = H[i].pile! - PILE[z.nth].off; } }); q.sim.frame({}); q.sim.frame({}); };
for (const s of S) test(`${s}: no jump gets him up a ledge, the lip and the leaf too; from the back of who sleeps there it does, an early second hop or a late one`, () => {
  for (const [i, x] of WALLS) {
    const h = { ...H[i], x: H[i].follows?.[1] ?? H[i].x }, top = h.y - (T.floors.some((f) => f.deck && f.y === h.y - DECK) ? DECK : UP), g = toy(s); g.coat.run.safe = 1e9; assert.equal(tries(g.sim, x, h.y, top), false, `bare to the ledge at ${x}`);
    // (the ledge forgives: from the middle of his back, right held, whenever the second hop comes)
    for (const second of top === h.y - DECK ? [3, 6, 9, 12, 15] /* (a thin shelf has no lip: 0.6 s is too late there) */ : [3, 6, 9, 12, 15, 18]) { const q = toy(s); asleep(q); q.sim.stand(h.x, h.y - HUNTER.big.h); q.sim.frame({}); let up = false; for (let k = 0; k < 90 && !up; k++) { q.sim.frame({ right: true, jump: k < 12 || (k >= second && k < second + 12), press: k === 0 || k === second }); up = q.sim.p.grounded && q.sim.p.y <= top + 1; } assert.ok(up, `ledge at ${x}, second hop after ${(second * DT).toFixed(2)} s`); }
  }
});
for (const s of S) test(`${s}: one hop is enough to get on to who sleeps, big or little, from the side or from before him`, () => {
  for (const i of [0, 1, 3, H.findIndex((q) => q.goes)]) for (const dx of [-60, -30, 0, 30]) { const q = toy(s), h = H[i], K = HUNTER[h.who]; asleep(q); if (Math.abs(dx) > K.w / 2 - 20) continue; q.sim.stand((h.follows?.[1] ?? h.x) + dx, h.y); q.sim.frame({}); let up = false; for (let k = 0; k < 40 && !up; k++) { q.sim.frame({ jump: k < 8, press: k === 0 }); up = q.sim.p.grounded && Math.abs(q.sim.p.y - (h.y - K.h)) < 2; } assert.ok(up, `${h.who}, from ${dx}`); }
});
for (const s of S) test(`${s}: a big sleeper's back is soft: the same slow hop goes higher from it than from the ground, a tapped one too; the small one's is not; and a slow swipe, tap and tap again, is up on the shelf`, () => {
  const high = (i: number | null, tap: number) => { const q = toy(s), h = H[i ?? 3]; if (i !== null) asleep(q); const y0 = i === null ? h.y : h.y - HUNTER[h.who].h; q.sim.stand(i === null ? P[0].x : h.x, i === null ? P[0].y : y0); q.sim.frame({}); q.sim.frame({}); const from = q.sim.p.y; let top = 0; for (let k = 0; k < 30; k++) { q.sim.frame({ jump: k < tap, press: k === 0 }); top = Math.max(top, from - q.sim.p.y); } return top; };
  const small = H.findIndex((h) => h.who === 'small' && h.pile === undefined);
  for (const tap of [3, 5, 8]) { assert.ok(high(0, tap) > high(null, tap) + 5, `${tap}: ${high(0, tap)} from him, ${high(null, tap)} from the ground`); assert.ok(Math.abs(high(small, tap) - high(null, tap)) < 3); }
  const h = H[3], q = toy(s); asleep(q); q.sim.stand(h.x, h.y - HUNTER.big.h); q.sim.frame({}); q.sim.frame({}); for (let k = 0; k < 40 && !(k > 4 && q.sim.p.grounded); k++) q.sim.frame({ right: true, jump: k < 4 || (k >= 9 && k < 12), press: k === 0 || k === 9 }); assert.equal(q.sim.p.y, SHELF.y);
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
  for (const at of ['puts', 'looks', 'brings', 'comes'] as HunterPhase[]) { const { sim, coat } = toy('normal'); sim.frame({}); const h = coat.run.hunters[LAST]; h.phase = at; h.x = H[LAST].x - 170; coat.run.hunters[1].phase = 'sleeps'; coat.run.on = true; coat.respawn(); assert.equal(coat.run.on, false); assert.equal(coat.run.hunters[1].phase, 'sleeps'); assert.equal(coat.run.hunters[0].phase, 'shy'); assert.ok(h.given && h.phase === 'offers' && h.x === H[LAST].x); }
});
for (const s of S) test(`${s}: bare, a little one's bump is a hop back to where he came from, and ${s === 'easy' ? 'no heart' : 'a heart, one'}; not again at once; a big one never bumps; in a coat it is none`, () => {
  const price = s === 'easy' ? 0 : 1, { sim, coat } = toy(s), hp = sim.p.hp, bumps = () => coat.log.filter((e) => e.what === 'bump').length; sim.stand(H[1].x, H[1].y); sim.wait(1.3); assert.equal(sim.p.hp, hp - price); assert.ok(Math.abs(sim.p.x - H[1].x) > 20); assert.equal(bumps(), 1);
  // (at a run, right held: back it throws him, never on past the little one; and the next time he gets by)
  for (const from of [260, 200, 170]) { const r = toy(s); r.sim.stand(H[1].x - from, H[1].y); let at = NaN, least = Infinity; for (let k = 0, since = 0; k < 3 / DT && since < 0.8; k++) { if (at === at) since += DT; r.sim.frame(at === at ? {} : { right: true }); if (at !== at && r.coat.log.some((e) => e.what === 'bump')) at = r.sim.p.x; if (at === at) least = Math.min(least, r.sim.p.x); } if (at === at) assert.ok(at - least > 40, `from ${from}: ${at} to ${least}`); for (let k = 0; k < 4.5 / DT; k++) r.sim.frame({ right: true }); assert.equal(r.sim.p.hp, hp - (at === at ? price : 0), `from ${from}: one mistake, one price`); assert.ok(r.sim.p.x > H[1].x + 100 && r.coat.log.filter((e) => e.what === 'bump').length === (at === at ? 1 : 0), 'and on, and once only'); }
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
  coat.run.on = true; sim.stand(h.x - 20, h.y); sim.wait(2.2); assert.ok(asked > 10); assert.ok(wide <= 440, `${wide} px: an upright picture is 440`); let n = 0; while (coat.run.hunters[LAST].phase !== 'offers' && n++ < 300) sim.frame({}); asked = 0; sim.wait(0.5); assert.equal(asked, 0);
});
test('robbed, he has new mud and stands there again within 8 s (at a run, 285 px/s, a climb at 220)', () => {
  for (const h of H) { if (h.who !== 'small') continue; const n = T.floors.findIndex((f) => f.y === h.y), here = P.filter((q) => q.y === h.y && q.x < h.x).map((q) => h.x - q.x), foot = T.floors[n - 1], below = P.filter((q) => foot && q.y === foot.y).map((q) => h.x - q.x), s = here.length ? (2 * Math.min(...here)) / 285 : (2 * Math.min(...below)) / 285 + (foot.y - h.y) / 220 + 0.4; assert.ok(s < 8, `the one at ${h.x}: ${s.toFixed(1)} s`); }
});
for (const s of S) test(`${s}: the pile: neither from the ground nor from one of them does he get up that ledge; from the two of them he does, an early second hop or a late one, and one hop at a time gets him on to them`, () => {
  const f = T.floors.find((q) => q.x1 === H[PILES[0]].pile)!, top = f.y - PILED, one = () => { const q = toy(s); asleep(q); const z = q.coat.run.hunters[PILES[1]]; z.phase = 'ash'; z.nth = -1; q.coat.run.safe = 1e9; q.sim.frame({}); return q; };
  assert.equal(tries(toy(s).sim, f.x1, f.y, top), false); assert.equal(tries(one().sim, f.x1, f.y - PILE[0].h, top), false);
  for (const second of [3, 6, 9, 12, 15, 18]) { const q = toy(s); asleep(q); q.sim.stand(f.x1 - PILE[1].off, f.y - PILE[0].h - PILE[1].h); q.sim.frame({}); let up = false; for (let k = 0; k < 90 && !up; k++) { q.sim.frame({ right: true, jump: k < 12 || (k >= second && k < second + 12), press: k === 0 || k === second }); up = q.sim.p.grounded && q.sim.p.y <= top + 1; } assert.ok(up, `second hop after ${(second * DT).toFixed(2)} s`); }
  const q = toy(s); asleep(q); q.sim.stand(f.x1 - 60, f.y); const at = new Set<number>(); for (let k = 0; k < 90; k++) { q.sim.frame({ jump: k % 30 < 12, press: k % 30 === 0 }); if (q.sim.p.grounded) at.add(Math.round(f.y - q.sim.p.y)); } assert.ok(at.has(PILE[0].h + PILE[1].h), [...at].join());
});
for (const s of S) test(`${s}: the tail: there is none to climb till he sleeps; then up it, only up held, he stands on the ledge; and no jump gets him up there without it`, () => {
  const h = H[TAILED], foot = T.floors.find((q) => q.x1 === h.tail!.x + 26)!, climb = (q: ReturnType<typeof toy>) => { q.sim.stand(h.tail!.x, foot.y); let held = false; for (let k = 0; k < 75; k++) { q.sim.frame({ up: true, jump: k < 8, press: k === 0 }); held ||= !!q.sim.p.climbing; } return [held, q.sim.p.y <= h.y + 1 && q.sim.p.x > foot.x1 - 20] as const; };
  const g = toy(s); g.coat.run.safe = 1e9; assert.deepEqual(climb(g), [false, false]); assert.equal(tries(g.sim, foot.x1, foot.y, h.y), false);
  const q = toy(s); asleep(q); q.coat.run.hunters[TAILED].t = HELP.tail + 0.1; q.sim.frame({}); assert.deepEqual(climb(q), [true, true]);
  // (from the wall, holding right and hopping, as a child does: the hop takes hold of it)
  const c = toy(s); c.coat.run.on = true; c.sim.stand(foot.x1 - 200, foot.y); let held = false; for (let k = 0; k < 12 / DT && !held; k++) { c.sim.frame({ right: true, jump: k % 30 < 12, press: k % 30 === 0 }); held = !!c.sim.p.climbing; } assert.ok(held);
});
for (const s of S) test(`${s}: the lift: he stands by the big one whose small one he has helped, and is set down on the ledge, no heart lost, without a thumb; pushing at the wall does it too`, () => {
  const h = H[LIFTS], hp = toy(s).sim.p.hp;
  for (const right of [false, true]) { const q = toy(s); q.coat.run.on = true; q.sim.stand(h.gives! - 30, h.y); q.sim.wait(1.2); const z = q.coat.run.hunters[LIFTS]; assert.ok(z.given && z.phase === 'offers', z.phase); q.sim.stand(right ? h.x - 150 : h.x - 30, h.y); for (let k = 0; k < 4 / DT && !(q.sim.p.grounded && q.sim.p.y < h.y - 100); k++) q.sim.frame({ right }); q.sim.wait(0.5); assert.ok(q.sim.p.grounded && Math.abs(q.sim.p.y - h.lifts!.y) < 2 && q.sim.p.x > h.lifts!.x - 25, `${q.sim.p.x}, ${q.sim.p.y}`); assert.equal(q.sim.p.hp, hp); }
});
for (const s of S) test(`${s}: while he is lifted he is wholly the piece's: the engine is told so at every step (nothing takes a life from him), and no thumb gets him out of the paws`, () => {
  const h = H[LIFTS], q = toy(s), z = q.coat.run.hunters[LIFTS], e = q.sim.e as unknown as { heroCarried: boolean }; q.sim.stand(h.x - 30, h.y); q.sim.frame({}); z.given = true; z.phase = 'offers'; z.t = 1;
  let n = 0; for (let k = 0; k < 4 / DT && n < HELP.down / DT + 5; k++) { const was = z.phase as HunterPhase === 'lifts'; q.sim.frame(was ? { left: true, jump: k % 8 < 4, press: k % 8 === 0 } : {}); if (z.phase as HunterPhase === 'lifts') { n++; assert.equal(e.heroCarried, true, `step ${n}`); } else if (n) break; else assert.equal(e.heroCarried, false); }
  assert.ok(n > HELP.down / DT - 3, `${n} steps`); q.sim.frame({}); assert.equal(e.heroCarried, false); q.sim.wait(0.4); assert.ok(q.sim.p.grounded && Math.abs(q.sim.p.y - h.lifts!.y) < 2, `${q.sim.p.y}`);
});
for (const s of S) test(`${s}: at the bare wall the picture shows him the nearer one who begs, upright too`, () => {
  const n = H[PILES[1]], q = toy(s); const host = (q.sim.e as unknown as { pieceHost: { frame(b: { x0: number; x1: number }): void } }).pieceHost, was = host.frame.bind(host); let got = 0, wide = 0; host.frame = (b) => { if (b.x0 <= n.x - 40) { got++; wide = Math.max(wide, b.x1 - b.x0); } was(b); };
  q.sim.stand(n.pile! - 200, n.y); q.coat.run.on = true; for (let k = 0; k < 2 / DT; k++) q.sim.frame({ right: true }); assert.ok(got > 10); assert.ok(wide <= 440 && wide > 300, `${wide} px`);
});
for (const s of S) test(`${s}: who sits up on the shelf is in the picture, upright too, before Pokey can give his coat to the one under it`, () => {
  const k = H.findIndex((h) => h.shown), up = H[k], i = H.findIndex((h) => h.follows && Math.abs(h.y - up.y - DECK) < 1), low = H[i]; assert.ok(k > 0 && i > 0);
  for (let x = low.x - COAT.give.follows + 1; x < up.x + 60; x += 25) { const q = toy(s), host = (q.sim.e as unknown as { pieceHost: { frame(b: { x0: number; x1: number; y0: number }): void } }).pieceHost, was = host.frame.bind(host); let box: { x0: number; x1: number; y0: number } | null = null; host.frame = (b) => { box = { ...b }; was(b); }; q.sim.stand(x, low.y); q.coat.run.on = true; q.sim.frame({}); const b = box as { x0: number; x1: number; y0: number } | null; assert.ok(b && b.x0 <= x && b.x1 >= up.x + 20 && b.x1 - b.x0 <= 440 && b.y0 < up.y - 140, `from ${x}: ${JSON.stringify(b)}`); }
});
test('the level check: with everybody where he will lie there is a way to the door; one who can be brought no mud, or half a pile, is no way, and it says so', () => {
  const st = layDirect(threadFixtureLevel(COAT_TOY), coatToyLayout('normal'), 'normal'), ways = (coat: typeof st.coat) => validateStage({ ...st, coat }).errors.join('; '), c = st.coat!, y = H[0].y;
  const said = { whole: ways(c), nobody: ways(undefined), 'no mud at the first place': ways({ ...c, puddles: c.puddles.filter((q) => q.y !== y) }), 'half a pile': ways({ ...c, hunters: c.hunters.map((h, i) => (i === PILES[1] ? { ...h, pile: undefined } : h)) }) };
  assert.deepEqual(Object.entries(said).map(([k, v]) => `${k}: ${v ? 'no way' : 'a way'}`), ['whole: a way', 'nobody: no way', 'no mud at the first place: no way', 'half a pile: no way']);
  assert.equal(coatView(st).vines!.length, st.vines.length); assert.equal(coatView({ ...st, coat: { ...c, puddles: [] } }).vines!.length, st.vines.length - 1, 'no mud, no tail');
});
for (const s of S) test(`${s}: on the hot ground without a coat, till he sits down: ${s === 'easy' ? 'time only' : 'a heart, and one only; it is not at once again'}; in his coat, or beside who sleeps, never`, () => {
  const h = T.hot[0], price = s === 'easy' ? 0 : 1, q = toy(s), hp = q.sim.p.hp; q.sim.stand(h.x0 + 40, h.y); let sat = 0; for (let k = 0; k < 12 / DT && !(sat = +(q.heat.log.some((e) => e.what === 'sits'))); k++) q.sim.frame({}); assert.ok(sat); q.sim.frame({}); q.sim.frame({}); assert.equal(q.sim.p.hp, hp - price); q.sim.wait(3.5); assert.equal(q.sim.p.hp, hp - price, 'he has got up, and has time to go');
  const c = toy(s); c.coat.run.on = true; c.sim.stand(h.x0 + 40, h.y); c.sim.wait(12); assert.equal(c.sim.p.hp, hp);
  // (bare, at a run, over the longest there is: never)
  const l = T.hot.reduce((a, b) => (b.x1 - b.x0 > a.x1 - a.x0 ? b : a)), r = toy(s); r.coat.run.hunters.forEach((z) => { z.phase = 'sleeps'; z.x = -9e5; }); r.sim.stand(l.x0 - 60, l.y); for (let k = 0; k < 6 / DT && r.sim.p.x < l.x1; k++) r.sim.frame({ right: true }); assert.ok(r.sim.p.x >= l.x1); assert.equal(r.sim.p.hp, hp, `${l.x1 - l.x0} px`);
});
test('from every place where he can lose his coat the next mud is within 6 s, at a run and down whatever ledges lie between', () => {
  const at: Array<readonly [string, number, number]> = H.flatMap((h) => { const y = h.tail ? h.tail.bottom + 18 : h.y; return [...(h.follows ?? [h.tail?.x ?? h.x]), ...(h.gives === undefined ? [] : [h.gives])].map((x) => [`the one at ${h.x}`, x, y] as const); });
  for (const [who, x, y] of at) { const s = Math.min(...P.filter((q) => q.y >= y - 1 && q.y - y < 700).map((q) => Math.abs(q.x - x) / 285 + (q.y - y) / 400)); assert.ok(s < 6, `${who}, from ${x}: ${s.toFixed(1)} s`); }
});
test("DIRECT-65's cold read: a little one gets hold of a coat from further off than he bumps; he who has a friend on the shelf lies down under him wherever he gets it; whose small one is helped points to the mud after a while, and is not sad", () => {
  const near = HUNTER.small.reach + COAT.grabs - 4, w = run(ONE); w.go(0, 0.1); w.go(500 + near, 1.5); assert.ok(w.log.some((e) => e.what === 'takes')); const bare = run(ONE); bare.go(500 + near, 1.4); assert.ok(!bare.log.some((e) => e.what === 'bump'), 'he bumps no further than before');
  const GOES: CoatRow = { ...FOL, hunters: [{ ...FOL.hunters[0], goes: true }] };
  for (const at of [430, 600, 900]) { const q = run(GOES), h = q.r.hunters[0]; h.x = at; q.go(0, 0.1); q.go(at - 60, 1.2, 0, true); assert.equal(h.phase, 'puts'); q.go(0, 0.1); q.go(at - 60, 8); assert.equal(h.phase, 'sleeps'); assert.equal(h.x, 1200, `from ${at}`); q.go(1200 - 80, 3); assert.equal(h.phase, 'sleeps', 'and never wakes'); }
  const g = run(TWO), b = g.r.hunters[0]; g.go(0, 0.1); g.go(480, 1, 0, true); g.go(640, COAT.bides + 0.5); assert.ok(b.bides > COAT.bides && b.sad === 0); g.go(300, 0.1); assert.equal(b.bides, 0);
});
test('who lifts shows it while Pokey is not beside him, near or going off: paws up, and down again, over and over; never while he stands there to be lifted, nor before the small one is helped', () => {
  const h = H[LIFTS], q = toy('normal'), z = q.coat.run.hunters[LIFTS], host = (q.sim.e as unknown as { pieceHost: object }).pieceHost, seen = () => (q.coat as unknown as { asSeen(i: number, host: object): { phase: string; t: number } }).asSeen(LIFTS, host), look = (x: number, s: number) => { q.sim.stand(x, h.y); let up = 0, n = 0, most = 0; for (let k = 0; k < s / DT; k++) { q.sim.frame({}); n++; const v = seen(); if (v.phase === 'lifts') { up++; most = Math.max(most, v.t); } } return [up / n, most] as const; };
  assert.deepEqual(look(h.x - 300, 3), [0, 0], 'not before'); z.given = true; z.calm = true; z.phase = 'offers'; z.t = 0;
  const [share, most] = look(h.x - 300, COAT.calls.every * 2); assert.ok(share > 0.4 && share < 0.7, `${share}`); assert.ok(most > HELP.up - 0.1, 'all the way up'); assert.equal(z.phase, 'offers', 'it is only shown');
  q.sim.stand(h.x - 60, h.y); q.sim.frame({}); q.sim.frame({}); if (z.phase as HunterPhase === 'offers') assert.equal(seen().phase, 'offers');
});
test('he runs ahead to the end of her way while she hands his coat on, and waits there in a new one: she comes, however far it is', () => {
  const L: CoatRow = { puddles: [{ x: 0, w: 120, y: 0 }], hunters: [{ x: 700, y: 0, who: 'big', gives: 480, follows: [620, 1500] }] }, q = run(L), h = q.r.hunters[0]; q.go(0, 0.1); q.go(740, 1.2, 0, true); assert.equal(h.phase, 'puts'); q.r.on = true;
  q.go(1560, 25, 0, true); assert.ok(h.given); assert.equal(h.phase, 'sleeps'); assert.equal(h.x, 1500); assert.ok(1560 - 700 > COAT.sees);
});
test('he runs off from who would lift him: she calls, once, and the paws go up at that moment; the picture keeps her in it as far as an upright one goes; not before the small one is helped, and not again at once', () => {
  const h = H[LIFTS], q = toy('normal'), c = q.coat as unknown as { called: number; asSeen(i: number, host: object): { phase: string } }, host = (q.sim.e as unknown as { pieceHost: { frame(b: { x0: number; x1: number }): void } }).pieceHost, was = host.frame.bind(host); let kept = 0; host.frame = (b) => { if (b.x1 >= h.x + 20 && b.x1 - b.x0 <= 440) kept++; was(b); };
  q.sim.stand(h.x - 60, h.y); for (let k = 0; k < 10; k++) q.sim.frame({ left: true }); assert.ok(c.called < 0, 'not before');
  const z = q.coat.run.hunters[LIFTS]; z.given = true; z.phase = 'offers'; z.t = 1; q.sim.stand(h.x - 95, h.y); kept = 0; const calls = new Set<number>(); let up = false; for (let k = 0; k < 1 / DT; k++) { q.sim.frame({ left: true }); if (c.called > 0) calls.add(c.called); up ||= c.asSeen(LIFTS, host).phase === 'lifts'; }
  assert.equal(calls.size, 1); assert.ok(up); assert.ok(kept > 5, `${kept}`);
  // (while she calls all of her is asked for, face and paws, and then no more than her middle: the lead, 12-30)
  const wide = (since: number) => { let at = 0; const old = host.frame; host.frame = (b) => { at = b.x1 - h.x; }; q.sim.stand(h.x - 330, h.y); c.called = (q.sim.e as unknown as { gameTime: number }).gameTime - since; q.sim.frame({}); host.frame = old; return at; };
  assert.ok(wide(0.5) >= HUNTER.big.w / 2, 'her whole width'); assert.ok(wide(COAT.calls.looks + 0.2) < 40, 'and back');
});
test('Easy has one robber less, and only that: whoever is there on both has the same number', () => {
  const n = coatToyLayout('normal').beats[0].coat!.hunters, e = coatToyLayout('easy').beats[0].coat!.hunters; assert.equal(n.length - e.length, 1); assert.deepEqual(e, n.slice(0, -1)); assert.equal(n.at(-1)!.who, 'small');
  const place = T.floors.find((f) => f.y === n.at(-1)!.y)!; assert.equal(place.name, 'past a robber'); assert.deepEqual(H, n);
});
test('a little one takes the coat from either side: whoever touches his picture in mud has been noticed, in front of him or behind him', () => {
  const touch = HUNTER.small.w / 2 + 14; // (his drawn half, and Pokey's)
  for (const side of [-1, 1]) for (const at of [20, 50, touch]) { const w = run(ONE); w.go(0, 0.1); if (side > 0) w.go(900, 0.1); w.go(500 + side * at, 1.6); assert.ok(w.log.some((e) => e.what === 'takes'), `${side * at}`); assert.equal(w.r.hunters[0].way, side); }
});
for (const s of S) for (const fetch of [true, false]) test(`${s}: a thumb that stops too early: he sleeps in the wrong place and is seen to smell mud, beside him and at the wall; after ${COAT.nose.says} s somebody says it, once; ${fetch ? 'fresh mud wakes him' : `and who does not know what to do has him at the wall after ${COAT.nose.rolls} s all the same`}, and there he is a step`, () => {
  const q = toy(s), k = T.floors.findIndex((f) => f.name === 'where'), f = T.floors[k], i = H.findIndex((h) => h.y === f.y && h.follows), h = q.coat.run.hunters[i], end = H[i].follows![1], mud = P.find((p) => p.y === f.y)!, said: string[] = [];
  const host = (q.sim.e as unknown as { pieceHost: { moment?(m: string): void; frame(b: { x0: number; x1: number }): void } }).pieceHost, was = host.moment!.bind(host), fr = host.frame.bind(host); let seen = 0; host.moment = (m) => { said.push(m); was(m); }; host.frame = (b) => { if (b.x0 < h.x && b.x1 > h.x) seen++; fr(b); };
  const to = (x: number, stop: () => boolean = () => false, secs = 20) => { for (let n = 0; n < secs / DT && Math.abs(q.sim.p.x - x) > 12 && !stop(); n++) q.sim.frame(x > q.sim.p.x ? { right: true } : { left: true }); }, on = () => said.filter((m) => m === COAT_MOMENTS.nosed).length;
  q.sim.stand(mud.x, mud.y); q.sim.wait(0.2); assert.ok(q.coat.run.on); to(h.x + 260, () => h.phase === 'follows' && q.sim.p.x > f.x0 + 820); for (let n = 0; n < 12 / DT && h.phase !== 'sleeps'; n++) q.sim.frame({});
  assert.equal(h.phase, 'sleeps'); assert.ok(end - h.x > 200, 'the wrong place'); const t0 = q.sim.t; q.sim.wait(2.6); assert.ok(h.nosed > 0, 'beside him'); seen = 0; q.sim.wait(0.6); assert.ok(seen > 10, 'in the picture');
  to(f.x1 - 30, undefined, 6); assert.equal(on(), 0, 'not at once'); assert.ok(h.nosed > 0, 'at the wall'); for (let n = 0; n < 8 / DT && !on(); n++) q.sim.frame({}); assert.equal(on(), 1); assert.ok(q.sim.t - t0 < 10.5, `${q.sim.t - t0}`);
  if (fetch) { h.lain = -99; to(mud.x); assert.ok(q.coat.run.on); assert.equal(h.nosed, 0, 'mud is here: no more smelling'); to(f.x1 - 40, () => !q.coat.run.on, 14); assert.ok(said.includes(COAT_MOMENTS.wakes)); for (let n = 0; n < 14 / DT && !(h.phase === 'sleeps' && h.x === end); n++) q.sim.frame({}); }
  else { for (let n = 0; n < 12 / DT && !(h.phase === 'sleeps' && h.x === end); n++) q.sim.frame({}); assert.ok(q.sim.t - t0 < COAT.nose.rolls + 5, `${q.sim.t - t0}`); assert.ok(q.coat.log.some((e) => e.what === 'rolls')); }
  assert.equal(h.x, end); assert.equal(h.phase, 'sleeps'); q.sim.wait(3); assert.equal(h.nosed, 0, 'in the right place he sleeps like a stone'); assert.equal(on(), 1, 'once');
});
test('hot ground too narrow for a whole pattern is cut, never squeezed; every hot stretch of the level', () => {
  for (const q of T.hot) { const long = q.x1 - q.x0 - 60, c = hotCut(long); if (c) assert.ok(c > 0 && c <= long && long < 205); else assert.ok(long / Math.max(1, Math.round(long / 240)) / 240 > 0.74, `${long}`); }
  assert.ok(T.hot.some((q) => hotCut(q.x1 - q.x0 - 60)));
});
test("Dot's joke on the way is said on the floor of 'all of it', before anybody is near", () => {
  const at = WAYSIDE[9].stages[6] as unknown as { at: { x0: number; x1: number; y0: number; y1: number } }, f = T.floors.find((q) => q.name === 'all of it')!; assert.equal(at.at.y0, f.y); assert.equal(at.at.y1, f.y); assert.ok(at.at.x0 > f.x0 && at.at.x1 < f.x0 + 300); assert.ok(H.every((h) => h.y !== f.y || h.x - at.at.x1 > 200));
});
/** ROBBED WHERE HE IS MEANT TO BE (DIRECT-53, the lead, 12-30): places 5 and 11 want both thieves to have him, on hot ground */
const robbed = (name: string, k: number, after: (q: ReturnType<typeof toy>, go: (x: number, pace?: number) => void) => void) => {
  const f = T.floors.find((q) => q.name === name)!, i = H.map((h, j) => j).filter((j) => H[j].y === f.y && H[j].who === 'small')[k], q = toy('normal'), hp = q.sim.p.hp;
  // (`pace`: he goes on for so much of the time, and stands for the rest of each second)
  const go = (x: number, pace = 1) => { for (let n = 0; n < 20 / DT && Math.abs(q.sim.p.x - x) > 10; n++) q.sim.frame((n * DT) % 1 < pace ? (x > q.sim.p.x ? { right: true } : { left: true }) : {}); };
  q.coat.run.on = true; q.sim.stand(H[i].x, H[i].y); for (let n = 0; n < 5 / DT && q.coat.run.on; n++) q.sim.frame({}); assert.ok(!q.coat.run.on, 'robbed'); after(q, go); return { lost: hp - q.sim.p.hp, q, f };
};
test('robbed on hot ground he gets out of it, back or on, with a halting thumb too, and it costs no heart: both thieves of places 5 and 11', () => {
  for (const name of ['let them', 'the third one']) for (const k of [0, 1]) for (const pace of [1, 0.3]) {
    const f = T.floors.find((q) => q.name === name)!, h = H.filter((q) => q.y === f.y)[k], hot = T.hot.find((q) => q.y === f.y && q.x0 <= h.x && q.x1 >= h.x); if (!hot) continue;
    for (const to of [hot.x0 - 40, hot.x1 + 40]) assert.equal(robbed(name, k, (_q, go) => go(to, pace)).lost, 0, `${name} ${k}, ${pace}, to ${to - f.x0}`);
  }
});
test('the mud left in his fur ends on cool ground, and who never had a coat has none of it: no hot field is crossed by it', () => {
  const { q, f } = robbed('the third one', 0, (_q, go) => go(T.hot.find((h) => h.y === T.floors.find((g) => g.name === 'the third one')!.y)!.x1 + 30)); q.sim.frame({}); assert.equal(q.coat.run.damp, 0, 'over');
  const hot = T.hot.find((h) => h.y === f.y)!, sits = (p: ReturnType<typeof toy>) => { p.coat.run.safe = 0; p.sim.stand((hot.x0 + hot.x1) / 2 + 90, f.y); p.sim.p.invincibleTimer = 0; let t = 0; while (t < 9 && !p.heat.sits) { p.sim.frame({}); t += DT; } return t; };
  const bare = toy('normal'); assert.equal(bare.coat.run.damp, 0); const t = sits(bare); assert.ok(t < 7, `${t}`); assert.ok(Math.abs(sits(q) - t) < 0.7, 'as hot for him as for who was never robbed');
  assert.ok(COAT.damp * 285 > Math.max(...T.hot.map((h) => (h.x1 - h.x0) / 2)), 'long enough to be out of any');
});
test('the number of a petal he picks never stands across his face', () => {
  const { sim } = toy('normal'), e = sim.e as unknown as { addFloatingText: (t: string, x: number, y: number) => void; currentStage: { collectibles: Array<{ type: string; x: number; y: number }> } }; const at: number[] = [];
  e.addFloatingText = (t, _x, y) => { if (/^\+\d/.test(t)) at.push(y - sim.p.y); }; // (the headless play swallows it)
  for (const p of e.currentStage.collectibles.filter((c) => c.type === 'flower')) { sim.stand(p.x, p.y + 34); sim.frame({}); }
  assert.ok(at.length > 20, `${at.length}`); assert.ok(at.every((y) => y < -90), `${Math.max(...at)}`);
});
