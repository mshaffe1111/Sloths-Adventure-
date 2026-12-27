/** WHERE IT GLOWS HE CAN STAND (darkTops.ts, the lead 12-23): one rim of light on every top in World 6's dark, gone where light falls, and nearly free. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DARK_TOPS, drawDarkTops, openTop, rimAt, type DarkTop } from './darkTops.ts';

const top = (o: Partial<DarkTop>): DarkTop => ({ x: 0, y: 500, width: 400, height: 60, type: 'solid', ...o });
const view = { x: 0, y: 0, w: 390, h: 844 };
function laid(tops: DarkTop[], lit: (x: number, y: number) => number, a = 1, v = view, own = false, waters: Parameters<typeof drawDarkTops>[6] = []) {
  const out: Array<{ x: number; y: number; w: number; k: number }> = [], ctx = { globalAlpha: 1, drawImage(...n: number[]) { out.push({ x: n[5], y: n[6], w: n[7], k: this.globalAlpha }); } };
  drawDarkTops(ctx as unknown as CanvasRenderingContext2D, tops, v, lit, a, own, waters);
  assert.equal(ctx.globalAlpha, 1);
  return out;
}

test('full in the dark, gone in the light, and softly between', () => {
  assert.equal(rimAt(0.1), 1);
  assert.equal(rimAt(0.4), 1, 'the roof\'s own dark');
  assert.equal(rimAt(1), 0);
  assert.equal(rimAt(0.7), 1, "a root, that keeps a little light of its own in the veil");
  assert.ok(rimAt(0.84) > 0.3 && rimAt(0.84) < 0.7);
  assert.equal(laid([top({})], () => 1).length, 0, 'nothing laid in the light');
  const l = laid([top({ width: 390 })], (x) => (x < 200 ? 0.4 : 1));
  assert.ok(l.every((q) => q.x < 230) && l.some((q) => q.k > 0.95 && q.w > 60));
});

test('a top he can stand on, and nothing else: no water\'s bed, no board that breaks, no animal\'s back, no floor a tide is over, no top under a higher bank', () => {
  for (const q of [{ bed: true as const }, { broken: true }, { tide: 'under' as const }, { mud: {} }, { type: 'fragile' }, { type: 'moving' }, { type: 'bouncy' }, { art: 'kit' }, { bars: true as const }]) assert.deepEqual(openTop(top(q), []), []);
  const low = top({}), high = top({ x: 150, y: 420, width: 100, height: 300 });
  assert.deepEqual(openTop(low, [low, high]), [[0, 150], [250, 400]]);
  assert.deepEqual(openTop(low, [low, top({ y: 300, height: 40 })]), [[0, 400]], 'a board high over it hides nothing');
});

test('nothing under a water\'s top glows, whatever it is called: a bed under plain gray, or a bank\'s foot that runs on into it; a root over it does', () => {
  const gray = [{ x0: 100, x1: 700, y: 480 }], bed = top({ x: 60, width: 680, y: 700 });
  assert.deepEqual(openTop(bed, [bed, top({ x: 0, width: 100, y: 470, height: 400 }), top({ x: 700, width: 200, y: 470, height: 400 })], gray), []);
  assert.deepEqual(openTop(top({ x: 0, width: 300, y: 500 }), [], gray), [[0, 100]], 'the dry part of a low step');
  assert.deepEqual(openTop(top({ x: 300, width: 120, y: 460, height: 54 }), [], gray), [[300, 420]], 'a root over the water');
  assert.ok(laid([top({ x: 100, width: 600, y: 700 })], () => 0.2, 1, view).length > 0, 'told of no water it would');
  assert.equal(laid([top({ x: 100, width: 600, y: 700 })], () => 0.2, 1, view, false, gray).length, 0);
});

test('it never runs past his footing, thins out at its ends, and costs a few small stamps', () => {
  const p = top({ x: 60, width: 220 }), l = laid([p], () => 0.3);
  assert.ok(Math.min(...l.map((q) => q.x)) >= 60 - 0.01 && Math.max(...l.map((q) => q.x + q.w)) <= 280.01);
  assert.ok(l[0].k < 0.5 && l[l.length - 1].k < 0.5 && Math.max(...l.map((q) => q.k)) === 1);
  const busy = laid([0, 1, 2, 3].map((n) => top({ x: n * 90, y: 300 + n * 90, width: 180 })), () => 0.3);
  assert.ok(busy.length <= 64, `${busy.length} stamps`);
  assert.ok(busy.reduce((a, q) => a + q.w * 34, 0) < 390 * 844 * 0.09, 'under a tenth of the view');
});

test('in a night he lights himself: a breath on the banks, and nothing at all on a root or a board, or it would show him the next one before the light does', () => {
  assert.ok(DARK_TOPS.breath <= 0.35);
  const bank = laid([top({ height: 400 })], () => 0.2, 1, view, true);
  assert.ok(bank.length > 0 && Math.max(...bank.map((q) => q.k)) <= DARK_TOPS.breath + 0.03);
  for (const q of [{ height: 54, art: 'stilt' }, { height: 100, art: 'stilt' }, { height: 38, art: 'claw' }, { height: 24, art: 'deck' }]) assert.equal(laid([top(q)], () => 0.2, 1, view, true).length, 0);
});
