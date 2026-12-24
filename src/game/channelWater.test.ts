/** channelWater: the green water in an old channel (7-3). It is a look: the row's edges, its top and what it does stay the row's own. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import AT from '../assets/w7/channel.json' with { type: 'json' };
import { layout73, MARKS_73 } from './direct/level73.ts';
import { CHAIR } from './chairWall.ts';

// (a picture that is there at once, and canvases that say what is stamped on them)
class Pic { onload: (() => void) | null = null; onerror: (() => void) | null = null; set src(_: string) { queueMicrotask(() => this.onload?.()); } }
type Stamp = { x: number; y: number; w: number; h: number; sx: number; sw: number; a: number };
const pen = () => { const out: Stamp[] = [], fills: Array<{ x: number; y: number; w: number; h: number }> = []; const g = { globalAlpha: 1, fillStyle: '', drawImage: (_: unknown, sx: number, _sy: number, sw: number, _sh: number, x: number, y: number, w: number, h: number) => { if (w !== undefined) out.push({ x, y, w, h, sx, sw, a: g.globalAlpha }); }, fillRect: (x: number, y: number, w: number, h: number) => { fills.push({ x, y, w, h }); } }; return { g: g as unknown as CanvasRenderingContext2D, out, fills }; };
Object.assign(globalThis, { Image: Pic, document: { createElement: () => ({ width: 0, height: 0, getContext: () => ({ drawImage() {} }) }) } });
const { CHANNEL_LOOK, drawChannelBack, drawChannelFront, loadChannel, standsIn } = await import('./channelWater.ts');
const row = { x0: 1000, x1: 1900, y: 500 }, all = { x0: 900, x1: 2000, y0: 0, y1: 900 };

test('until its picture is in it draws nothing and says so: the old look stands', () => {
  const { g, out } = pen(); assert.equal(drawChannelBack(g, row, all, 0, 26), false); assert.equal(drawChannelFront(g, row, all, 0), false); assert.equal(out.length, 0);
});
test('its parts lie inside the sheet, and the sheet is the size the parts were cut for', () => {
  const b = readFileSync(new URL('../assets/w7/channel.webp', import.meta.url)), at = b.indexOf('VP8X'), w = 1 + b.readUIntLE(at + 12, 3), h = 1 + b.readUIntLE(at + 15, 3);
  for (const n of ['back', 'front', 'leaves'] as const) { const [x, y, pw, ph] = AT[n]; assert.ok(x >= 0 && y >= 0 && x + pw <= w && y + ph <= h, n); }
  assert.deepEqual(AT.back.slice(2), AT.front.slice(2));
});
test('both pictures of it are one water: the front lies over the back to the pixel at every moment, from bank to bank, and never past its own ends', async () => {
  loadChannel(); await new Promise((r) => setTimeout(r, 5)); assert.ok(loadChannel());
  for (const t of [0, 1.7, 33.3, 612.4]) {
    const b = pen(), f = pen(); assert.ok(drawChannelBack(b.g, row, all, t, 26)); assert.ok(drawChannelFront(f.g, row, all, t));
    const phase = (s: Stamp) => (((s.x - s.sx * (CHANNEL_LOOK.wave / AT.back[2])) % CHANNEL_LOOK.wave) + CHANNEL_LOOK.wave) % CHANNEL_LOOK.wave, waves = b.out.filter((s) => s.h > 100);
    for (const s of f.out) assert.ok(waves.some((q) => { const d = Math.abs(phase(q) - phase(s)); return Math.min(d, CHANNEL_LOOK.wave - d) < 0.01 && q.y === s.y; }), 'the front has slipped off the back');
    assert.ok(Math.min(...f.out.map((s) => s.x)) >= row.x0 - 0.01 && Math.max(...f.out.map((s) => s.x + s.w)) <= row.x1 + 0.61);
    assert.ok(Math.min(...waves.map((s) => s.x)) <= row.x0 && Math.max(...waves.map((s) => s.x + s.w)) >= row.x1);
    // (nothing under it shows: from where the picture ends, one deep colour down to the view's foot)
    assert.ok(f.fills.some((q) => q.w > 700 && q.y + q.h >= all.y1 && q.y < row.y + 220));
    assert.equal(f.g.globalAlpha, 1);
  }
});
test('at a wall that stands close to the bank it stops clean at the wall\'s side, and melts only over the bank\'s face', () => {
  const { g, out } = pen(); drawChannelFront(g, row, all, 0, [[1640, 1885]]);
  assert.ok(out.filter((s) => s.a < 1 && s.x > 1500).every((s) => s.x >= 1884.9)); assert.ok(out.some((s) => s.a === 1 && s.x + s.w >= 1885));
});
test('out of the view nothing is stamped, and in it only a few', () => {
  const far = pen(); drawChannelBack(far.g, row, { x0: 3000, x1: 3400, y0: 0, y1: 900 }, 3, 26); drawChannelFront(far.g, row, { x0: 3000, x1: 3400, y0: 0, y1: 900 }, 3); assert.equal(far.out.length, 0);
  const near = pen(), v = { x0: 1300, x1: 1700, y0: 0, y1: 900 }; drawChannelBack(near.g, row, v, 3, 26); drawChannelFront(near.g, row, v, 3); assert.ok(near.out.length <= 9, `${near.out.length}`);
});
test('7-3: the channel wears it, on both settings, and it changes nothing about the water', () => {
  for (const s of ['normal', 'easy'] as const) {
    const L = layout73(s), M = MARKS_73[s], w = L.beats.flatMap((b) => b.water ?? []); assert.equal(w.length, 1);
    assert.deepEqual({ ...w[0], look: undefined }, { kind: 'gray', x0: M.edge, x1: M.bank, y: M.court + 40, bed: M.court + 300, look: undefined }); assert.equal(w[0].look, 'channel');
    assert.deepEqual(standsIn(w[0], [M.up, M.down, M.ten].map((x) => ({ x, wide: CHAIR.cols * CHAIR.col }))), [[M.down, M.down + CHAIR.cols * CHAIR.col]]);
  }
});
