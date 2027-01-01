/**
 * EVERY GUARDIAN IS FAIR (ENG-W5H, for the lead, 12-30): what the old fights' own tests promised (bossFair, bossReach) and nothing held any more. Asked of every level with a guardian of the shared frame
 * (guardian.ts), in the REAL level, on the real engine with its own camera, upright and sideways:
 *   1. IN THE PICTURE   what announces a blow, and what one needs to get out of its way, are to be seen;
 *   2. A LATE HAND      0.23 s late, wins, both settings: every round played, none given;
 *   3. THE WARNING      0.6 s or more, SEEN, before each single heart, in every round (or the round says that it costs none, and then it never does);
 *   4. BOTH ENDS        from either end of the room every round can still be won;
 *   5. NEVER FOR EVER   hands that do not play (he stands, he stands at a wall, he runs to and fro, he only taps): never 20 s without a warning, a strike or a word of Dot's (or Pokey's
 *                       own, where he is alone); and on Easy the round is given at last. On Normal it waits, and nobody is punished for standing (the lead, 12-30, after two endless rounds a cold reader found).
 * (Who does one thing for ever: guardianStubborn.test.ts.) A level is found by its piece; nobody writes it on a list. But each cast says (SIGNS, guardianAsk.ts) what its sign is, and where: `winds` says only that nothing costs a heart yet, and for some that is nearly always.
 * A red here is the guardian's to cure, never this file's.   npx tsx --test src/game/guardianFair.test.ts   (FAIR=1-10,3-10: these alone; SAY=1: the numbers)
 */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type R, SIGNS, ONLY, IDS, type View, real, type Game, type Set2, on, HANDS, type Read, watch, SAY, share, SHOWN, EMPTY, WARNED, LATE, ENDS } from './guardianAsk.ts';
import { guardianPlay } from './guardianPlay.ts';
import type { Pad } from './realPlay.ts';

/** what is wrong with the pictures and the warnings of one round, in plain words */
function faultsOf(id: string, round: number, view: View, cast: string, reads: ReadonlyArray<readonly [string, Read]>): string[] {
  const out: string[] = [], where = `${id} round ${round + 1} ${view}`, sum = (k: 'signs' | 'shown' | 'needs' | 'needsShown' | 'him' | 'steps') => reads.reduce((a, [, r]) => a + r[k], 0), hearts = reads.flatMap(([, r]) => r.hearts), none = !!SIGNS[cast].costless?.includes(round);
  if (!reads.some(([, r]) => r.reached)) return [`${where}: nobody ever got to play it`];
  if (!none && !sum('signs')) out.push(`${where}: nothing was ever announced`);
  if (share(sum('shown'), sum('signs')) < SHOWN) out.push(`${where}: what announces it is in the picture for ${(100 * share(sum('shown'), sum('signs'))).toFixed(0)} % of its time (${reads.filter(([, r]) => r.signs && r.shown < r.signs).map(([h, r]) => `${h} ${(100 * share(r.shown, r.signs)).toFixed(0)} %`).join(', ')})`);
  if (share(sum('needsShown'), sum('needs')) < SHOWN) out.push(`${where}: what one needs to get out of it is in the picture for ${(100 * share(sum('needsShown'), sum('needs'))).toFixed(0)} %`);
  if (share(sum('him'), sum('steps')) < SHOWN) out.push(`${where}: Pokey himself is in the picture for ${(100 * share(sum('him'), sum('steps'))).toFixed(0)} %`);
  if (none && hearts.length) out.push(`${where}: it says that it costs none, and it cost ${hearts.length}`); if (!none && !hearts.length) out.push(`${where}: no hand ever lost a heart there, so nothing is known of its warning: it says \`costless\`, or it needs a hand that is hurt`);
  for (const h of hearts) if (h.seen < WARNED) out.push(`${where}, ${h.hand}, at ${h.t.toFixed(1)} s: a heart ${h.seen < 0 ? 'that nothing announced' : `after ${h.seen.toFixed(2)} s of warning (${h.key})`}`);
  SAY(`${where}: sign ${(100 * share(sum('shown'), sum('signs'))).toFixed(0)} % of ${(sum('signs') / 30).toFixed(0)} s, needs ${(100 * share(sum('needsShown'), sum('needs'))).toFixed(0)} %, hearts ${hearts.length}${hearts.length ? `, the shortest warning ${Math.min(...hearts.map((h) => h.seen)).toFixed(2)} s` : ''}`);
  return out;
}

