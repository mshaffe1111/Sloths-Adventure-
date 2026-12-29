/**
 * THE SECOND FLICK FOR ANY PIECE (pieces/secondFlick.ts, PieceHost.flicked; ENG-W5F; the lead, 12-26: wanted in 8-2, 8-6 and 8-7), on the real engine, with a piece of the test's own that takes hold of him in the
 * air: a flick too soon after the one that brought him does nothing, a later one lets him go. 8-5's own test, at every place in it, is secondFlick.test.ts and comes with the level.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, RealPlay } from './realPlay.ts';
import type { PieceHost, StagePiece } from './stagePiece.types.ts';
import { SECOND, SecondFlick } from './pieces/secondFlick.ts';

/** a hand in the air over where he stands: it closes on him as he comes up to it, and a flick of his that the engine makes a jump of opens it */
class Hand implements StagePiece {
  readonly kind = 'hand' as never;
  readonly layers = [] as const;
  has = false; opened = 0; took = -1; x = 0; y = 0;
  private readonly second = new SecondFlick();
  constructor(private readonly careful: boolean) {}
  step(_dt: number, host: PieceHost) { if (this.has) { const p = host.player; p.jumpsLeft = this.careful ? this.second.jumps(host) : 1; p.isDoubleJumping = false; p.vx = 0; p.vy = -110; } }
  places(host: PieceHost): boolean {
    const p = host.player;
    if (this.has && p.isDoubleJumping && p.jumpsLeft === 0) { this.has = false; this.opened = host.t; return false; }
    if (!this.has && !this.opened && !p.grounded && p.y < this.y) { this.has = true; this.took = host.t; this.second.took(host); }
    if (this.has) { p.x = this.x; p.y = this.y; p.vx = p.vy = 0; p.grounded = false; }
    return this.has;
  }
  draw() {}
}
const host = (r: RealPlay) => (r.e as unknown as { pieceHost: PieceHost }).pieceHost;
/** he stands, flicks up into the hand, and flicks again `again` s after the first: is he still held? */
function twice(easy: boolean, again: number, careful = true): { took: boolean; held: boolean; dust: boolean } {
  const r = new RealPlay('1-1', 1); (r.e as unknown as { easy: boolean }).easy = easy;
  for (let k = 0; k < 30; k++) r.frame({});
  const h = new Hand(careful); h.x = r.p.x; h.y = r.p.y - 60; (r.e as unknown as { pieces: StagePiece[] }).pieces.push(h);
  for (let t = 0, k = 0; t < again - 1e-6; t += DT, k++) r.frame({ press: k === 0, jump: k < 5 });
  const took = h.has; r.frame({ press: true, jump: true }); for (let k = 0; k < 4; k++) r.frame({ jump: true });
  return { took, held: h.has, dust: h.opened > 0 };
}

test('a second flick 0.3, 0.5 and 0.7 s after the one that brought him does nothing; on Easy one 1.1 s after, too', () => {
  for (const [easy, soon] of [[false, [0.3, 0.5, 0.7]], [true, [0.3, 0.7, 1.1]]] as const) for (const s of soon) { const q = twice(easy, s); assert.deepEqual([q.took, q.held], [true, true], `${easy ? 'Easy' : 'Normal'}, ${s} s`); }
});
test('once the pause is over the same flick lets him go; and without the rule the early one would have', () => {
  for (const easy of [false, true]) { const q = twice(easy, (easy ? SECOND.easy : SECOND.wait) + 0.1); assert.deepEqual([q.took, q.held], [true, false], easy ? 'Easy' : 'Normal'); }
  const q = twice(false, 0.5, false); assert.deepEqual([q.took, q.held], [true, false], 'a piece that does not ask for it is as it was');
});
test('flicked: the time since a flick of his made a jump; a walk, a wait and a flick with no jump left change nothing in it', () => {
  const r = new RealPlay('1-1', 1); for (let k = 0; k < 30; k++) r.frame({}); const s = () => host(r).flicked!;
  assert.ok(s() > 5, 'none yet'); for (let k = 0; k < 20; k++) r.frame({ right: true }); assert.ok(s() > 5);
  r.frame({ press: true, jump: true }); assert.ok(s() <= 2 * DT); for (let k = 0; k < 10; k++) r.frame({ jump: true }); assert.ok(Math.abs(s() - 10 * DT) < 2 * DT);
  r.frame({}); r.frame({ press: true, jump: true }); assert.ok(s() <= 2 * DT, 'the hop in the air counts too');
  const at = s(); r.p.jumpsLeft = 0; for (let k = 0; k < 4; k++) r.frame({}); r.frame({ press: true, jump: true }); assert.ok(s() > at + 3 * DT, 'no jump was left: no flick that counts');
});
test('he stands while he is held, and flicks every 0.4 s: from the pause on each flick counts, though the engine has made a jump of every one before (ENG-W6HERD)', () => {
  const t = { t: 10, flicked: 0.05, easy: false }, h = t as unknown as PieceHost, s = new SecondFlick(); s.took(h); const soon: boolean[] = [];
  for (let k = 1; k <= 4; k++) { t.t = 10 + 0.4 * k; t.flicked = 0; soon.push(s.tooSoon(h)); }
  assert.deepEqual(soon, [true, false, false, false]);
});
