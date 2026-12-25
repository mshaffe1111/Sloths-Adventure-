/** 9-9's GRAY BASE on the real engine (direct/hoardHarness.ts; ENG-W5D): the way through with three hands (tools/testlink/w99hand.mjs), and 60 who do whatever comes into their heads. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { H99, HOARD_WAY, HOARD_TOY, hoardLayout } from './direct/hoardHarness.ts';
import type { TwoHandsPiece } from './pieces/twoHandsPiece.ts';
// @ts-ignore (a plain .mjs tool: it goes into the built page as text)
import { hand99 } from '../../tools/testlink/w99hand.mjs';

const open = () => {
  const r = chairToy(HOARD_TOY, hoardLayout, 'normal'), e = r.e as unknown as { pieces: Array<{ kind: string }>; callbacks: { onVictory?: () => void }; swingId: number }, end = { won: false };
  e.callbacks.onVictory = () => { end.won = true; };
  for (let k = 0; k < 20; k++) r.frame({});
  return { r, e, end, q: e.pieces.find((k) => k.kind === 'twoHands') as unknown as TwoHandsPiece };
};

test('four hands: two down, one comes out of its shape again, two up, and out', () => {
  for (const who of ['sure', 'late', 'child', 'greedy']) for (let seed = 1; seed <= 12; seed++) {
    const { r, end, q } = open(), h = hand99(r.e, HOARD_WAY, who, seed);
    let k = 0;
    for (; k < 30 * 60 && !end.won; k++) { const p = h.pad(); r.frame({ left: p.left, right: p.right, up: p.up, down: p.down, punch: p.tap }); }
    if (who === 'greedy') assert.ok(q.it.count.thrown > 0, 'two in his hands at the vine: one goes down before him');
    assert.ok(end.won, `${who} ${seed}: at '${h.last}', ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}; ${JSON.stringify(q.it.count)}`);
  }
});

test('a tap with something in his hands is no punch; with empty hands it is', () => {
  const { r, e, q } = open();
  let n = e.swingId;
  r.frame({ punch: true }); for (let k = 0; k < 20; k++) r.frame({});
  assert.equal(e.swingId, n + 1);
  assert.equal(q.it.count.put, 0);
  for (let k = 0; k < 40 && !q.it.held.length; k++) r.frame({ right: true });
  n = q.it.count.put;
  r.frame({ punch: true }); for (let k = 0; k < 20; k++) r.frame({});
  assert.equal(q.it.count.put, n + 1);
  assert.equal(q.it.held.length, 0);
});

test('60 who run, hop, climb and tap at random for 40 s: every thing is in a hand, in a shape or on a floor where he can come at it; never in a wall, never a stick or a lid behind the shut door', () => {
  const sum = { put: 0, thrown: 0, fits: 0, out: 0, lost: 0 };
  for (let seed = 1; seed <= 60; seed++) {
    const { r, q, end } = open();
    let s = seed * 7919, left = 0, trip = 0, goes = 'down', pad: Record<string, boolean> = {};
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let k = 0; k < 30 * 40 && !end.won; k++) {
      // (now and then he wants to the other floor)
      if (trip > 0) { trip--; pad = !r.p.climbing && Math.abs(r.p.x - H99.vine) > 10 ? { [r.p.x < H99.vine ? 'right' : 'left']: true } : { [goes]: true }; } else if (left-- <= 0 && rnd() < 0.12) { trip = 90; goes = r.p.y < H99.up + 60 ? 'down' : 'up'; } else if (left < 0) { const d = rnd(); left = 4 + Math.floor(rnd() * 34); pad = d < 0.36 ? { left: true } : d < 0.68 ? { right: true } : d < 0.8 ? { down: true } : d < 0.9 ? { up: true } : {}; }
      r.frame({ ...pad, ...(rnd() < 0.05 ? { punch: true } : {}), ...(rnd() < 0.02 ? { press: true, jump: true } : {}) });
      assert.ok(q.it.held.length <= 2);
      for (const t of q.it.things) {
        if (t.is !== 'lies') continue;
        const at = `${seed}, ${(k / 30).toFixed(1)} s: the ${t.kind} at (${t.x.toFixed(0)}, ${t.y.toFixed(0)})`;
        assert.ok(t.x > 400 && t.x < 900 && (t.y === H99.up || t.y === H99.low), at);
        if (t.kind !== 'sock' && !q.it.open(1)) assert.ok(!(t.y === H99.low && t.x < 520), `${at}: behind the door it opens`);
        if (!q.it.open(0)) assert.ok(!(t.y === H99.up && t.x < 484), `${at}: behind the last door`);
      }
    }
    for (const w of ['put', 'thrown', 'fits', 'out', 'lost'] as const) sum[w] += q.it.count[w];
  }
  assert.ok(sum.put > 300 && sum.thrown > 3 && sum.fits > 30 && sum.out > 5 && sum.lost > 0, `they tried it all: ${JSON.stringify(sum)}`);
});
