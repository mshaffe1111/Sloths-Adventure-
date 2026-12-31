/** S-1, THORNBARK (thornHedge.ts, thornLash.ts, thornbarkRoom.ts, direct/thornHedgeHarness.ts; W8-PITCH-2): the two rules alone, then all of it on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HEDGE_ROW as R, HEDGE_TOY, roomOf, THORNBARK_ROOM, THORNBARK_ROW, thornbarkLayout, SITS } from './direct/thornHedgeHarness.ts';
import { guardianFaults, GUARDIANS } from './guardian.ts';
import { GUARD_HANDS, guardianPlay, guardianToy } from './guardianPlay.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { HEDGE, ThornHedge } from './thornHedge.ts';
import { LASH, ThornLash } from './thornLash.ts';
import { WAY, ThornWay } from './thornWay.ts';
import { ROOM } from './thornbarkRoom.ts';
import { armEnds, safeLight, SHADOW_RUNS } from './thornbarkArt.ts';

const DT = 1 / 30, F0 = THORNBARK_ROOM.lash.floor, HALF = 22, HIGH = 48, V = 285 * DT;
const at = (h: ThornHedge, y = R.floor) => Math.min(h.stop(y, HALF), R.x + R.deep * R.bite[0]);
const steps = (h: ThornHedge, s: number) => { for (let t = 0; t < s; t += DT) h.step(DT); };
/** a hand that bites every `every` s, and goes to the roots as the eyes go red (`late` s after), or never; struck, he is carried there */
function play(o: { every: number; late: number; easy?: boolean }) {
  const h = new ThornHedge(R, o.easy); let x = R.x - HALF, t = 0, next = 0, hits = 0;
  while (!h.through && t < 120) {
    t += DT; h.step(DT); const flees = (h.mood === 'red' && h.t > o.late) || (h.mood === 'out' && o.late < 5), to = flees ? R.roots[1] - 30 : at(h); x += Math.max(-V, Math.min(V, to - x));
    if (h.strikes(x, R.floor, HALF, HIGH)) { hits++; h.hit(); x = R.roots[1] - 34; } if (!flees && t >= next && h.bite(x, R.floor, 1)) next = t + o.every;
  }
  return { h, t, hits };
}
test('nothing comes before the first bite, and what is bitten stays bitten', () => {
  const h = new ThornHedge(R); for (let i = 0; i < 600; i++) assert.equal(h.step(DT), null);
  assert.ok(h.bite(at(h), R.floor, 1)); steps(h, 100); assert.equal(h.depth.reduce((a, b) => a + b, 0), 1);
});
test('he can bite only looking at it, near it, and not faster than he chews', () => {
  const h = new ThornHedge(R), x = at(h); assert.equal(h.bite(x, R.floor, -1), null); assert.equal(h.bite(x - 60, R.floor, 1), null);
  assert.ok(h.bite(x, R.floor, 1)); assert.equal(h.bite(x, R.floor, 1), null); h.step(HEDGE.chews + 0.01); assert.ok(h.bite(x, R.floor, 1));
});
test('who goes to the roots when the eyes go red is never struck, even half a second late; the deeper the hole, the longer they are red', () => {
  for (const late of [0.1, 0.3, 0.5]) { const p = play({ every: 0.3, late }); assert.equal(p.hits, 0, `late ${late}`); assert.ok(p.h.through); }
  const h = new ThornHedge(R); h.depth.fill(2, 0, 2); const a = h.redFor; h.depth.fill(6, 0, 2); assert.ok(h.redFor - a >= (4 * R.bite[0]) / 285 - 0.02);
});
test('who taps as fast as he can does not keep the eyes from going red', () => { const h = new ThornHedge(R); let t = 0; while (h.mood === 'still' && t < 3) { h.bite(at(h), R.floor, 1); h.step(DT); t += DT; } assert.equal(h.mood, 'red'); assert.ok(h.bites <= HEDGE.wakes + 1); });
test('who never leaves never gets through: struck again and again, the hole closes by all he had bitten', () => {
  for (const every of [0.17, 0.26, 0.5]) { const p = play({ every, late: 99 }); assert.ok(!p.h.through, `every ${every}: through in ${p.t.toFixed(0)} s`); assert.ok(p.hits > 10); }
});
test('struck once, one bite is lost; an arm that finds nobody, and it begins again at one', () => {
  const h = new ThornHedge(R); const four = () => { for (let i = 0; i < 4; i++) { h.bite(at(h), R.floor, 1); h.step(0.2); } while (h.mood !== 'out') h.step(DT); }, sum = () => h.depth.reduce((a, b) => a + b, 0), done = () => { while (h.mood !== 'still') h.step(DT); steps(h, 0.6); };
  four(); h.hit(); done(); assert.equal(sum(), 3); four(); h.hit(); done(); assert.equal(sum(), 5); four(); done(); assert.equal(sum(), 9); four(); h.hit(); done(); assert.equal(sum(), 12);
});
test('a hop does not save him: the arm is as high as his hole', () => {
  const h = new ThornHedge(R); while (h.mood === 'still') { h.bite(at(h), R.floor, 1); h.step(0.2); } while (h.mood !== 'out') h.step(DT); h.step(0.1); const s = h.sweep(); assert.ok(s.y1 - s.y0 >= 2 * R.bite[1] - 8); assert.ok(h.strikes(R.x - 30, R.floor - 70, HALF, HIGH)); assert.ok(h.strikes(R.x - 30, R.floor, HALF, HIGH));
});
test('the arm comes out where he has bitten: high through a high hole, and he may stand and eat under it', () => {
  const h = new ThornHedge(R), high = R.floor - 3 * R.bite[1]; while (h.mood === 'still') { h.bite(at(h, high), high, 1); h.step(0.2); }
  assert.equal(h.bite(at(h, high), high, 1), null, 'not in its own hole'); assert.ok(h.bite(at(h), R.floor, 1)); while (h.mood === 'red') h.step(DT); h.step(0.1);
  assert.ok(!h.strikes(R.x - 40, R.floor, HALF, HIGH)); assert.ok(h.strikes(R.x - 40, high, HALF, HIGH));
});
test('the red light shows to the px what the arm will sweep, and never the roots', () => {
  const h = new ThornHedge(R); for (let i = 0; i < 2000 && !h.through; i++) { h.bite(at(h), R.floor, 1); h.step(DT); if (h.mood === 'red' || h.mood === 'out') { const s = h.sweep(), a = h.arm(); assert.ok(s.x0 > R.roots[1]); if (a) assert.ok(a.x0 >= s.x0 - 1e-6 && a.y0 === s.y0 && a.y1 === s.y1); } } assert.ok(h.through);
});
/** ROUND TWO alone: up to where he can nibble; `late` s after the red to the roots; `behind` s after the arm goes back in after it */
function follows(o: { late: number; behind: number; every?: number; easy?: boolean; stays?: boolean }) {
  const w = new ThornWay(R, o.easy); let x = R.roots[1] - 34, t = 0, next = 0, hits = 0, carried = 0, seen = 0; const V2 = V;
  for (; !w.through && t < 90; t += DT) {
    w.step(DT); if (carried > 0) { carried -= DT; continue; } seen = w.way ? seen + DT : 0;
    const flees = !o.stays && ((w.mood === 'red' && w.t > o.late) || w.mood === 'out' || (w.way && seen < o.behind)), to = flees ? R.roots[1] - 30 : w.stop(x, HALF); x += Math.max(-V2, Math.min(V2, to - x)); const stop = w.stop(x, HALF); if (x > stop) x = Math.max(stop, x - 420 * DT);
    if (w.strikes(x, R.floor, HALF, HIGH)) { hits++; w.hit(); x = R.roots[1] - 34; carried = 0.42; } if (!flees && t >= next && w.bite(x, R.floor, 1)) next = t + (o.every ?? 0.33);
  }
  return { w, t, hits };
}
test('round two: the hedge closes quicker than he can bite it', () => {
  const w = new ThornWay(R); let deepest = 0; for (let i = 0; i < 2; i++) { assert.equal(w.bite(R.x - HALF, R.floor, 1)?.what, 'nibble'); deepest = Math.max(deepest, w.depth(1)); for (let k = 0; k < 11; k++) w.step(DT); assert.equal(w.depth(1), 0, 'gone again'); } assert.equal(deepest, 1);
});
test('round two: behind his arm the way stands open, 0.9 s and more to see it and still be in time, on both settings; who comes half a second and more after it is through all the same', () => {
  for (const easy of [false, true]) { const run = (R.x + R.deep * R.bite[0] - (R.roots[1] - 34)) / 285, w = new ThornWay(R, easy); assert.ok(w.openFor - run + WAY.reach / 285 >= 0.9, `${(w.openFor - run + WAY.reach / 285).toFixed(2)} s to spare`); for (const behind of [0, 0.3, 0.6, 0.9]) { const p = follows({ late: 0.4, behind, easy }); assert.ok(p.w.through, `${behind} s behind it`); assert.equal(p.hits, 0); assert.ok(p.w.arms <= 6, `${p.w.arms} arms`); } }
});
test('round two: who is too late is only put out, and loses nothing he had bitten; who is struck finds no way open', () => {
  const w = new ThornWay(R); while (w.mood !== 'open') w.step(DT); assert.ok(w.bite(w.rootX - 50, R.floor, 1)); while ((w.mood as string) !== 'still') { w.step(DT); assert.ok(!w.strikes(R.x + 60, R.floor, HALF, HIGH)); } assert.equal(w.bitten, 1); assert.equal(w.done, 0);
  while ((w.mood as string) !== 'out') w.step(DT); w.hit(); while ((w.mood as string) !== 'still') { w.step(DT); assert.ok(!w.way); }
});
test('round two: who never leaves the hedge is struck every time and never gets in', () => { for (const every of [0.17, 0.33]) { const p = follows({ late: 9, behind: 0, every, stays: true }); assert.ok(!p.w.through); assert.equal(p.w.done, 0); assert.ok(p.hits >= 10); } });
test('a finger that was a flick after all never bit; one that is surely a tap has', () => {
  const h = new ThornHedge(R), was = JSON.stringify(h.depth); h.bite(at(h), R.floor, 1); h.step(0.1); assert.ok(h.unbite()); assert.equal(JSON.stringify(h.depth), was); assert.equal(h.bites, 0); assert.equal(h.since, 0); assert.ok(!h.unbite());
  h.step(1); h.bite(at(h), R.floor, 1); h.step(HEDGE.sure + 0.01); assert.ok(!h.unbite());
  const k = new ThornHedge(R); for (let i = 0; i < HEDGE.wakes; i++) { k.step(0.2); k.bite(at(k), R.floor, 1); } assert.equal(k.step(DT), null, 'no red eyes before it is sure'); assert.ok(k.unbite());
});
test('round three: the light and the thorn stop at his arm; two bites and it withers; who does not bite gets it again', () => {
  const l = new ThornLash(THORNBARK_ROOM.lash), F = l.row.floor; while (l.mood !== 'red') l.step(DT); l.step(0.1); assert.equal(l.tip, l.row.to, 'at first the whole floor is red'); while (l.t < LASH.lands) l.step(DT); assert.equal(l.tip, l.at);
  while (l.mood === 'red') { assert.ok(!l.strikes(l.at - 40, F, HALF)); l.step(DT); } l.step(0.1); assert.ok(l.strikes(l.at - 60, F, HALF)); assert.ok(!l.strikes(l.at + 30, F, HALF)); assert.ok(!l.strikes(l.at - 60, F - 90, HALF), 'nor who is over it');
  while (l.mood !== 'stuck') l.step(DT); assert.equal(l.bite(l.at + 200, F, 1), null); assert.equal(l.bite(l.at + 30, F, 1), null, 'he must look at it'); assert.ok(l.bite(l.at + 30, F, -1)); l.step(0.2); assert.equal(l.n, 0); assert.ok(l.bite(l.at + 30, F, -1)); steps2(l, 0.3); assert.equal(l.n, 1);
  while (l.mood !== 'stuck') l.step(DT); l.bite(l.at - 40, F, 1); while (l.mood === 'stuck') l.step(DT); assert.equal(l.n, 1); assert.equal(l.bites, 1, 'what is bitten stays bitten'); const m = new ThornLash(THORNBARK_ROOM.lash); while (m.mood !== 'out') m.step(DT); m.hit(); while (m.mood === 'out') m.step(DT); assert.equal(m.mood, 'back', 'it has what it came for: nothing hangs in the arm');
});
const steps2 = (l: ThornLash, s: number) => { for (let t = 0; t < s; t += DT) l.step(DT); };

