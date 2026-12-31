/** 6-10's TOY (direct/lunchHarness.ts; ENG-W6BASKET, 12-31): make him spear his own lunch. What every hand must find, and what the hands found: nobody hopeless, no dead end, at most two hearts at one place, and his word at once */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { BOUGH, COURSES, JACK, LEAP, Leaps, LUNCH, POOL, onSpear, Pokes, REAVER_ROW, REAVER_TOY, reaverLayout } from './direct/lunchHarness.ts';
import { FOOD } from './lunchArt.ts';
import { guardianFaults, type GuardDoes, type GuardHim, type GuardTell } from './guardian.ts';
import { GUARD_HANDS, guardianPlay, guardianToy, type GuardHand } from './guardianPlay.ts';
import { RINGS_LEAST } from './ringsUp.ts';
import { TOES } from './theV.ts';

const BOTH = ['normal', 'easy'] as const, play = (s: 'normal' | 'easy', h: GuardHand, o = {}) => guardianPlay(REAVER_TOY, reaverLayout, s, h, { most: 240, ...o }), H = GUARD_HANDS, lost = (r: ReturnType<typeof guardianPlay>) => r.rounds.reduce((a, c) => a + c.hearts, 0);

test('the row says nothing wrong, and no line of Flicker\'s is over eight words, none of his over twelve', () => {
  assert.deepEqual(guardianFaults(REAVER_ROW), []); for (const w of REAVER_ROW.words) assert.ok(w.text.split(' ').length <= (w.who === 'Flicker' ? 8 : 12), w.text); assert.ok(!REAVER_ROW.words.some((w) => w.who === 'Dot'), 'Dot is away');
});
test('where everything hangs: a fruit stops the spear under his feet, no two take one spear, and what he hangs from is an inch out of reach for who is still', () => {
  for (const c of COURSES) for (const f of c.fruit) { const over = c.long ? c.long.up - TOES.down : c.roots.find((r) => f.x > r.a && f.x < r.b)!.up; assert.ok(f.up + FOOD[f.what].r < over, `${f.what}`); assert.ok(f.up - FOOD[f.what].r > 20, `${f.what} hangs in the water`); for (const q of c.fruit) if (q !== f) assert.ok(Math.abs(q.x - f.x) > 2 * LUNCH.takes, `${f.what} and ${q.what}`); assert.ok(Math.abs(f.x) + FOOD[f.what].r < 210, 'out of the upright picture'); }
  const L = COURSES[1].long!; assert.ok(L.reach > L.up - TOES.down + 8 && L.reach < L.up - TOES.up - 8, `${L.reach}`); assert.ok(LUNCH.crossRings >= RINGS_LEAST); for (const J of JACK) assert.ok(J.up + 64 < BOUGH && J.up - 64 > 20, 'the jackfruit hangs under the bough, over the water');
});
for (const s of BOTH) test(`${s}: everybody gets home: who is late, a child, one who is often wrong; and what it costs them`, () => {
  for (const [n, h, most] of [['ordinary', H.ordinary, 2], ['late', { ...H.ordinary, late: 0.5 }, 3], ['child', H.child, 4], ['late child', { ...H.child, late: 0.7 }, 5], ['often wrong', { ...H.child, wrong: 0.6, wrongFor: 1.2 }, 9]] as const) for (let seed = 1; seed <= 12; seed++) { const r = play(s, { ...h, seed }); assert.ok(r.won, `${n} ${seed}: not home after ${r.t.toFixed(0)} s, ${JSON.stringify(r.rounds)}`); assert.ok(r.t < 110, `${n} ${seed}: ${r.t.toFixed(0)} s`); assert.ok(lost(r) <= (s === 'easy' ? 0 : most), `${n} ${seed}: ${lost(r)} hearts`); }
});
test('at one place nothing more is taken than two hearts, and Flicker says it then, at once: in every course, for who stands there and only steps aside', () => {
  const had: number[] = []; for (const i of [0, 1, 2]) { const T = guardianToy(REAVER_TOY, reaverLayout, 'normal'), g = T.q.g; if (i) T.q.resume((T.sim.e as unknown as { pieceHost: Parameters<typeof T.q.resume>[0] }).pieceHost, [i]); for (let n = 0; n < 200 && g.part !== 'plays'; n++) T.sim.frame({});
    let said = -1, second = -1, hits = 0, at = 0; for (let n = 0; n < 60 * 30; n++) { T.glass(true); T.sim.p.hp = 5; T.sim.p.invincibleTimer = 0; const r = g.round as Pokes; /* (always at a place with nothing under it, and a step to and fro there: had each time) */ const x = r.mid + (i === 0 ? -24 - 132 + 90 : i === 1 ? 0 : 20) + (n % 80 < 40 ? 0 : 30); if (g.part === 'plays') { T.sim.p.x = x; } T.sim.frame({}); for (const l of T.q.log.slice(at)) { if (l.e.what === 'miss' && l.e.cost === 'heart') { hits++; if (hits === 2) second = n; } if (l.e.what === 'word' && l.e.word.who === 'Flicker' && said < 0 && second >= 0) said = n; } at = T.q.log.length; }
    assert.ok(hits <= 2, `course ${i + 1}: ${hits} hearts`); if (hits === 2) assert.ok(said >= second && said - second < 5 * 30, `course ${i + 1}: his word came ${((said - second) / 30).toFixed(1)} s after the second`); had.push(hits); }
  assert.ok(had.filter((n) => n === 2).length >= 2, `the hand was hardly ever had, so nothing was asked: ${had}`);
});
test('hanging still, or standing over a fruit, never costs one; and who does nothing at all on Easy is through at last', () => {
  const T = guardianToy(REAVER_TOY, reaverLayout, 'normal'), g = T.q.g; T.q.resume((T.sim.e as unknown as { pieceHost: Parameters<typeof T.q.resume>[0] }).pieceHost, [1]); for (let n = 0; n < 200 && g.part !== 'plays'; n++) T.sim.frame({}); T.sim.frame({ press: true, jump: true, up: true }); for (let n = 0; n < 8; n++) T.sim.frame({ jump: true }); for (let n = 0; n < 40 && !T.sim.p.hanging; n++) T.sim.frame({}); assert.ok(T.sim.p.hanging, 'one flick from the stub, and he hangs'); for (let n = 0; n < 30 * 30; n++) T.sim.frame({}); assert.equal(g.count[1].misses, 0); assert.ok((g.round as Pokes).pokes > 4);
  assert.ok(play('easy', { late: 0.3, only: {} as GuardDoes }).won);
});
test('fallen into the clear water he is set on the bough, and stays there (a swimmer still, the water had him back again and again)', () => {
  const T = guardianToy(REAVER_TOY, reaverLayout, 'normal'), g = T.q.g, p = T.sim.p; T.q.resume((T.sim.e as unknown as { pieceHost: Parameters<typeof T.q.resume>[0] }).pieceHost, [2]); for (let n = 0; n < 300 && g.part !== 'plays'; n++) T.sim.frame({}); const r = g.round as Leaps; assert.ok(r instanceof Leaps);
  p.x = r.mid + 100; p.y = POOL.y + 10; p.vy = 100; p.grounded = false; for (let n = 0; n < 40; n++) T.sim.frame({}); assert.equal(r.wet, 1); assert.ok(Math.abs(p.y - (POOL.y - COURSES[2].roots[0].up)) < 3, `${POOL.y - p.y}`); assert.equal(g.count[2].hearts, 0, 'it cost a heart'); assert.ok(LEAP.looks.normal > 0.8);
});
test('course three: who has come over the jackfruit is never had, though he set out for the place beside it; who stays beside it is (W8-PITCH-1 saw a child hit with the fruit under him, 12-31)', () => {
  const plays = (then: number) => { const r = new Leaps(COURSES[2], false), hits: number[] = [], tell = { missed: (x: number) => { hits.push(x); return 'heart' }, got() {}, cue: () => true, help() {} } as unknown as GuardTell; let X = JACK[0].x + LEAP.over + 14;
    for (let i = 0; i < 30 * 12 && !(r.leaps && r.does === 'flat'); i++) { if (r.locked) X = then; r.step(1 / 30, { x: r.mid + X, y: POOL.y - BOUGH, vx: 0, vy: 0, grounded: true, facing: -1, thumb: true, pushes: 0 } as unknown as GuardHim, tell); } assert.equal(r.leaps, 1); return hits.length; };
  assert.equal(plays(JACK[0].x + LEAP.over + 14), 1); assert.equal(plays(JACK[0].x + LEAP.over - 6), 0);
});
test('who is lost (thirty seconds to and fro in every course, and then he does what is right) loses three hearts in a course at the most, falls and spears together, and no life; twenty plays, both settings (a lost player lost two lives in course two on the page: his falls were counted by nobody; the lead, 12-31)', () => {
  for (const s of BOTH) for (let seed = 1; seed <= (s === 'normal' ? 16 : 4); seed++) { const r = play(s, { late: 0.3, wobble: 0.08, lost: 30, seed }), n = r.rounds.map((c) => c.hearts); assert.ok(r.won, `${s} ${seed}`); assert.ok(n.every((q) => q <= (s === 'easy' ? 0 : LUNCH.all)), `${s} ${seed}: ${n.join('/')}`); assert.equal(r.rounds[1].lives, 0, `${s} ${seed}`); }
});
test('Flicker says the same again no sooner than nine seconds after when somebody falls and falls (he said it every four, 12-31)', () => {
  let t = 0, last = -99, least = 99, n = 0, was: unknown = null; const r = play('normal', { late: 0.3, wobble: 0.08, lost: 30, seed: 1 }, { watch: (_s: unknown, q: { g: { i: number; word: { word: { who?: string } } | null } }) => { t += 1 / 30; const w = q.g.word; if (w && w !== was && w.word.who === 'Flicker' && q.g.i === 1) { if (n++) least = Math.min(least, t - last); last = t; } was = w; } });
  assert.ok(r.won && n >= 2, `${n}`); assert.ok(least > 5, `${least.toFixed(1)} s`);
});
test('course two: who runs off the small root as it opens loses nothing (its first moments are free), and from the bank a flick leads back to the long root with dry feet, from both sides (ENG-W5H\'s hands, 12-31)', () => {
  const set = (x?: number) => { const T = guardianToy(REAVER_TOY, reaverLayout, 'normal'), e = T.sim.e as unknown as { viewCssW: number; viewCssH: number; applyZoom?: () => void; pieceHost: never }; Object.assign(e, { viewCssW: 844, viewCssH: 390 }); e.applyZoom?.(); T.q.resume(e.pieceHost, [1]); if (x !== undefined) { for (let i = 0; i < 200 && T.q.g.part !== 'plays'; i++) T.sim.frame({}); T.sim.stand(COURSES[1].x + x, POOL.y - POOL.bank); } return T; };
  for (const way of ['left', 'right'] as const) { const T = set(); let falls = 0; for (let i = 0; i < 30 * 3 && !falls; i++) { T.glass(true); T.sim.frame({ [way]: true }); falls = T.q.g.count[1].misses; } assert.equal(falls, 1, way); assert.equal(T.q.g.count[1].hearts, 0, way); }
  for (const x of [-330, -290, 290, 330]) { const r = play('normal', { late: 0.5, seed: 1 }, { on: set(x), from: 1, one: true, most: 60 }); assert.ok(r.won, `${x}`); assert.equal(r.rounds[1].misses, 0, `${x}`); }
});
test('a round that is given goes from one picture to the next in small steps (ENG-W5H\'s film, 12-31): in one and two the fruits fall one after the other and only then are on his spear; in three he comes down, looks, and gets the jackfruit himself before the end is on, and nothing of him or of it jumps', () => {
  const give = (round: number) => { const T = guardianToy(REAVER_TOY, reaverLayout, 'easy'), g = T.q.g; if (round) T.q.resume((T.sim.e as unknown as { pieceHost: never }).pieceHost, [round]); for (let i = 0; i < 30 * 12; i++) T.sim.frame({}); assert.equal(g.part, 'plays'); assert.equal(g.i, round); for (let i = 0; i < 30 * 90 && !g.count[round].given; i++) T.sim.frame({}); assert.ok(g.count[round].given); return T; };
  for (const round of [0, 1]) { const T = give(round), r = T.q.g.round as Pokes; const had = r.fruits.filter((f) => f.is === 'his').length; assert.ok(had < 2 && r.fruits.every((f) => f.is === 'falls' || f.is === 'his'), r.fruits.map((f) => f.is).join()); let was = had, steps = had; for (let i = 0; i < 30 * 5 && T.q.g.i === round; i++) { const n = onSpear(T.q.g).length - 3 * round; assert.ok(n - was <= 1, `${n - was} at once`); steps += n - was; was = n; T.sim.frame({}); } assert.equal(steps, 3); }
  for (const [side, does] of [[null, null], [-1, 'leaps'], [-1, 'looks']] as const) { const T = give(2), g = T.q.g, r = g.round as Leaps; if (side) Object.assign(r, { lean: side, armed: 1, does }); /* (caught on his other side, the spear in his hand) */ assert.equal(g.part, 'end'); assert.equal(onSpear(g).length, 6, 'he has not got it yet'); let J = r.jack(), x = r.x, out = r.out, lean = r.lean, n = 0; for (; !r.scene!.over && n < 90; n++) { T.sim.frame({}); const K = r.jack(); assert.ok(Math.hypot(K.x - J.x, K.up - J.up) < 16, `the fruit ${Math.hypot(K.x - J.x, K.up - J.up)}`); assert.ok(Math.abs(r.x - x) < 40 && Math.abs(r.out - out) < 40, `he: ${r.x - x}, ${r.out - out}`); assert.ok(Math.sign(r.lean) === Math.sign(lean) || r.armed <= 0.01, `the spear changes hands, ${r.armed.toFixed(2)} of it in sight`); J = K; x = r.x; out = r.out; lean = r.lean; } assert.ok(n > 30 && n < 60, `${n}`); assert.ok(Math.abs(J.x) < 1); assert.equal(onSpear(g).length, 7); for (let i = 0; i < 30 * 20; i++) T.sim.frame({}); assert.equal(g.part as string, 'over'); }
});