test('there is at least one, and each cast says here what its sign is (SIGNS)', () => {
  assert.ok(ONLY || IDS.length > 0, 'no level with a guardian on the base'); for (const id of IDS) { const c = real(id).q.g.row.cast; assert.ok(SIGNS[c], `${id}: SIGNS has no '${c}': say what announces his blow, and where it is to be seen`); }
});
for (const id of IDS) {
  const cast = real(id).q.g.row.cast; if (!SIGNS[cast]) continue;
  for (const view of ['upright', 'sideways'] as const) test(`${id} ${view}: IN THE PICTURE, and THE WARNING: his sign and what one needs are seen, and 0.6 s of it before each single heart, in every round`, () => {
    assert.deepEqual([0, 1, 2].flatMap((round) => faultsOf(id, round, view, cast, Object.keys(HANDS).map((h) => [h, watch(id, round, view, h)] as const))), []);
  });
  for (const set of ['normal', 'easy'] as const) test(`${id} ${set}: A LATE HAND wins the real level: 0.23 s late, three rounds played and none given`, () => on(set, id, () => {
    for (const seed of [1, 2, 3]) { const r = guardianPlay(id, null as never, set, { late: LATE, wobble: 0.04, seed }, { most: 300, on: real(id) }); SAY(`${id} ${set} ${seed}: ${r.won} in ${r.t.toFixed(0)} s, hearts ${r.rounds.map((c) => c.hearts).join(' ')}`); assert.ok(r.won && !r.sim.died, `seed ${seed}: round ${r.q.g.i + 1}, ${r.q.g.part}, ${r.q.g.have} of ${r.q.g.need}, after ${r.t.toFixed(0)} s, at x ${Math.round(r.sim.p.x)}${r.sim.died ? ', a life lost' : ''}`); assert.ok(r.rounds.every((c) => !c.given), `seed ${seed}: given: ${r.rounds.map((c) => c.given)}`); }
  }));
  test(`${id}: BOTH ENDS of the room are fair: who has walked to either end still wins the round from there, in every round`, () => { assert.deepEqual([0, 1, 2].flatMap((round) => (['left', 'right'] as const).map((end) => fromEnd(id, round, end))).filter(Boolean), []); });
}
/** he walks to that end of it and stands there a second; then the late hand plays on. What is wrong with that, or nothing */
function fromEnd(id: string, round: number, end: 'left' | 'right', spoil?: (T: Game) => void): string | null {
  const T = real(id, round), { sim, q } = T, g = q.g, where = `${id} round ${round + 1}, from the ${end} end`; for (let i = 0; i < 30 * 60 && g.part !== 'plays'; i++) { T.glass(true); sim.frame(g.part === 'walks' || g.part === 'waits' ? { right: true } : {}); } if (g.part !== 'plays') return `${where}: it never began (${g.part})`;
  // (as far as he gets: till he has stood still for half a second, or something has thrown him back)
  let still = 0, x = sim.p.x; for (let i = 0; i < 30 * 8 && still < 15 && g.i === round && g.part === 'plays'; i++) { T.glass(true); sim.frame({ [end]: true }); still = Math.abs(sim.p.x - x) < 0.5 ? still + 1 : 0; x = sim.p.x; if (sim.p.hp < 3) sim.p.hp = 5; }
  const at = Math.round(sim.p.x); for (let i = 0; i < 30; i++) { T.glass(false); sim.frame({}); } spoil?.(T); if (g.i !== round || g.part !== 'plays') return null; sim.p.hp = 5; sim.died = false; const was = { ...g.count[round] };
  const r = guardianPlay(id, null as never, 'normal', { late: LATE, wobble: 0.04, seed: 1 }, { from: round, one: true, most: 120, on: T }); SAY(`${where} (x ${at}): ${r.won} in ${r.t.toFixed(0)} s, ${g.count[round].hearts - was.hearts} hearts`);
  return r.won && !sim.died && !g.count[round].given ? null : `${where} (x ${at}): ${sim.died ? 'a life lost' : `not won in ${r.t.toFixed(0)} s, ${g.have} of ${g.need}, at x ${Math.round(sim.p.x)}`}`;
}