test('a pair: while the first hangs the light runs again, and the second takes who stays before the arm; then four bites; and the stump at the end is three, with no light; and then his paw, that waits', () => {
  const l = new ThornLash(THORNBARK_ROOM.lash), F = l.row.floor; l.n = l.row.pairs; while (l.mood !== 'stuck') l.step(DT); while (l.two === 'no') l.step(DT); assert.ok(l.secondFor >= 1.5); let hit = false; const b = l.at - 60; while (l.two === 'light') { l.step(DT); hit ||= l.strikes(b, F, HALF); assert.ok(!l.strikes(l.at + 30, F, HALF)); } assert.ok(hit); assert.equal(l.two, 'there');
  for (let i = 0; i < 4; i++) { assert.equal(l.mood, 'stuck'); assert.ok(l.bite(l.at + 30, F, -1)); steps2(l, 0.2); } steps2(l, 0.3); assert.equal(l.n, l.row.pairs + 1);
  l.n = l.row.hands.length; l.mood = 'back'; steps2(l, 0.6); assert.equal(l.mood as string, 'last'); for (let i = 0; i < LASH.last; i++) { assert.equal(l.bite(l.row.from + 40, F, 1), null); assert.ok(l.bite(l.row.from + 40, F, -1)); steps2(l, 0.2); assert.ok(!l.strikes(l.row.from + 40, F, HALF)); } steps2(l, 0.3); assert.equal(l.mood as string, 'paw'); steps2(l, 60); assert.equal(l.mood as string, 'paw');
});

