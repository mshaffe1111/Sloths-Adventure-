/**
 * A STUBBORN HAND, AGAINST EVERY GUARDIAN (ENG-W5H for the lead, 12-31, after ENG-W5G's find in 4-10): all the hands of guardianFair.test.ts know the rule or do nothing, and none did ONE thing for ever: always to him, always
 * away, to and fro, up held, down held, hop after hop; from the first, or after he has played it well for some seconds (4-10's loop began only once he had sat on her). Of each, in every round, on both settings:
 *   he never hangs in the air, is never thrown up again and again, waits no 20 s for a warning, a strike or a word, and each heart was announced; the turns between the rounds go on;
 *   on Easy every round is over at last; on Normal it ends or he loses his hearts, and where neither comes (there it waits) a late hand still wins from right there.
 * A red here is the guardian's to cure, never this file's.   npx tsx --test src/game/guardianStubborn.test.ts   (FAIR=1-10,3-10: these alone; SAY=1: the numbers)
 */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SIGNS, IDS, real, type Game, type Set2, on, knows, watch, SAY, EMPTY, STUBBORN, WARNED, LATE, ENDS } from './guardianAsk.ts';
import { guardianPlay } from './guardianPlay.ts';
import type { Pad } from './realPlay.ts';

/** `flies`: so long without a floor or a bounce he hangs (s; measured on all seven: 5.8 at the most, on 4-10's winds). `throws`: so often thrown up in 10 s, by no press of his, it is a loop (10 at the most; 4-10's loop 30) */
const DULL = { after: [0, 3, 7], flies: 8, throws: 14, turn: 20, /** (an end that is played, 9-10's: it waits for him, and then goes on by itself) */ scene: 60, normal: 60 };
/** what is wrong with a round, and with the turn after it, for who does one thing for ever, having played it well for `after` s */
function stubborn(id: string, round: number, hand: string, after: number, set: Set2, spoil?: (T: Game, i: number) => void): string[] {
  const T = real(id, round), { sim, q } = T, g = q.g, p = sim.p, S = SIGNS[g.row.cast], H = STUBBORN[hand](), where = `${id} ${set} round ${round + 1}, ${hand}${after ? `, after ${after} s well played` : ''}`, out: string[] = [], thrown: number[] = [];
  let k = 0, plays = 0, press = -99, fly = 0, flew = 0, last = 0, empty = 0, heard = 0, part = '', since = 0, end = '', n = 0, ends = 0; let up = new Set<string>();
  for (; n < 30 * (ENDS + 60) && plays < 30 * (set === 'easy' ? ENDS : DULL.normal); n++) {
    if (g.part !== part) { part = g.part; since = n; } const on = g.part === 'plays', goes = g.part === 'walks' || g.part === 'waits', well = plays < after * 30; if (on) plays++;
    const pad: Pad = goes ? { right: true } : well ? (on ? knows(T, plays) : {}) : H(T, k++), was = p.vy, y = p.y; if (pad.press) press = n; T.glass(true); sim.frame(pad); spoil?.(T, n);
    if (!Number.isFinite(p.x + p.y)) return [`${where}: he is nowhere after ${(n / 30).toFixed(1)} s`];
    // (a floor, a bounce, he hangs by his own hands, or he stands on something that does not say so)
    fly = p.grounded || p.hanging || (was >= 0 && p.vy < 0) || (Math.abs(p.y - y) < 0.01 && Math.abs(was) > 1) ? 0 : fly + 1; if (on && !well) { flew = Math.max(flew, fly); if (p.vy < -50 && p.vy - was < -120 && n - press > 8) thrown.push(n / 30); }
    const signs = new Set(S.of(g, p).map((s) => s.key)); let came = !on || [...signs].some((s) => !up.has(s)); up = signs; for (const l of q.log.slice(heard)) came ||= l.e.what === 'miss' || l.e.what === 'got' || l.e.what === 'begins' || (l.e.what === 'word' && (l.e.word.who ?? 'guardian') !== 'guardian'); heard = q.log.length; if (came) last = n; else empty = Math.max(empty, n - last);
    if (!on && !goes && g.part !== 'over' && (n - since) / 30 > (g.part === 'end' && g.rounds[g.i].scene ? DULL.scene : DULL.turn)) return [`${where}: '${g.part}' has not gone on for ${((n - since) / 30).toFixed(0)} s`]; if (g.part === 'end') ends = (n - since) / 30;
    if (sim.died || p.hp <= 0 || g.count[round].lives) { end = 'hearts'; break; } if (g.part === 'over' || (g.i > round && (on || goes))) { end = g.count[round].given ? 'given' : 'won'; break; }
  }
  const most = Math.max(0, ...thrown.map((a) => thrown.filter((b) => b >= a && b < a + 10).length)); let then = '';
  if (flew / 30 > DULL.flies) out.push(`${where}: he hangs in the air, ${(flew / 30).toFixed(0)} s without a floor`); if (most > DULL.throws) out.push(`${where}: thrown up ${most} times in 10 s, from ${thrown[0].toFixed(0)} s in`); if (empty / 30 > EMPTY) out.push(`${where}: ${(empty / 30).toFixed(0)} s without a warning, a strike or a word of Dot's`);
  if (!end && set === 'easy') out.push(`${where}: not over after ${ENDS} s, and never will be`); if (end === 'given' && set === 'normal') out.push(`${where}: given, on Normal`);
  if (!end && set === 'normal') { p.hp = 5; for (let i = 0; i < 30; i++) { T.glass(false); sim.frame({}); spoil?.(T, n + i); } p.hp = 5; const had = g.count[round].given, f = sim.frame.bind(sim); if (spoil) sim.frame = ((a: Pad) => { f(a); spoil(T, n++); }) as typeof sim.frame; if (g.i === round && g.part === 'plays') { const r = guardianPlay(id, null as never, 'normal', { late: LATE, wobble: 0.04, seed: 1 }, { from: round, one: true, most: 120, on: T }); then = `, then won in ${r.t.toFixed(0)} s`; if (!r.won || sim.died || had) out.push(`${where}: and then a late hand cannot win it any more: ${sim.died ? 'a life lost' : `${g.have} of ${g.need} after ${r.t.toFixed(0)} s, at x ${Math.round(p.x)}`}`); } }
  SAY(`${where}: ${end || 'waits'} after ${(n / 30).toFixed(0)} s${then}; in the air ${(flew / 30).toFixed(1)} s, thrown ${most} times in 10 s, empty ${(empty / 30).toFixed(0)} s${ends ? `, the end ${ends.toFixed(0)} s` : ''}`); return out;
}
for (const id of IDS) if (SIGNS[real(id).q.g.row.cast]) for (const set of ['normal', 'easy'] as const) test(`${id} ${set}: A STUBBORN HAND never hangs, never loops, and the round ends, is lost by hearts that were announced, or can still be won`, () => on(set, id, () => {
  const all = [0, 1, 2].flatMap((round) => Object.keys(STUBBORN).flatMap((hand) => DULL.after.flatMap((after) => stubborn(id, round, hand, after, set))));
  // (the setting has no hand in what is announced: asked once)
  if (set === 'normal') for (const round of [0, 1, 2]) for (const view of ['upright', 'sideways'] as const) for (const hand of Object.keys(STUBBORN)) for (const h of watch(id, round, view, hand).hearts) if (h.seen < WARNED) all.push(`${id} round ${round + 1} ${view}, ${hand}, at ${h.t.toFixed(1)} s: a heart ${h.seen < 0 ? 'that nothing announced' : `after ${h.seen.toFixed(2)} s of warning (${h.key})`}`);
  assert.deepEqual(all, []);
}));

