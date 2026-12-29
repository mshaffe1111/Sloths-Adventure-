/** S-1, THORNBARK (thornHedge.ts, thornLash.ts, thornbarkRoom.ts, direct/thornHedgeHarness.ts; W8-PITCH-2): the two rules alone, then all of it on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { HEDGE_ROW as R, HEDGE_TOY, roomOf, THORNBARK_ROOM, THORNBARK_ROW, thornbarkLayout } from './direct/thornHedgeHarness.ts';
import { guardianFaults, GUARDIANS } from './guardian.ts';
import { GUARD_HANDS, guardianPlay, guardianToy } from './guardianPlay.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { HEDGE, ThornHedge } from './thornHedge.ts';
import { LASH, ThornLash } from './thornLash.ts';

const DT = 1 / 30, HALF = 22, HIGH = 48, V = 285 * DT;
const at = (h: ThornHedge, y = R.floor) => Math.min(h.stop(y, HALF), R.x + R.deep * R.bite[0]);
const steps = (h: ThornHedge, s: number) => { for (let t = 0; t < s; t += DT) h.step(DT); };
/** a hand that bites every `every` s, and goes to the roots as the eyes go red (`late` s after), or never; struck, he is carried there */
function play(o: { every: number; late: number; easy?: boolean; round?: 1 | 2 }) {
  const h = new ThornHedge(R, o.easy, o.round ?? 1); let x = o.round === 2 ? R.roots[1] - 34 : R.x - HALF, t = 0, next = 0, hits = 0;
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
  for (const round of [1, 2] as const) for (const late of [0.1, 0.3, 0.5]) { const p = play({ every: 0.3, late, round }); assert.equal(p.hits, 0, `round ${round}, late ${late}`); assert.ok(p.h.through); }
  const h = new ThornHedge(R); h.depth.fill(2, 0, 2); const a = h.redFor; h.depth.fill(6, 0, 2); assert.ok(h.redFor - a >= (4 * R.bite[0]) / 285 - 0.02);
});
test('who taps as fast as he can does not keep the eyes from going red', () => { const h = new ThornHedge(R); let t = 0; while (h.mood === 'still' && t < 3) { h.bite(at(h), R.floor, 1); h.step(DT); t += DT; } assert.equal(h.mood, 'red'); assert.ok(h.bites <= HEDGE.wakes + 1); });
test('who never leaves never gets through: struck again and again, the hole closes by all he had bitten', () => {
  for (const every of [0.17, 0.26, 0.5]) for (const round of [1, 2] as const) { const p = play({ every, late: 99, round }); assert.ok(!p.h.through, `every ${every}, round ${round}: through in ${p.t.toFixed(0)} s`); assert.ok(p.hits > 10); }
});
test('struck once, one bite is lost; an arm that finds nobody, and it begins again at one', () => {
  const h = new ThornHedge(R); const four = () => { for (let i = 0; i < 4; i++) { h.bite(at(h), R.floor, 1); h.step(0.2); } while (h.mood !== 'out') h.step(DT); }, sum = () => h.depth.reduce((a, b) => a + b, 0), done = () => { while (h.mood !== 'still') h.step(DT); steps(h, 0.6); };
  four(); h.hit(); done(); assert.equal(sum(), 3); four(); h.hit(); done(); assert.equal(sum(), 5); four(); done(); assert.equal(sum(), 9); four(); h.hit(); done(); assert.equal(sum(), 12);
});
test('a hop does not save him: the arm is as high as his hole', () => {
  const h = new ThornHedge(R); while (h.mood === 'still') { h.bite(at(h), R.floor, 1); h.step(0.2); } while (h.mood !== 'out') h.step(DT); h.step(0.1); const s = h.sweep(); assert.ok(s.y1 - s.y0 >= 2 * R.bite[1] - 8); assert.ok(h.strikes(R.x - 30, R.floor - 70, HALF, HIGH)); assert.ok(h.strikes(R.x - 30, R.floor, HALF, HIGH));
});
test('the arm comes out where he has bitten: high through a high hole, and he may stand and eat under it', () => {
  const h = new ThornHedge(R, false, 2), high = R.floor - 3 * R.bite[1]; while (h.mood === 'still') { h.bite(at(h, high), high, 1); h.step(0.2); }
  assert.equal(h.bite(at(h, high), high, 1), null, 'not in its own hole'); assert.ok(h.bite(at(h), R.floor, 1)); while (h.mood === 'red') h.step(DT); h.step(0.1);
  assert.ok(!h.strikes(R.x - 40, R.floor, HALF, HIGH)); assert.ok(h.strikes(R.x - 40, high, HALF, HIGH));
});
test('the red light shows to the px what the arm will sweep, and never the roots', () => {
  const h = new ThornHedge(R); for (let i = 0; i < 2000 && !h.through; i++) { h.bite(at(h), R.floor, 1); h.step(DT); if (h.mood === 'red' || h.mood === 'out') { const s = h.sweep(), a = h.arm(); assert.ok(s.x0 > R.roots[1]); if (a) assert.ok(a.x0 >= s.x0 - 1e-6 && a.y0 === s.y0 && a.y1 === s.y1); } } assert.ok(h.through);
});
test('round two: only the hole the arm came through closes, each time by less, and at last not at all', () => {
  const h = new ThornHedge(R, false, 2), high = R.floor - 4 * R.bite[1]; h.bite(at(h), R.floor, 1); h.step(0.2); for (let i = 0; i < 3; i++) { h.bite(at(h, high), high, 1); h.step(0.2); }
  const low = h.depth[0] + h.depth[1]; while (h.mood !== 'back') h.step(DT); while (h.mood === 'back') h.step(DT); assert.equal(h.depth[0] + h.depth[1], low, 'the low one stays'); assert.equal(h.depth[4] + h.depth[5], 0, 'the high one is shut'); assert.equal(h.tired, 1);
  for (let i = 1; i < HEDGE.shuts.length; i++) assert.ok(HEDGE.shuts[i] <= HEDGE.shuts[i - 1]);
});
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