/** the hands that do not play. `thumb`: is it on the glass */
interface Idle { pad(T: Game, i: number): Pad; thumb(i: number): boolean }
const wall = (way: 'left' | 'right'): Idle => { let x = NaN, still = 0; const walks = (T: Game) => { const p = T.sim.p; still = Math.abs(p.x - x) < 0.5 ? still + 1 : 0; x = p.x; return still < 8; }; let on = true; return { pad: (T, i) => { if (!i) { x = NaN; still = 0; } on = walks(T); /* (thrown off, he goes back to it) */ return on ? { [way]: true } : {}; }, thumb: () => on }; };
const IDLES: Record<string, () => Idle> = {
  'stands, no thumb': () => ({ pad: () => ({}), thumb: () => false }),
  'stands, a thumb resting': () => ({ pad: () => ({}), thumb: () => true }),
  'stands at the left wall': () => wall('left'), 'stands at the right wall': () => wall('right'),
  'runs to and fro': () => ({ pad: (_T, i) => (i % 120 < 60 ? { right: true } : { left: true }), thumb: () => true }),
  'only taps': () => ({ pad: (_T, i) => (i % 24 === 0 ? { punch: true } : {}), thumb: (i) => i % 24 < 4 }),
};
interface Left { /** the longest time in which nothing came, and when it began (s) */ empty: number; from: number; /** how it ended; null: it had not, after ENDS s */ end: 'won' | 'given' | 'hearts' | null; t: number; have: number }
/** one round, by a hand that does not play, till it is over one way or the other */
function idles(id: string, round: number, view: View, hand: string, spoil?: (T: Game) => void): Left {
  const T = real(id, round, view), { sim, q } = T, g = q.g, S = SIGNS[g.row.cast], H = IDLES[hand](), out: Left = { empty: 0, from: 0, end: null, t: 0, have: 0 }; spoil?.(T); let n = 0, last = 0, heard = 0; let up = new Set<string>();
  for (let i = 0; i < 30 * (ENDS + 60) && n < 30 * ENDS; i++) {
    const plays = g.part === 'plays'; T.glass(plays ? H.thumb(n) : true); sim.frame(plays ? H.pad(T, n) : g.part === 'walks' || g.part === 'waits' ? { right: true } : {}); if (g.i !== round || g.part === 'seam' || g.part === 'end' || g.part === 'over') { out.end = g.count[round].given ? 'given' : 'won'; break; } if (sim.died || sim.p.hp <= 0 || g.count[round].lives) { out.end = 'hearts'; break; } if (!plays) { heard = q.log.length; last = n / 30; continue; } n++;
    const now = n / 30, signs = new Set(S.of(g, sim.p).map((s) => s.key)); let came = [...signs].some((k) => !up.has(k)); up = signs;
    for (const l of q.log.slice(heard)) came ||= l.e.what === 'miss' || l.e.what === 'got' || l.e.what === 'begins' || (l.e.what === 'word' && (l.e.word.who ?? 'guardian') !== 'guardian'); heard = q.log.length; if (now - last > out.empty) { out.empty = now - last; out.from = last; } if (came) last = now;
  }
  out.t = n / 30; out.have = g.have; return out;
}
/** what is wrong with one round for who does not play */
function endless(id: string, round: number, view: View, set: Set2, spoil?: (T: Game) => void): string[] {
  return Object.keys(IDLES).flatMap((h) => { const q = idles(id, round, view, h, spoil), where = `${id} ${set} round ${round + 1} ${view}, ${h}`; SAY(`${where}: ${q.end ?? 'NEVER OVER'} after ${q.t.toFixed(0)} s, longest empty ${q.empty.toFixed(1)} s`);
    return [...(q.empty > EMPTY ? [`${where}: ${q.empty.toFixed(0)} s, from ${q.from.toFixed(0)} s in, without a warning, a strike or a word of Dot's`] : []), ...(q.end === null && set === 'easy' ? [`${where}: not over after ${ENDS} s, and never will be`] : []), ...(q.end === 'given' && set === 'normal' ? [`${where}: given, on Normal`] : [])]; });
}
for (const id of IDS) if (SIGNS[real(id).q.g.row.cast]) for (const set of ['normal', 'easy'] as const) test(`${id} ${set}: NEVER FOR EVER: who does not play is told, warned or struck every 20 s, and on Easy every round is over at last`, () => on(set, id, () => {
  assert.deepEqual([0, 1, 2].flatMap((round) => (['upright', 'sideways'] as const).flatMap((view) => endless(id, round, view, set))), []);
}));