// ON THE REAL ENGINE
test('the row has no faults', () => assert.deepEqual(guardianFaults(THORNBARK_ROW, { won: '' }), []));
test('three people set him free on both settings, and Easy takes no heart', () => {
  for (const s of ['normal', 'easy'] as const) for (const w of ['knows it', 'ordinary', 'child'] as const) for (let seed = 1; seed <= 4; seed++) {
    const r = guardianPlay(HEDGE_TOY, thornbarkLayout, s, { ...GUARD_HANDS[w], seed }), hearts = r.rounds.reduce((n, c) => n + c.hearts, 0); if (process.env.SAY) console.log(s, w, seed, r.won, `${r.t.toFixed(0)} s, hp ${r.hp}`, r.rounds.map((c) => `${c.t.toFixed(0)}s ${c.misses}m ${c.hearts}h ${c.lives}l${c.given ? ' given' : ''}`).join(' | '), r.words.length);
    assert.ok(r.won, `${s} ${w} ${seed}`); if (s === 'easy') assert.equal(hearts, 0); if (w === 'knows it') assert.equal(hearts, 0);
  }
});
test('A CARELESS HAND PAYS, and who watches him does not (the lead, 12-30: three sloppy plays, and not one hit): on Normal', () => {
  const plays = (h: Parameters<typeof guardianPlay>[3]) => { let hearts = 0; for (let seed = 1; seed <= 4; seed++) { const r = guardianPlay(HEDGE_TOY, thornbarkLayout, 'normal', { ...h, seed }, { most: 300 }); assert.ok(r.won); hearts += r.rounds.reduce((n, c) => n + c.hearts, 0); } return hearts / 4; };
  assert.equal(plays(GUARD_HANDS.ordinary), 0); const dreams = plays({ late: 1.1, wobble: 0.15 }); assert.ok(dreams >= 1.5, `who runs a second too late loses ${dreams} hearts`);
});
type Sim = ReturnType<typeof guardianToy>;
const roomIn = (t: Sim) => roomOf(t.q.g), run = (t: Sim, s: number, pad: Parameters<Sim['sim']['frame']>[0] = {}) => { for (let i = 0; i < s * 30; i++) t.sim.frame(pad); };
/** in play, in this round, before the hedge */
function there(from = 0, s: 'normal' | 'easy' = 'normal'): Sim { const t = guardianToy(HEDGE_TOY, thornbarkLayout, s); if (from) t.q.resume((t.sim.e as unknown as { pieceHost: PieceHost }).pieceHost, [from]); t.glass(true); for (let i = 0; i < 30 * 12 && t.q.g.part !== 'plays'; i++) t.sim.frame({}); if (from < 2) for (let i = 0; i < 90 && !roomIn(t).it.near(t.sim.p.x, t.sim.p.y, t.sim.p.facing); i++) t.sim.frame({ right: true }); run(t, 0.2); return t; }

