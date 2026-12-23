/** DOT'S ROUND (8-1's beat 5; dotRound.ts, run by pieces/sleepPiece.ts), on the real engine: direct/walkHarness.ts roundToyLayout */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { EVENING_TOY, eveningToyLayout, ROUND_ROW as Q, ROUND_TOY, roundToyLayout } from './direct/walkHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { ROUND } from './dotRound.ts';
import { emptyGuideView, type GuideView } from './dotGuideView.ts';
import type { SleepPiece } from './pieces/sleepPiece.ts';

interface Out { over: number; left: number[]; let: number[]; log: string[]; said: string[]; hp: boolean; t: ReturnType<typeof toy> }
function toy(s: Setting) {
  const sim = chairToy(ROUND_TOY, roundToyLayout, s), e = sim.e as unknown as { pieces: Array<{ kind: string }>; input: { touchesDown: number; touchesBegun: number }; pieceHost: { say(t: string, who?: string): void; passTip(t: string): void }; guideView(v: GuideView): GuideView };
  const piece = e.pieces.find((q) => q.kind === 'sleep') as unknown as SleepPiece, said: string[] = [];
  e.pieceHost.say = (t, who) => { said.push(`${who}: ${t}`); };
  e.pieceHost.passTip = (t) => { said.push(`gone: ${t}`); };
  return { sim, e, piece, said, dot: piece.rounds[0]! };
}
/** he lets go at once the first time, and each time after so long after she has left; `each` sees every step */
function play(s: Setting, wait: number, cap = 120, each: (t: ReturnType<typeof toy>) => void = () => {}): Out {
  const t = toy(s), { sim, e, piece } = t, g = e.input, out: Out = { over: -1, left: [], let: [], log: [], said: t.said, hp: true, t }, hp = sim.p.hp;
  let was = '', left = -1;
  const down = (on: boolean) => { if (on && !g.touchesDown) { g.touchesDown = 1; g.touchesBegun++; } else if (!on) g.touchesDown = 0; };
  while (sim.t < cap && out.over < 0) {
    const p = sim.p; let pad: Record<string, boolean> = {};
    if (piece.walks[0] || piece.runs[0].phase !== 'awake') down(false);
    else if (piece.gripped) { const go = !piece.roundLog.length || (left >= 0 && sim.t - left >= wait); if (go && g.touchesDown) out.let.push(sim.t); down(!go); }
    else { down(true); left = -1; pad = p.y > 1004 ? { left: true, press: p.grounded && Math.abs(p.vx) < 20, jump: true } : { right: true }; }
    sim.frame(pad); each(t);
    if (t.dot.phase !== was) { was = t.dot.phase; out.log.push(was); if (was === 'goes') { left = sim.t; out.left.push(left); } }
    if (p.hp < hp) out.hp = false;
    if (p.x > Q.far && p.grounded && piece.runs[0].phase === 'awake' && !piece.walks[0]) out.over = sim.t;
  }
  return out;
}

for (const s of ['normal', 'easy'] as const) test(`${s}: the first time she finds him about half way and he wakes; letting go as she leaves, he gets over; nothing is lost`, () => {
  const o = play(s, 0.4), first = o.t.piece.roundLog[0];
  assert.equal(o.t.piece.roundLog.length, 1); assert.ok(first.walking);
  assert.deepEqual(o.log, ['gone', 'comes', 'finds', 'home', 'here', 'goes', 'gone', 'done']);
  assert.ok(o.over > 0 && o.hp, `${o.over}`);
  assert.deepEqual(o.said, ['undefined: Pokey? Pokey, I found a...', 'gone: Pokey? Pokey, I found a...'], 'she calls once, it goes by itself, and nobody says when to let go');
});

test('he wakes where he is: eyes open and the evening back while the lights still hold him, then he drops with his leaf to the soft floor', () => {
  let at = 0, held = 0, x = 0, low = 0, dream = true;
  play('normal', 0.4, 16, ({ sim, piece }) => {
    const w = piece.walks[0];
    if (w?.phase === 'startle') { if (!at) { at = sim.t; x = sim.p.x; } held = sim.t - at; dream = piece.dreams(); assert.ok(Math.abs(sim.p.y - 1000) < 12 && Math.abs(sim.p.x - x) < 1); }
    if (at) low = Math.max(low, sim.p.y);
  });
  const share = (x - Q.bloom) / (Q.far - Q.bloom);
  assert.ok(share > 0.4 && share < 0.65, `half way over: ${share.toFixed(2)}`);
  assert.ok(held > 0.8 && held < 1.2 && !dream, `${held}`);
  assert.ok(low > 1240 && low < 1256, `${low}`);
});