// ── PLANTS: each question, asked of a guardian with that very fault, is red (the first one on the base) ──
const [ONE] = IDS;
test('PLANT 1: a picture that wanders off from him is found, by his sign and by Pokey', () => {
  const away = (G: Game) => { const e = G.sim.e as R, own = e.updateCamera; e.updateCamera = (dt: number) => { own(dt); e.camera.x += 1500; }; };
  const r = faultsOf(ONE, 0, 'upright', real(ONE).q.g.row.cast, Object.keys(HANDS).map((h) => [h, watch(ONE, 0, 'upright', h, 20, away)] as const)); for (const what of [/what announces it is in the picture for 0 %/, /Pokey himself is in the picture for 0 %/]) assert.ok(r.some((f) => what.test(f)), r.join('\n') || 'nothing was found');
});
test('PLANT 2: a level that holds him fast is not won by the late hand', () => {
  const T = real(ONE), f = T.sim.frame.bind(T.sim), p = T.sim.p, x = p.x; T.sim.frame = ((q: Pad) => { f(q); p.x = x; }) as typeof T.sim.frame; assert.ok(!guardianPlay(ONE, null as never, 'normal', { late: LATE }, { most: 60, on: T }).won);
});
test('PLANT 3: a heart that nothing announced, and one announced for 0.3 s alone, are each named', () => {
  const cast = real(ONE).q.g.row.cast, S = SIGNS[cast], of = S.of, reads = (n: number, spoil?: (G: Game) => void, hides = 0) => Object.keys(HANDS).map((h) => [h, watch(ONE, n, 'sideways', h, 40, spoil, hides)] as const), sum = (n: number) => reads(n).flatMap(([, q]) => q.hearts).length, round = [0, 1, 2].filter((n) => !S.costless?.includes(n)).sort((a, b) => sum(b) - sum(a))[0], all = (spoil?: (G: Game) => void, hides = 0) => faultsOf(ONE, round, 'sideways', cast, reads(round, spoil, hides));
  assert.ok(all((G) => { const f = G.sim.frame.bind(G.sim); let k = 0; G.sim.frame = ((q: Pad) => { f(q); if (++k === 240) { (G.q.log as R).push({ t: 0, e: { what: 'miss', x: G.sim.p.x, cost: 'heart' } }); S.of = () => []; } }) as typeof G.sim.frame; S.of = of; }).some((r) => /a heart that nothing announced/.test(r))); S.of = of;
  // (the same plays; of each sign so much is not seen that 0.3 s are left of the shortest)
  const least = Math.min(...reads(round).flatMap(([, q]) => q.hearts.map((l) => l.seen))); assert.ok(least >= WARNED && least < 60, `${least}`);
  const r = all(undefined, least - 0.3); assert.ok(r.some((f) => /a heart after 0\.[0-5]\d s of warning/.test(f)), r.join('\n') || 'nothing was found');
});
test('PLANT 3b: what is there all the time, lava or water, excuses no heart but its own: a heart out of nothing is named beside it too', () => {
  for (const id of IDS) { const S = SIGNS[real(id).q.g.row.cast], of = S?.of; if (!S) continue;
    for (const round of [0, 1, 2]) { let always = false; S.of = (g, him) => of(g, him).filter((s) => { if (s.takes !== undefined) always = true; return s.takes !== undefined; });
      try { const r = watch(id, round, 'sideways', 'stands', 3, (T) => { const f = T.sim.frame.bind(T.sim); let k = 0; T.sim.frame = ((q: Pad) => { f(q); if (T.q.g.part === 'plays' && ++k === 60) (T.q.log as R).push({ t: 0, e: { what: 'miss', x: T.sim.p.x, cost: 'heart' } }); }) as typeof T.sim.frame; }); if (always) assert.ok(r.hearts.some((h) => h.seen === -1), `${id} round ${round + 1}: ${JSON.stringify(r.hearts)}`); } finally { S.of = of; } } }
});
test('PLANT 4: who cannot get away from an end of the room is named, with the end', () => {
  const r = fromEnd(ONE, 0, 'right', (T) => { const f = T.sim.frame.bind(T.sim), p = T.sim.p, x = p.x; T.sim.frame = (() => { f({}); p.x = x; }) as typeof T.sim.frame; }); assert.match(String(r), /round 1, from the right end/);
});
test('PLANT 5: a round in which nothing happens and nobody helps is named twice: nothing for 20 s, and on Easy never over', () => on('easy', ONE, () => {
  const r = endless(ONE, 0, 'sideways', 'easy', (G) => { (G.q.g.rounds[0] as R).step = () => {}; const g = G.q.g as R; g.helped = () => {}; Object.defineProperty(g, 'stuck', { get: () => 0, set: () => {} }); }); assert.ok(r.some((f) => /, stands, no thumb: 2\d\d s, from \d+ s in, without a warning/.test(f)) && r.some((f) => /not over after 240 s/.test(f)), r.join('\n') || 'nothing was found');
}));
