/**
 * THE MIST'S PUFF FIELD NEVER STICKS (ENG-HANG, 12-17). drawBank draws its baked puff field (680 px, repeating across) a piece at a time
 * where the field wraps. At a fractional x and drift, wx - drift can land a float step under a wrap: the piece left to the wrap was
 * ~1e-12, under half a float step at x ~16,000, so wx + it was wx and the loop never moved (the page froze on 4-3 Easy sideways, the
 * CDP pause: sx / drawBank / drawMistBank / drawBack / render). Every call ends, and the pieces run end to end over the whole bank.
 * Bounded: the transform's `a` is read on every piece, so a stuck loop throws at the cap instead of hanging the test.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { W4Play } from './w4Play.ts';

const CAP = 200_000;

function recorder() {
  let reads = 0;
  const pieces: Array<[number, number, number]> = [];
  const m = { d: 1, e: 0, f: 0, get a() { if (++reads > CAP) throw new Error(`stuck: the transform read ${CAP} times in one bank`); return 1; } };
  const ctx = new Proxy({} as Record<string, unknown>, {
    get: (_o, k) => {
      if (k === 'getTransform') return () => m;
      if (k === 'createLinearGradient') return () => ({ addColorStop() {} });
      if (k === 'drawImage') return (_cv: unknown, _sx: number, _sy: number, _sw: number, _sh: number, X: number, Y: number, W: number) => { pieces.push([Y, X, X + W]); };
      return () => {};
    },
    set: () => true,
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, pieces, reset: () => { reads = 0; pieces.length = 0; } };
}

test('the puff field is drawn in pieces that end, run end to end, and cover the whole bank, at any time and x', () => {
  const w = new W4Play({} as never, [], []) as unknown as { drawBank: (...a: unknown[]) => void };
  const { ctx, pieces, reset } = recorder();
  const v = { x0: 14000, x1: 22000, y0: -200, y1: 200 };
  const bands = [{ top: 0, bottom: 64 }];
  let runs = 0;
  // (the first case is the one the search found sticking on the old loop: t 100.2 s, the bank from x 16,500.7)
  const cases: Array<[number, number]> = [[100.2, 16500.7]];
  for (let i = 0; i < 300; i++) for (const xa of [15000.3, 16000.4, 16879.4]) cases.push([100 + i / 30, xa]);
  for (const [t, xa] of cases) {
    const xb = xa + 3000;
    reset();
    w.drawBank(ctx, t, v, bands, () => 1, xa, xb);
    assert.ok(pieces.length > 0, `t ${t}, x ${xa}: the field is drawn`);
    // (row by row, the pieces run end to end from the bank's start to its end on whole pixels: no gap, no overlap)
    const rows = new Map<number, Array<[number, number]>>();
    for (const [y, a, b] of pieces) (rows.get(y) ?? rows.set(y, []).get(y)!).push([a, b]);
    for (const [y, ps] of rows) {
      assert.equal(ps[0][0], Math.round(xa), `t ${t}, x ${xa}, row ${y}: starts at the bank's start`);
      for (let k = 1; k < ps.length; k++) assert.equal(ps[k][0], ps[k - 1][1], `t ${t}, x ${xa}, row ${y}: piece ${k} starts where the last ended`);
      assert.equal(ps[ps.length - 1][1], Math.round(xb), `t ${t}, x ${xa}, row ${y}: ends at the bank's end`);
      assert.ok(ps.length <= Math.ceil((xb - xa) / 680) + 1, `t ${t}, x ${xa}, row ${y}: ${ps.length} pieces, one per wrap`);
    }
    runs++;
  }
  assert.equal(runs, cases.length);
});