test('WHEN: up to 4 s after she leaves he gets over; 5 s after he does not, the first time; then she stays away longer and he does', () => {
  for (const late of [0.4, 2, 4]) { const o = play('normal', late); assert.equal(o.t.piece.roundLog.length, 1, `${late} s after`); assert.ok(o.over > 0); }
  const o = play('normal', 5.4);
  assert.ok(o.t.piece.roundLog.length === 2 && o.over > 0, `${o.t.piece.roundLog.length} times woken, over at ${o.over}`);
  assert.equal(o.said.filter((q) => q.startsWith('undefined')).length, 1, 'she calls the first time only');
  assert.equal(play('easy', 8).t.piece.roundLog.length, 1, 'Easy: 8 s after will do');
});

test('she does not go before he can see her go: only once he has hold of the flower', () => {
  let bad = 0; const o = play('normal', 0.4, 60, ({ dot, piece }) => { if (dot.phase === 'goes' && dot.t < 0.05 && !(piece.gripped && piece.gripped.t >= ROUND.sees)) bad++; });
  assert.equal(bad, 0); assert.equal(o.left.length, 1);
  // (he takes his time below: she sits there, and goes when he is back at it)
  const t = toy('normal'); Object.assign(t.sim.p, { x: Q.bloom - 300, y: 1000, vx: 0, vy: 0, grounded: true }); Object.assign(t.dot, { phase: 'here', t: 0, early: false, woke: 1, x: Q.perch[1] - 26, y: 1000 - Q.up - 17 });
  for (let i = 0; i < 450; i++) { t.sim.frame({}); assert.equal(t.dot.phase, 'here'); }
});

test('by her he cannot nod off: his eyes open again, his hands hold on, and a thumb must come down before he can let go once more', () => {
  const t = toy('normal'), { sim, piece, dot, e } = t; Object.assign(sim.p, { x: Q.bloom - 100, y: 1000, vx: 0, vy: 0, grounded: true });
  Object.assign(dot, { phase: 'here', t: 0, early: false, woke: 1, x: Q.perch[1] - 26, y: 1000 - Q.up - 17 });
  e.input.touchesDown = 1; e.input.touchesBegun++;
  for (let i = 0; i < 90 && !piece.gripped; i++) sim.frame({ right: true });
  assert.ok(piece.gripped); e.input.touchesDown = 0; let most = 0;
  for (let i = 0; i < 30; i++) { sim.frame({}); most = Math.max(most, piece.runs[0].count); }
  assert.ok(piece.roundLog.length === 1 && !piece.roundLog[0].walking && piece.gripped && most < 0.8, `${most}`);
  for (let i = 0; i < 300; i++) { sim.frame({}); assert.equal(piece.runs[0].phase, 'awake', 'no thumb has been down since: he does not go by himself as she leaves'); }
  assert.equal(piece.roundLog.length, 1, 'and she need not wake him twice');
});

test('one Dot, never two: out in the stage from the flower until he is over, the guide draws none by him; then she is his again', () => {
  const seen: boolean[] = []; const o = play('normal', 0.4, 60, ({ e, sim }) => { if (sim.p.x > Q.bloom - 400) seen.push(!!e.guideView(emptyGuideView()).dotOut); });
  assert.ok(seen.slice(0, -3).every(Boolean)); o.t.sim.frame({}); assert.equal(!!o.t.e.guideView(emptyGuideView()).dotOut, false);
});

test('a round nobody could make is not laid', () => {
  const L = (gone: number): DirectLayout => { const q = roundToyLayout('normal'); q.beats[0].nightBlooms![0].friend!.gone = gone; return q; };
  assert.throws(() => layDirect(threadFixtureLevel(ROUND_TOY), L(13), 'normal'), /she is gone 12\.7 s and he needs 1\d\.\d: 0\.\d to spare, under 3/);
  assert.doesNotThrow(() => layDirect(threadFixtureLevel(ROUND_TOY), L(17), 'normal'));
});

test('the evening, the four sleeps one after another: every flower and every road stands, on both settings, and it ends by itself', () => {
  for (const s of ['normal', 'easy'] as const) {
    const L = eveningToyLayout(s), rows = layDirect(threadFixtureLevel(EVENING_TOY), L, s).nightBlooms!;
    assert.equal(rows.length, 4); assert.ok(rows.every((q) => q.grip && q.road)); assert.deepEqual(rows.map((q) => q.road!.holes.length), [0, 3, 0, 5]);
    for (const [i, q] of rows.entries()) { const [a, z] = [Math.min(...q.gap!), Math.max(...q.gap!)]; assert.ok(q.road!.pts[0].x > a && q.x < a, `row ${i} begins over its gap`); if (i < 3) assert.ok(q.road!.pts.at(-1)!.x > z + 20, `row ${i} ends on the far side`); }
    assert.ok(L.endsSelf && rows[3].walk!.stays);
  }
});