test('a pair: while the first hangs the light runs again, and the second takes who stays before the arm; then four bites; and the stump at the end is six, with no light', () => {
  const l = new ThornLash(THORNBARK_ROOM.lash), F = l.row.floor; l.n = l.row.pairs; while (l.mood !== 'stuck') l.step(DT); while (l.two === 'no') l.step(DT); assert.ok(l.secondFor >= 1.5); let hit = false; const b = l.at - 60; while (l.two === 'light') { l.step(DT); hit ||= l.strikes(b, F, HALF); assert.ok(!l.strikes(l.at + 30, F, HALF)); } assert.ok(hit); assert.equal(l.two, 'there');
  for (let i = 0; i < 4; i++) { assert.equal(l.mood, 'stuck'); assert.ok(l.bite(l.at + 30, F, -1)); steps2(l, 0.2); } steps2(l, 0.3); assert.equal(l.n, l.row.pairs + 1);
  l.n = l.row.hands.length; l.mood = 'back'; steps2(l, 0.6); assert.equal(l.mood as string, 'last'); for (let i = 0; i < LASH.last; i++) { assert.equal(l.bite(l.row.from + 40, F, 1), null); assert.ok(l.bite(l.row.from + 40, F, -1)); steps2(l, 0.2); assert.ok(!l.strikes(l.row.from + 40, F, HALF)); } steps2(l, 0.3); assert.equal(l.mood as string, 'done');
});