// ── the plant ──
const [ONE] = IDS;
test('PLANT: who is thrown up without end, who hangs in the air, and who is held fast where no late hand can win it, are each named', () => {
  const ask = (hand: string, spoil: (T: Game, i: number) => void) => on('normal', ONE, () => { said = stubborn(ONE, 0, hand, 0, 'normal', spoil); }); let said: string[] = [], x = NaN, y = NaN;
  ask('always away', ({ sim }, i) => { sim.p.hp = 5; if (i % 11 === 0) { sim.p.vy = -300; sim.p.grounded = false; } }); assert.ok(said.some((f) => /thrown up \d\d times in 10 s/.test(f)), said.join('\n') || 'nothing was found');
  ask('down held', ({ sim, q }) => { if (q.g.part !== 'plays') return; sim.p.hp = 5; if (Number.isNaN(y)) y = sim.p.y - 60; sim.p.y = y; sim.p.vy = 0; sim.p.grounded = false; }); assert.ok(said.some((f) => /he hangs in the air/.test(f)), said.join('\n') || 'nothing was found');
  ask('down held', ({ sim }) => { sim.p.hp = 5; if (Number.isNaN(x)) x = sim.p.x; sim.p.x = x; }); assert.ok(said.some((f) => /a late hand cannot win it any more/.test(f)), said.join('\n') || 'nothing was found');
});
