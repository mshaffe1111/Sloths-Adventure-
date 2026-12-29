/** THE FIREFLY ON THE WALK HOME (flyChase.ts, pieces/alongPiece.ts; ENG-W5F; the lead's yes, 12-26), on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { mayHurt } from './mayHurt.ts';
import { ALONG_WAY as A, MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import type { AlongPiece } from './pieces/alongPiece.ts';
import { CHASE, chaseAt, chaseLasts } from './flyChase.ts';

const toy = (set: 'normal' | 'easy' = 'normal') => {
  const sim = mayHurt(chairToy(MOTH_TOY, (z) => mothLayout('along', z), set)), big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'along') as unknown as AlongPiece;
  // (on the long bank, she over him, a little before the firefly comes)
  const b = big[1]; piece.m.x = b.x + 60; piece.m.y = b.y - 128; sim.stand(b.x + 40, b.y);
  return { sim, p: sim.p, big, b, piece };
};
const what = (q: AlongPiece) => q.log.map((l) => l.what);

test('her way has no jump in it, never goes into the ground or the log, and ends over firm ground with his feet on it', () => {
  const R = { from: 0, mid: 360, floor: 0 }; let was = chaseAt(R, 0, -CHASE.walks, 0), fast = 0;
  for (let t = DT; t <= chaseLasts; t += DT) { const at = chaseAt(R, 0, -CHASE.walks, t), v = Math.hypot(at.x - was.x, at.y - was.y) / DT; fast = Math.max(fast, v); if (Math.abs(at.x - R.mid) < 90) assert.ok(at.y + 120 < -60, `over the log at ${t.toFixed(2)} s: ${at.y}`); assert.ok(at.y <= -CHASE.walks + 0.5); was = at; }
  assert.ok(fast < 760, `${fast.toFixed(0)} px/s`); assert.ok(Math.abs(was.x - R.mid - CHASE.far) < 3 && Math.abs(was.y + CHASE.walks) < 2);
});

for (const set of ['normal', 'easy'] as const) test(`${set}: he only walks: she sees it, off his feet he goes round three times, wider each time, is set down past the log, and still has her; once, not again`, () => {
  const { sim, p, b, piece } = toy(set); let towed = 0, top = 0;
  for (let t = 0; t < 20 && p.x < b.x + b.width - 60; t += DT) { sim.frame({ right: true }); if (piece.has === 'tows') { towed += DT; top = Math.max(top, b.y - p.y); assert.ok(p.y <= b.y); } }
  assert.deepEqual(what(piece).filter((w) => w === 'sees' || w === 'out' || w === 'push' || w === 'fell'), ['sees', 'out']);
  assert.ok(towed > 8.5 && towed < 11, `${towed.toFixed(1)} s`); assert.ok(top > 200, `${top}`); assert.equal(piece.has, 'walks'); assert.equal(piece.got[0], 0);
});

test('its petal hangs over the third round, the widest: a push off her in its upper half has it, however his thumb leans; from the rounds before it does not, and then the firefly comes again as soon as he has her', () => {
  const go = (at: number, steer: 0 | 1 | -1 = 0) => { const { sim, p, piece } = toy(); let in_ = 0, n = 0; for (let t = 0; t < 18; t += DT) { if (piece.has === 'tows') in_ += DT; const now = in_ >= CHASE.sees + CHASE.into + at; if (now) n++; sim.frame(now ? { press: n === 1, jump: n < 8, right: steer > 0, left: steer < 0 } : { right: true }); if (n > 6 && p.grounded) break; } return { got: piece.got[0] > 0, sim, p, piece }; };
  // (however his thumb leans there is a good moment in each round, a breath long)
  const [a, b, c] = CHASE.rounds, third = a.s + b.s;
  for (const [from, to] of [[third + 0.2, third + c.s]]) for (const lean of [0, 1, -1] as const) { let n = 0; for (let t = from; t < to; t += 0.1) if (go(t, lean).got) n++; assert.ok(n >= 4, `round from ${from} s, leaning ${lean}: he has ${(n / 10).toFixed(1)} s for it`); }
  // (he has it: the firefly does not come again)
  const h = go(third + c.s / 2); for (let t = 0; t < 8 && h.p.x < h.piece.m.x + 9000 && h.piece.has !== 'walks'; t += DT) { const d = h.piece.m.x - h.p.x; h.sim.frame(Math.abs(d) > 16 ? (d > 0 ? { right: true } : { left: true }) : {}); } for (let t = 0; t < 1.5; t += DT) h.sim.frame({}); assert.equal(h.got, true); assert.equal(h.piece.has, 'walks'); assert.equal(what(h.piece).filter((w) => w === 'sees').length, 1);
  const m = go(a.s); assert.equal(m.got, false); assert.ok(!what(m.piece).includes('fell'));
  // (he goes to her, wherever she sits, and takes her: there it is again)
  for (let t = 0; t < 10 && what(m.piece).filter((w) => w === 'sees').length < 2; t += DT) { const d = m.piece.m.x - m.p.x; m.sim.frame(Math.abs(d) > 16 ? (d > 0 ? { right: true } : { left: true }) : {}); }
  assert.equal(what(m.piece).filter((w) => w === 'sees').length, 2);
});

test('the petal hangs out of reach of his own two hops, from the ground and from the log', () => {
  for (const from of [b0(-150), b0(-60), b0(0), b0(60)]) for (let second = 6; second <= 26; second += 5) {
    const { sim, piece, b } = toy(); piece.m.x = -9000; sim.stand(b.x + from, b.y - (Math.abs(from - A.chase.mid) < 50 ? A.log[2] : 0)); for (let k = 0; k < 60; k++) sim.frame({ jump: true, press: k === 1 || k === second }); assert.equal(piece.got[0], 0);
  }
  function b0(d: number) { return A.chase.mid + d; }
});

test('on the ground a flick before it comes pushes her off as ever; and over it he falls, and nothing of the firefly is left over', () => {
  const { sim, p, piece, big } = toy(); for (let k = 0; k < 6; k++) sim.frame({ right: true }); for (let k = 0; k < 50; k++) sim.frame({}); sim.frame({ press: true, jump: true }); for (let k = 0; k < 20; k++) sim.frame({});
  assert.ok(what(piece).includes('push') && !what(piece).includes('sees'));
  // (put into the second gap without her: back on the bank)
  p.x = big[1].x + big[1].width + 120; p.y = big[1].y + 200; for (let t = 0; t < 3; t += DT) sim.frame({}); assert.ok(p.grounded && what(piece).includes('fell'));
});