// ON THE REAL ENGINE
test('the row has no faults', () => assert.deepEqual(guardianFaults(THORNBARK_ROW), []));
test('three people set him free on both settings, and Easy takes no heart', () => {
  for (const s of ['normal', 'easy'] as const) for (const w of ['knows it', 'ordinary', 'child'] as const) for (let seed = 1; seed <= 4; seed++) {
    const r = guardianPlay(HEDGE_TOY, thornbarkLayout, s, { ...GUARD_HANDS[w], seed }), hearts = r.rounds.reduce((n, c) => n + c.hearts, 0); if (process.env.SAY) console.log(s, w, seed, r.won, `${r.t.toFixed(0)} s, hp ${r.hp}`, r.rounds.map((c) => `${c.t.toFixed(0)}s ${c.misses}m ${c.hearts}h ${c.lives}l${c.given ? ' given' : ''}`).join(' | '), r.words.length);
    assert.ok(r.won, `${s} ${w} ${seed}`); if (s === 'easy') assert.equal(hearts, 0); if (w === 'knows it') assert.equal(hearts, 0);
  }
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
  const t = there(), H = roomIn(t); H.it.depth.fill(2, 0, 2); t.sim.p.x = 592; const x = t.sim.p.x; t.sim.p.facing = -1; t.sim.frame({ punch: true }); run(t, 0.7); assert.ok(t.sim.p.x > x + 8, `he has stepped in: ${x} ${t.sim.p.x}`); assert.equal(H.it.bites, 1);
});
test('struck, he is carried to the old roots, tumbling, and is safe there; the first time it costs nothing', () => {
  const t = there(), H = roomIn(t); let c = 0; for (let i = 0; i < 30 * 8 && !H.carry; i++) t.sim.frame(i % 9 ? { right: true } : { right: true, punch: true }); assert.ok(H.carry); while (H.carry && c++ < 30) t.sim.frame({ right: true }); assert.ok(c >= 8 && c <= 16); assert.ok(t.sim.p.x < R.roots[1] - 10, `at ${t.sim.p.x}`); assert.equal(t.sim.p.hp, 5); assert.equal(t.q.g.count[0].misses, 1);
});
test('through: he looks at Pokey, and for a second and a half nothing else happens', () => {
  const t = there(), H = roomIn(t); H.gives(); let s = 0; while (!H.log.some((q) => q.what === 'grows shut') && s < 5) { t.sim.frame({}); s += DT; } assert.ok(s >= 1.5 && s < 2.2, `${s}`); run(t, 1.6); assert.equal(H.it.round, 2); assert.ok(H.it.depth.every((d) => d === 0)); assert.ok(t.sim.p.x <= R.x - HALF + 2, 'and it has put him out');
});
test('NO DEAD END: from wherever he is, whatever is bitten, whoever has just been struck or has lost a life is through his round in the end; and what is bitten stays', () => {
  for (const from of [0, 1, 2]) for (const x of [R.roots[0] + 24, R.x - 60, R.x - 23]) for (const life of [false, true]) {
    const t = there(from), H = roomIn(t), host = (t.sim.e as unknown as { pieceHost: PieceHost }).pieceHost; t.sim.p.x = from === 2 ? 540 + (x - R.roots[0]) : x; if (from < 2) { H.it.depth[2] = 5; H.it.depth[3] = 5; H.it.inARow = 3; } if (life) { const was = JSON.stringify(H.it.depth); t.q.respawn(host); if (from < 2) assert.equal(JSON.stringify(H.it.depth), was); }
    const cast = GUARDIANS.thornbark; let s = 0; for (; s < 90 && t.q.g.i === from && !['seam', 'end'].includes(t.q.g.part); s += DT) { const p = t.sim.p, d = cast.knows!(t.q.g, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: true, pushes: 0 }); t.sim.frame({ ...(d.goes ? (d.goes > 0 ? { right: true } : { left: true }) : {}), ...(d.punch && Math.round(s * 30) % 10 === 0 ? { punch: true } : {}) }); }
    assert.ok(s < 90, `round ${from + 1} from ${x}${life ? ', a life lost' : ''}`);
  }
});
test('every danger is to be seen 0.9 s before it comes, on both settings', () => { assert.ok(HEDGE.red >= 0.9 && HEDGE.redEasy >= 0.9); assert.ok(LASH.red - LASH.lands >= 0.9 && LASH.second >= 0.9); });
test('Dot says eight words at the most', () => { for (const w of THORNBARK_ROW.words) if (w.who === 'Dot') assert.ok(w.text.split(' ').length <= 8, w.text); });
test('Easy gives it to who gets nowhere, and the end comes', () => {
  const r = guardianPlay(HEDGE_TOY, thornbarkLayout, 'easy', { late: 0.1, only: { goes: 1, punch: true } }, { most: 260 }); assert.ok(r.won); assert.ok(r.rounds[0].given); assert.ok(roomOf(r.q.g).log.some((q) => q.what === 'plop'));
});
/** THE BLIND THUMB (12-29's page): right held for ever, a tap or a pull every 1.5 to 4 s; and one that taps as fast as it can */
test('a blind thumb never reaches the end on Normal: not past round three whatever it does, and by taps alone not past round one', () => {
  for (const [every, pull, from] of [[0.17, 0, 0], [1.5, 0, 0], [2, 0, 0], [3, 0, 0], [4, 0, 0], [0.3, 1.5, 2], [0.3, 4, 2], [2, 2.5, 2]] as const) {
    const t = guardianToy(HEDGE_TOY, thornbarkLayout, 'normal'), g = t.q.g; if (from) t.q.resume((t.sim.e as unknown as { pieceHost: PieceHost }).pieceHost, [from]); let hold = 0;
    for (let n = 0; n < 30 * 90; n++) { if (pull && n % Math.round(pull * 30) === 0) hold = 6; t.glass(true); t.sim.frame({ right: true, ...(n % Math.max(5, Math.round(every * 30)) === 0 ? { punch: true } : {}), ...(hold > 0 ? { jump: true, ...(hold === 6 ? { press: true, up: true } : {}) } : {}) }); hold--; }
    assert.equal(g.i, from, `every ${every} s, a pull every ${pull} s`); assert.equal(g.part, 'plays');
  }
});