/** the same, through the game's own input: a finger's jab is held back 0.1 s, in case it is a flick (inputEngine.ts triggerTouchPunch) */
const finger = (t: Sim) => { const inp = t.sim.useRealInput(undefined, true); return { down: () => inp.triggerTouchPunch(100), slides: () => inp.triggerTouchPunchCancel() }; };
test('JOINS: a bite comes as the finger comes down (engine tapBegins, guardianPiece, the round), and a finger that jumps after all never bit (tapUndone)', () => {
  const t = there(), H = roomIn(t), F = finger(t); run(t, 0.2); F.down(); let n = 0; while (H.it.bites === 0 && n < 9) { t.sim.frame({}); n++; } assert.ok(n <= 2, `the bite came ${n} steps after the finger`);
  run(t, 0.7); F.down(); t.sim.frame({}); t.sim.frame({}); assert.equal(H.it.bites, 2); F.slides(); t.sim.frame({ press: true, jump: true, up: true }); run(t, 0.12, { jump: true }); assert.equal(H.it.bites, 1, 'a flick up is a hop and no bite');
  run(t, 1.2); F.down(); t.sim.frame({}); t.sim.frame({}); F.slides(); run(t, 0.5); assert.equal(H.it.bites, 2, 'a finger that only slid as it landed has bitten');
});
test('JOINS: a bite of a hedge a step away takes him in (guardianPiece runs), and one that looks away turns to it', () => {
  const t = there(), H = roomIn(t); H.it.depth.fill(2, 0, 2); t.sim.p.x = 577; t.sim.p.facing = -1; const x = t.sim.p.x; t.sim.frame({ punch: true }); run(t, 0.7); assert.ok(t.sim.p.x > x + 3, `he has stepped in: ${x} ${t.sim.p.x}`); assert.equal(H.it.bites, 1);
});
test('THE BITE REACHES AS FAR AS THE EYE SAYS: 75 px from the thorn that hangs in his arm, from both sides of it; and from there he does not bite the air', () => {
  for (const off of [20, 47, 68, 76]) { const t = there(2), H = roomIn(t), l = H.lash; l.mood = 'stuck'; l.t = 0; t.sim.p.x = l.at + off; t.sim.p.facing = 1; t.sim.frame({ punch: true }); run(t, 0.4); assert.equal(l.bites, 1, `${off} px from his hand`); }
});
/** round three up to where his paw is open */
const pawOpen = (s: 'normal' | 'easy' = 'normal') => { const t = there(2, s), H = roomIn(t); H.lash.n = H.lash.row.hands.length + 1; H.lash.mood = 'paw'; H.fallen = H.risen = 1; t.sim.p.x = 580; for (let i = 0; i < 7; i++) { /* (what came before it is counted) */ } t.q.g.have = 7; run(t, ROOM.paw.down + 0.2); return t; };
test('THE LAST THORN IS THE PLAYER\'S: nothing happens for a minute; a tap, a flick, a slid tap or a step back from it, near or far, each pulls it', () => {
  const w = pawOpen(), W = roomIn(w); let saw = 0; for (let i = 0; i < 30 * 60; i++) { w.glass(false); w.sim.frame({}); if (W.looksAtThorn) saw++; } assert.ok(W.pull < 0 && !W.pulling && w.q.g.part === 'plays'); assert.ok(saw > 30 * 10, 'he looks at the thorn, again and again'); assert.ok(w.q.g.hasSaid("I'll pull it out!")); assert.ok(!w.q.g.hasSaid("Behind his arm! Then I bite!"));
  const does: Record<string, (t: Sim) => void> = { tap: (t) => t.sim.frame({ punch: true }), hop: (t) => { t.sim.frame({ press: true, jump: true, up: true }); run(t, 0.15, { jump: true }); }, 'a flick sideways': (t) => t.sim.frame({ kick: 1 } as never), 'a step back from it': (t) => { t.sim.p.x = R.roots[1] + 128; for (let i = 0; i < 5; i++) t.sim.frame({}); const G = t.sim.e as unknown as { input: { touchesDown: number } }; G.input.touchesDown = 1; run(t, 0.4, { left: true }); } };
  for (const [name, d] of Object.entries(does)) { const t = pawOpen(), H = roomIn(t); run(t, ROOM.paw.speaks); d(t); run(t, 2.4); assert.ok(H.end >= 0, name); assert.equal(t.q.g.part, 'end', name); }
});
test('THE END ANSWERS: he climbs into the paw, it closes round him, he hums, and only then it is over', () => {
  const t = pawOpen(), H = roomIn(t), E = ROOM.end; run(t, ROOM.paw.speaks); t.sim.frame({ punch: true }); for (let i = 0; i < 300 && H.end < 0; i++) t.sim.frame({}); assert.ok(H.end >= 0); run(t, E.shut + 0.1); assert.ok(H.hand.shut >= 1); assert.ok(Math.abs(t.sim.p.x - H.hand.x) < 8 && t.sim.p.y < R.floor - 60, `he sits in it: ${t.sim.p.x.toFixed(0)}, ${t.sim.p.y.toFixed(0)}`); assert.equal(H.notes.length, 0); assert.notEqual(t.q.g.part, 'over'); run(t, E.lasts - E.shut + 0.2); assert.equal(H.notes.length, 3); assert.equal(t.q.g.part, 'over'); assert.ok(E.lasts > E.hums[2] + 1);
});
test('struck, he is carried to the old roots, tumbling, and is safe there; the first time it costs nothing', () => {
  const t = there(), H = roomIn(t); let c = 0; for (let i = 0; i < 30 * 8 && !H.carry; i++) t.sim.frame(i % 9 ? { right: true } : { right: true, punch: true }); assert.ok(H.carry); while (H.carry && c++ < 30) t.sim.frame({ right: true }); assert.ok(c >= 8 && c <= 16); assert.ok(t.sim.p.x < R.roots[1] - 10, `at ${t.sim.p.x}`); assert.equal(t.sim.p.hp, 5); assert.equal(t.q.g.count[0].misses, 1);
});
test('GIVEN IS NOT A JUMP (ENG-W5H, 12-30): the hole grows open and the green turns to straw in about a quarter of a second, in both rounds; a bite of his own is there at once', () => {
  for (const i of [0, 1]) {
    const t = there(i), H = roomIn(t); run(t, 0.3); H.gives(); let was = H.shown[0], dry = H.dry, most = 0, turn = 0, n = 0; while ((H.shown[0] < R.deep || (i === 1 && H.dry < 0.89)) && n++ < 60) { t.sim.frame({}); most = Math.max(most, H.shown[0] - was); turn = Math.max(turn, H.dry - dry); was = H.shown[0]; dry = H.dry; }
    assert.ok(n >= 6 && n <= 10, `round ${i}: ${n} frames`); assert.ok(most <= R.deep / 6, `round ${i}: ${most} of ${R.deep} in one frame`); assert.ok(turn < 0.2, `round ${i}: ${turn}`);
  }
  const t = there(), H = roomIn(t); t.sim.p.x = R.x - HALF; H.it.depth.fill(1, 0, 2); t.sim.frame({}); assert.equal(H.shown[0], 1);
});
test('through: he looks at Pokey, and for a second and a half nothing else happens', () => {
  const t = there(), H = roomIn(t); H.gives(); let s = 0; while (!H.log.some((q) => q.what === 'grows shut') && s < 5) { t.sim.frame({}); s += DT; } assert.ok(s >= 1.5 && s < 2.2, `${s}`); run(t, 1.6); assert.ok(H.it.done); assert.ok(H.it.depth.every((d) => d === 0)); assert.ok(t.sim.p.x <= R.x - HALF + 2, 'and it has put him out');
});
test('NO DEAD END: from wherever he is, whatever is bitten, whoever has just been struck or has lost a life never has 15 s in which nothing he does brings him nearer (a bite that takes, the arm coming, the way standing open), and what is bitten stays', () => {
  const NEARER = /^(bite|root|arm|the way is open|his arm|it hangs|only a stump|withers|through)/; // (not a nibble of round two's hedge: that grows again)
  for (const from of [0, 1, 2]) for (const x of [R.roots[0] + 24, R.x - 60, R.x - 23]) for (const life of [false, true]) {
    const t = there(from), H = roomIn(t), host = (t.sim.e as unknown as { pieceHost: PieceHost }).pieceHost; t.sim.p.x = from === 2 ? 540 + (x - R.roots[0]) : x; if (from < 1) { H.it.depth[2] = 5; H.it.depth[3] = 5; H.it.inARow = 3; } if (from === 1) { H.way.done = 2; H.way.bitten = 1; } if (life) { const was = JSON.stringify(H.it.depth); t.q.respawn(host); if (from < 1) assert.equal(JSON.stringify(H.it.depth), was); if (from === 1) assert.equal(H.way.done, 2); }
    const cast = GUARDIANS.thornbark; let s = 0, quiet = 0, worst = 0, seen = H.log.length; for (; s < 240 && t.q.g.i === from && !['seam', 'end'].includes(t.q.g.part); s += DT) { quiet += DT; for (seen = Math.min(seen, H.log.length); seen < H.log.length; seen++) if (NEARER.test(H.log[seen].what)) quiet = 0; worst = Math.max(worst, quiet); const p = t.sim.p, d = cast.knows!(t.q.g, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: true, pushes: 0 }); t.sim.frame({ ...(d.goes ? (d.goes > 0 ? { right: true } : { left: true }) : {}), ...(d.punch && Math.round(s * 30) % 10 === 0 ? { punch: true } : {}) }); }
    if (process.env.SAY) console.log(from + 1, x, life, `through in ${s.toFixed(0)} s, longest without a step nearer ${worst.toFixed(1)} s`);
    assert.ok(worst < 15, `round ${from + 1} from ${x}${life ? ', a life lost' : ''}: ${worst.toFixed(1)} s with nothing nearer`); assert.ok(s < 240, `round ${from + 1} from ${x}: never through`);
  }
});
test('and he who has understood nothing yet, walks up to it and only bites, or bites with right held, is never 15 s without the arm or a bite that takes', () => {
  for (const from of [0, 1, 2]) for (const right of [false, true]) {
    const t = there(from), H = roomIn(t); let quiet = 0, worst = 0, seen = H.log.length;
    for (let i = 0; i < 30 * 60 && t.q.g.i === from && t.q.g.part === 'plays'; i++) { const p = t.sim.p, at = from === 0 ? H.it.near(p.x, p.y, p.facing) : p.x > R.x - 50 || from === 2; t.sim.frame({ ...(right || !at ? { right: true } : {}), ...(i % 10 === 0 ? { punch: true } : {}) }); quiet += DT; for (seen = Math.min(seen, H.log.length); seen < H.log.length; seen++) if (/^(bite|root|arm|the way is open|his arm|it hangs|withers|through)/.test(H.log[seen].what)) quiet = 0; worst = Math.max(worst, quiet); }
    if (process.env.SAY) console.log(`round ${from + 1}, right ${right}: ${worst.toFixed(1)} s`); assert.ok(worst < 15, `round ${from + 1}: ${worst.toFixed(1)} s`);
  }
});
const says = (t: Sim, text: string) => [...(t.q.g as unknown as { said: Set<string> }).said].includes(text);
test('SCOUT-W7: right under his arm, a step too far off to bite, he taps where he stands, and Pokey takes the step', () => {
  const t = there(2), H = roomIn(t); for (let i = 0; i < 30 * 12 && H.lash.mood !== 'stuck'; i++) t.sim.frame({}); assert.equal(H.lash.mood, 'stuck'); t.sim.p.x = 755; t.sim.p.facing = 1; let n = 0; for (let i = 0; i < 30 * 3 && !H.lash.n; i++) { if (i % 8 === 0) { t.sim.frame({ punch: true }); n++; } else t.sim.frame({}); } assert.equal(H.lash.n, 1); assert.ok(n <= 6, `${n} taps`);
});
test('SCOUT-W7: a thumb that is still at the stump does not pull the last thorn from far off before he has spoken; near the paw it does at once', () => {
  const pulls = (x: number, tapping: number) => { const t = there(2), H = roomIn(t); H.lash.n = 6; H.lash.mood = 'paw'; t.sim.p.x = x; run(t, 0.05); for (let i = 0; i < 30 * 20; i++) { t.sim.frame(i % tapping === 0 ? { punch: true } : {}); if (H.pull >= 0 || H.pulling) return H.pawed; } return 99; };
  const far = SITS - 196 - 150; assert.ok(pulls(far, 6) >= 2.8); assert.ok(pulls(far, 20) >= 2.8); assert.ok(pulls(far, 6) < 13); assert.ok(pulls(SITS - 196 - 50, 6) < 1.4);
});
test('the stump: he says it only to who does not bite; and what is on the glass goes as his paw begins to move (GuardTell.hush)', () => {
  const line = "The last bit! I'll eat it up!", stump = () => { const t = there(2), H = roomIn(t); t.sim.p.x = SITS - 110; run(t, 6); H.lash.n = 8; H.lash.bites = 0; H.carry = null; H.lash.mood = 'last'; H.lash.t = 0; t.sim.p.x = 545; t.sim.p.facing = -1; return { t, H }; };
  const a = stump(); for (let i = 0; i < 60 && a.H.lash.mood === 'last'; i++) a.t.sim.frame(i % 8 === 0 ? { punch: true } : {}); assert.equal(a.H.lash.mood, 'paw'); assert.ok(!says(a.t, line));
  const b = stump(); run(b.t, 2); assert.ok(says(b.t, line)); assert.equal(b.t.q.g.word?.word.text, line); for (let i = 0; i < 60 && b.H.lash.mood === 'last'; i++) b.t.sim.frame(i % 8 === 0 ? { punch: true } : {}); b.t.sim.frame({}); b.t.sim.frame({}); assert.notEqual(b.t.q.g.word?.word.text, line); run(b.t, 0.5); assert.equal(b.t.q.g.word?.word.text, 'One is left. In my paw.');
});
test('THE LIGHT IS TRUE (SCOUT-W7, the lead, 12-29): px by px through light and shadow, rounds one and two, both settings: whoever stands in it whole is never struck, nobody is struck whom the claws do not touch, and they stop where the shadow does', () => {
  const SEEN = 19, light = safeLight({ row: THORNBARK_ROOM });
  for (const easy of [false, true]) for (const deep of [1, 2, 3, 5, 0]) for (let x = R.roots[0] + 12; x < R.x + 30; x++) {
    const w = deep ? new ThornHedge(R, easy) : new ThornWay(R, easy); if (deep) { (w as ThornHedge).depth[0] = (w as ThornHedge).depth[1] = deep; (w as ThornHedge).bites = deep * 2; } (w as unknown as { mood: string }).mood = 'red'; (w as unknown as { hole: number[] }).hole ??= [0, 1]; if (deep) (w as unknown as { hole: number[] }).hole = [0, 1];
    let hit = false, tip = Infinity, at = 0; for (let i = 0; i < 30 * 5 && !hit && w.mood !== 'back'; i++) { w.step(DT); const a = w.arm(); if (a) tip = Math.min(tip, a.x0); if (w.strikes(x, R.floor, ROOM.touch, ROOM.high)) { hit = true; at = a!.x0; } }
    const say = `${deep ? `round one, ${deep} deep` : 'round two'}${easy ? ', Easy' : ''}, at ${x}`; if (x + SEEN <= light.x1) assert.ok(!hit, `${say}: struck in the light`); if (hit) assert.ok(at < x + SEEN - 4, `${say}: struck, the claws only at ${at.toFixed(0)}`); if (!hit) assert.ok(Math.abs(tip - w.sweep().x0) < 0.5 && tip >= x + ROOM.touch - 0.5, `${say}: not struck by claws at ${tip.toFixed(0)}, their shadow ends at ${w.sweep().x0.toFixed(0)}`);
  }
});
test('ONE TOUCH, ONE BITE: a finger that slips as it lands and lifts bites once, not twice (the round knows it itself: guardianPiece thumbs leaves it alone)', () => {
  const t = there(), H = roomIn(t), f = finger(t); t.glass(false); run(t, 0.3); const n = H.it.bites; t.glass(true); f.down(); t.sim.frame({}); f.slides(); for (let i = 0; i < 4; i++) t.sim.frame({}); t.glass(false); for (let i = 0; i < 24; i++) t.sim.frame({}); assert.equal(H.it.bites - n, 1);
});
test('who only holds right in round two hears what to do again, and not only once (GuardianRow.helpAgain; the lead, 12-29)', () => {
  const t = there(1), line = "Right behind his arm: in I go!"; let times = 0, was = false; for (let i = 0; i < 30 * 45; i++) { t.glass(true); t.sim.p.hp = 5; t.sim.frame({ right: true }); const now = t.q.g.word?.word.text === line; if (now && !was) { times++; const w = roomIn(t).way; assert.ok(w.way || w.mood === 'red' || w.mood === 'out', `said while ${w.mood}: there is no way in`); } was = now; } assert.ok(times >= 2 && times <= 3, `${times} times`);
});
test('who stands back in round two and is never struck hears it too: a way that opens and shuts without him is no step on (found in the real game, 12-30)', () => {
  const t = there(1), line = "Right behind his arm: in I go!"; let at = -1, ways = 0, was = false; for (let i = 0; i < 30 * 30 && at < 0; i++) { t.glass(i % 14 < 2); t.sim.p.x = 483; t.sim.p.vx = 0; t.sim.frame({}); const w = roomIn(t).way.way; if (w && !was) ways++; was = w; if (t.q.g.word?.word.text === line) at = i / 30; }
  assert.equal(t.q.g.count[1].misses, 0); assert.ok(ways >= 1, 'no way opened'); assert.ok(at > 10 && at < 26, `at ${at} s`);
});
test('DIRECT-65: the hole is deeper than his bite reaches, and he taps where he stood: he takes the step himself', () => {
  const t = there(), H = roomIn(t); t.glass(true); H.it.depth[0] = H.it.depth[1] = 3; t.sim.p.x = R.x - 28; t.sim.p.facing = 1; const n = H.it.bites; for (let i = 0; i < 30; i++) t.sim.frame(i % 10 === 0 ? { punch: true } : {}); assert.ok(H.it.bites > n, `still at ${t.sim.p.x.toFixed(0)}`);
});
test('DIRECT-65: drawn back, his arm never comes out behind him: it is drawn no farther right than under his body', () => {
  const t = there(); assert.ok(armEnds(roomIn(t)) <= SITS + 40); const art = readFileSync(new URL('./thornbarkArt.ts', import.meta.url), 'utf8'), arm = art.slice(art.indexOf('function arm(')); const clip = arm.indexOf('c.rect(a.x0 - 40, y - 200, ends - a.x0 + 40, 400); c.clip();'), drawn = arm.indexOf("put(c, 'arm'"); assert.ok(clip > 0 && clip < drawn);
});
test('thrown back to the roots and biting the air: an eye opens after 6 s, and after 12 s he thinks of the hedge', () => {
  const t = there(0), H = roomIn(t), line = "That hedge looks tasty. One nibble?"; t.sim.p.x = R.roots[0] + 40; for (let i = 0; i < 30 * 11; i++) t.sim.frame(i % 9 === 0 ? { punch: true } : {}); assert.ok(H.stands > 6, `${H.stands}`); assert.ok(!says(t, line)); for (let i = 0; i < 60; i++) t.sim.frame({}); assert.ok(says(t, line));
});
test('he stands at the root in the open way and does not bite: he thinks of it, once', () => {
  const t = there(1), H = roomIn(t); for (let i = 0; i < 30 * 12 && H.way.mood !== 'back'; i++) t.sim.frame(H.way.mood === 'red' || H.way.mood === 'out' ? { left: t.sim.p.x > R.roots[0] + 60 } : {}); assert.ok(H.way.way); for (let i = 0; i < 75; i++) t.sim.frame({ right: true }); assert.ok(says(t, "I'll bite the root!"));
});
test('every danger is to be seen 0.9 s before it comes, on both settings', () => { assert.ok(HEDGE.red >= 0.9 && HEDGE.redEasy >= 0.9); assert.ok(LASH.red - LASH.lands >= 0.9 && LASH.second >= 0.9); assert.ok(WAY.red >= 0.9); });
test('the shadow lies there its full length 0.9 s and more before the arm or the thorn comes, and longer on Easy (the lead, 12-29)', () => {
  for (const [n, e] of [[HEDGE.red, HEDGE.redEasy], [WAY.red, WAY.redEasy], [LASH.red, LASH.redEasy], [LASH.second, LASH.secondEasy]] as const) { assert.ok(n - SHADOW_RUNS >= 1, `${n}`); assert.ok(e > n); }
});
test('Pokey thinks eight words at the most', () => { for (const w of THORNBARK_ROW.words) if (w.who) assert.ok(w.text.split(' ').length <= 8, w.text); });
test('Easy gives it to who gets nowhere, and the end comes', () => {
  const r = guardianPlay(HEDGE_TOY, thornbarkLayout, 'easy', { late: 0.1, only: { goes: 1, punch: true } }, { most: 260 }); assert.ok(r.won); assert.ok(r.rounds[0].given); assert.ok(roomOf(r.q.g).log.some((q) => q.what === 'plop'));
});
/** THE BLIND THUMB (12-29's page): right held for ever, a tap or a pull every 1.5 to 4 s; and one that taps as fast as it can */
test('a blind thumb never reaches the end on Normal: not past round two nor three whatever it does, and by taps alone not past round one', () => {
  for (const [every, pull, from] of [[0.17, 0, 0], [0.17, 0, 1], [1.5, 0, 1], [3, 0, 1], [2, 1.5, 1], [2, 2.5, 1], [3, 4, 1], [1.5, 0, 0], [2, 0, 0], [3, 0, 0], [4, 0, 0], [0.3, 1.5, 2], [0.3, 4, 2], [2, 2.5, 2]] as const) {
    const t = guardianToy(HEDGE_TOY, thornbarkLayout, 'normal'), g = t.q.g; if (from) t.q.resume((t.sim.e as unknown as { pieceHost: PieceHost }).pieceHost, [from]); let hold = 0;
    for (let n = 0; n < 30 * 90; n++) { if (pull && n % Math.round(pull * 30) === 0) hold = 6; t.glass(true); t.sim.frame({ right: true, ...(n % Math.max(5, Math.round(every * 30)) === 0 ? { punch: true } : {}), ...(hold > 0 ? { jump: true, ...(hold === 6 ? { press: true, up: true } : {}) } : {}) }); hold--; }
    assert.equal(g.i, from, `every ${every} s, a pull every ${pull} s`); assert.equal(g.part, 'plays');
  }
});
test('IT CREAKS BEFORE IT TEARS LOOSE (DIRECT-63, 12-30): a whole second, one thorn or a pair, on both settings; and not where it is bitten in time', () => {
  for (const easy of [false, true]) for (const n of [0, THORNBARK_ROOM.lash.pairs]) { const l = new ThornLash(THORNBARK_ROOM.lash, easy); l.n = n; let creaks = -1, loose = -1, t = 0; for (; t < 20 && loose < 0; t += DT) { const e = l.step(DT); if (e === 'creaks') { assert.equal(creaks, -1); creaks = t; } if (e === 'loose') loose = t; } assert.ok(creaks > 0 && Math.abs(loose - creaks - LASH.creaks) < 0.05, `${easy} ${n}: ${creaks} ${loose}`); }
  const l = new ThornLash(THORNBARK_ROOM.lash); while (l.mood !== 'stuck') l.step(DT); for (let i = 0; i < LASH.bites; i++) { assert.ok(l.bite(l.at + 30, F0, -1)); for (let k = 0; k < 6; k++) assert.notEqual(l.step(DT), 'creaks'); } for (let k = 0; k < 30; k++) assert.notEqual(l.step(DT), 'creaks');
});
test('two of his six hands come down nearer to him, so who stands where he bit last is struck twice, and only the first is free (the lead and DIRECT-63, 12-30)', () => {
  const h = THORNBARK_ROOM.lash.hands, near = h.filter((x, i) => i > THORNBARK_ROOM.lash.pairs - 1 && x - h[i - 1] > LASH.past); assert.equal(near.length, 2);
});
