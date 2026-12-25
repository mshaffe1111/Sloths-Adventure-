/** 9-8's GRAY TOY on the real engine (direct/behindHarness.ts; ENG-W5D), played by three hands (tools/testlink/w98hand.mjs): every one of them gets to the end, on both settings, and nobody is
 *  ever stuck; a gate never comes down on him; standing still anywhere costs nothing but the way from the last knot. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { behindLayout, behindRoute, S98, THREAD98_TOY, type Way98 } from './direct/behindHarness.ts';
import { BEHIND, behindFaults } from './behindHim.ts';
import type { RealPlay } from './realPlay.ts';
import type { BehindHimPiece } from './pieces/behindHimPiece.ts';
// @ts-ignore (a plain .mjs tool: it goes into the built page as text)
import { hand98 } from '../../tools/testlink/w98hand.mjs';

const heartsOf = (r: RealPlay) => r.p.hp;
const open = (way: Way98, set: 'normal' | 'easy') => {
  const r = chairToy(THREAD98_TOY, (s) => behindLayout(s, way), set), e = r.e as unknown as { pieces: Array<{ kind: string }>; callbacks: { onVictory?: () => void } };
  const q = e.pieces.find((k) => k.kind === 'behindHim') as unknown as BehindHimPiece, end = { won: false };
  e.callbacks.onVictory = () => { end.won = true; };
  for (let k = 0; k < 25; k++) r.frame({});
  return { r, q, end };
};

test('three hands, both settings, eight ways each: all of them hold the last knot, and it stops one hop away', () => {
  for (const set of ['normal', 'easy'] as const) for (const who of ['late', 'child', 'never']) for (let seed = 1; seed <= 8; seed++) {
    const { r, q, end } = open('whole', set), h = hand98(r.e, behindRoute('whole'), who, seed), hearts = heartsOf(r);
    let k = 0, was = [...q.up];
    for (; k < 30 * 120 && !end.won; k++) {
      r.frame(h.pad());
      // (it never comes down on him)
      q.row.gates.forEach((g, n) => { if (Math.abs(r.p.x - g.x) < 28 && r.p.y > g.top && r.p.y <= g.floor) assert.ok(q.up[n] >= was[n], `${set} ${who} ${seed}: gate ${n} comes down on him`); });
      was = [...q.up];
    }
    assert.ok(end.won, `${set} ${who} ${seed}: not at the end after ${(k / 30).toFixed(0)} s, step ${h.n}, zings ${q.it.count.zings}`);
    assert.ok(q.it.stays && Math.abs(q.it.it!.x - r.p.x) < BEHIND.stops + 30 && Math.abs(q.it.it!.x - r.p.x) > 60, 'it stops one hop away');
    assert.equal(heartsOf(r), hearts, 'it takes no heart');
    assert.ok(k / 30 < 90);
  }
});

test('he stands still on every storey: a breath, and he is at the last knot again, whole, with nothing burning', () => {
  for (const [way, at] of [['whole', S98.plain], ['turn', S98.turn], ['long', S98.long], ['hop', S98.hop], ['under', S98.far], ['two', S98.two], ['last', S98.last]] as const) {
    const { r, q } = open(way, 'normal'), K = { ...q.it.home }, hearts = heartsOf(r);
    assert.equal(K.floor, at);
    for (let k = 0; k < 9; k++) r.frame(way === 'last' ? { left: true } : { right: true });
    let n = 0;
    for (; n < 90 && !q.it.count.zings; n++) r.frame({});
    assert.ok(n / 30 > 1 && n / 30 < 1.6, `${way}: it had him after ${(n / 30).toFixed(2)} s`);
    for (let k = 0; k < 40; k++) r.frame({});
    assert.ok(Math.abs(r.p.x - K.x) < 3 && Math.abs(r.p.y - K.floor) < 3, `${way}: at (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}), the knot at (${K.x}, ${K.floor})`);
    assert.ok(hearts > 0); assert.equal(heartsOf(r), hearts);
    assert.ok(q.it.lit.every((l) => l === 0) && q.it.it === null);
  }
});

test('HE GOES BACK to a knot he has left and stands there: it waits, for as long as he likes', () => {
  const { r, q } = open('two', 'normal');
  for (let k = 0; k < 14; k++) r.frame({ right: true });
  for (let k = 0; k < 90 && r.p.x > q.it.home.x + 12; k++) r.frame({ left: true });
  for (let k = 0; k < 30 * 15; k++) r.frame({});
  assert.equal(q.it.count.zings, 0);
  assert.equal(q.it.rests, true);
});

test('he walks through under a lantern that hangs high, and nothing lights: only the hop does it', () => {
  const { r, q } = open('hop', 'normal');
  for (let k = 0; k < 90 && r.p.x > 512; k++) r.frame({ left: true });
  for (let k = 0; k < 90 && !q.it.count.zings; k++) r.frame({});
  assert.equal(q.it.count.zings, 1);
  assert.equal(q.it.count.lit, 0);
});

test('he lets go of the last knot before it has stopped, and it comes on and has him; he holds, and he may stand for good', () => {
  const run = (holds: number) => {
    const { r, q, end } = open('last', 'normal'), h = hand98(r.e, behindRoute('last'), 'never', 1);
    let held = 0, n = 0;
    for (; n < 600 && !q.it.count.zings && !end.won; n++) { if (q.it.held) held++; r.frame(held > holds ? {} : h.pad()); }
    return { q, end };
  };
  assert.equal(run(8).q.it.count.zings, 1);
  const on = run(999);
  assert.ok(on.end.won && on.q.it.count.zings === 0);
});

test('a row that cannot be played is said', () => {
  const row = behindLayout('normal').beats[0].behind!;
  assert.deepEqual(behindFaults(row), []);
  assert.equal(behindFaults({ ...row, knots: [] }).length, 1);
  assert.equal(behindFaults({ ...row, gates: [{ x: 0, top: 0, floor: 200, by: [9] }] }).length, 1);
  assert.equal(behindFaults({ ...row, lanterns: [...row.lanterns, { x: row.knots[1].x + 20, y: row.knots[1].floor - 40 }] }).length, 1);
});
