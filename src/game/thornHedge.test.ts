/** S-1, THORNBARK (thornHedge.ts, thornLash.ts, thornbarkRoom.ts, direct/thornHedgeHarness.ts; W8-PITCH-2): the two rules alone, then all of it on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { HEDGE_ROW as R, HEDGE_TOY, roomOf, THORNBARK_ROOM, THORNBARK_ROW, thornbarkLayout } from './direct/thornHedgeHarness.ts';
import { guardianFaults, type GuardDoes } from './guardian.ts';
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
/** thumbs that look at nothing */
const BLIND: Record<string, (t: number, k: number) => GuardDoes & { hop?: boolean }> = {
  'right, tapping': () => ({ goes: 1, punch: true }), 'left, tapping': () => ({ goes: -1, punch: true }), 'only tapping': () => ({ punch: true }), 'right, hopping, tapping': (t) => ({ goes: 1, punch: true, hop: t % 0.8 < DT }), 'to and fro, a second each': (t) => ({ goes: t % 2 < 1 ? 1 : -1, punch: true }),
  'to and fro, three seconds and one': (t) => ({ goes: t % 4 < 3 ? 1 : -1, punch: true }), 'anything': (t, k) => { const q = Math.floor(t / 0.7), r = Math.abs(Math.sin(q * 12.9898 + k * 78.233) * 43758.5) % 1; return { goes: r < 0.45 ? 1 : r < 0.8 ? -1 : 0, punch: true, hop: r > 0.7 && t % 0.7 < DT }; },
};
export function blind(name: string, from: number, seed = 1, most = 180) {
  const { sim, q, glass } = guardianToy(HEDGE_TOY, thornbarkLayout, 'normal'), g = q.g; if (from) q.resume((sim.e as unknown as { pieceHost: PieceHost }).pieceHost, [from]); let t = 0, hold = 0;
  for (; t < most && g.i === from && g.part !== 'seam' && g.part !== 'end' && g.part !== 'over'; t += DT) { const d = BLIND[name](t, seed); if (d.hop) hold = 6; const n = Math.round(t * 30); glass(true); sim.frame({ ...(d.goes ? (d.goes > 0 ? { right: true } : { left: true }) : {}), ...(d.punch && !(n % 9) ? { punch: true } : {}), ...(hold > 0 ? { jump: true, ...(hold === 6 ? { press: true, up: true } : {}) } : {}) }); hold--; }
  return { won: t < most, t, c: g.count[from], H: roomOf(g) };
}
test('a thumb that looks at nothing never wins a round on Normal, in three minutes of each', () => {
  for (const name of Object.keys(BLIND)) for (const from of [0, 1, 2]) for (const seed of name === 'anything' ? [1, 2, 3] : [1]) { const r = blind(name, from, seed); if (process.env.SAY) console.log(name, 'round', from + 1, seed, r.won ? `WON ${r.t.toFixed(0)} s` : 'no', `${r.c.misses}m ${r.c.hearts}h ${r.c.lives}l`); if (!process.env.SAY) assert.ok(!r.won, `${name}, round ${from + 1}: won in ${r.t.toFixed(0)} s`); }
});
