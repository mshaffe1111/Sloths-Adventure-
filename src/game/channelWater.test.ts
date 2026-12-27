/** channelWater: the green water in an old channel (7-3). It is a look: the row's edges, its top and what it does stay the row's own. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import AT from '../assets/w7/channel.json' with { type: 'json' };
import CARVE from '../assets/w7/carve.json' with { type: 'json' };
import { layout73, MARKS_73 } from './direct/level73.ts';
import { CHAIR } from './chairWall.ts';
import { CARVE_SIZE } from './carvedStone.ts';

// (a picture that is there at once, and canvases that say what is stamped on them)
class Pic { onload: (() => void) | null = null; onerror: (() => void) | null = null; set src(_: string) { queueMicrotask(() => this.onload?.()); } }
type Stamp = { x: number; y: number; w: number; h: number; sx: number; sw: number; a: number; wide: number };
const pen = () => { const out: Stamp[] = [], fills: Array<{ x: number; y: number; w: number; h: number }> = []; const g = { globalAlpha: 1, fillStyle: '', drawImage: (c: { width: number }, sx: number, _sy: number, sw: number, _sh: number, x?: number, y?: number, w?: number, h?: number) => { out.push(w === undefined ? { x: sx, y: _sy, w: sw, h: _sh, sx: 0, sw: 0, a: g.globalAlpha, wide: c.width } : { x: x!, y: y!, w, h: h!, sx, sw, a: g.globalAlpha, wide: c.width }); }, fillRect: (x: number, y: number, w: number, h: number) => { fills.push({ x, y, w, h }); } }; return { g: g as unknown as CanvasRenderingContext2D, out, fills }; };
Object.assign(globalThis, { Image: Pic, document: { createElement: () => ({ width: 0, height: 0, getContext: () => ({ drawImage() {} }) }) } });
const { CHANNEL_LOOK, drawChannelBack, drawChannelFront, loadChannel } = await import('./channelWater.ts');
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
    const phase = (s: Stamp) => (((s.x - s.sx * (CHANNEL_LOOK.wave / AT.back[2])) % CHANNEL_LOOK.wave) + CHANNEL_LOOK.wave) % CHANNEL_LOOK.wave, waves = b.out.filter((s) => s.wide === AT.back[2] && s.h > 100);
    for (const s of f.out) assert.ok(waves.some((q) => { const d = Math.abs(phase(q) - phase(s)); return Math.min(d, CHANNEL_LOOK.wave - d) < 0.01 && q.y === s.y; }), 'the front has slipped off the back');
    assert.ok(Math.min(...f.out.map((s) => s.x)) >= row.x0 - 0.01 && Math.max(...f.out.map((s) => s.x + s.w)) <= row.x1 + 0.61);
    assert.ok(Math.min(...waves.map((s) => s.x)) <= row.x0 && Math.max(...waves.map((s) => s.x + s.w)) >= row.x1);
    // (nothing under it shows: from where the picture ends, one deep colour down to the view's foot)
    assert.ok(f.fills.some((q) => q.w > 700 && q.y + q.h >= all.y1 && q.y < row.y + 220));
    assert.equal(f.g.globalAlpha, 1);
  }
});
test('its far side: from the flag, where the water itself is under the picture, stone and falling water stand behind the chairs; it stays between the banks, ends in the water, and dries up with no drain', () => {
  const wet = { ...row, drains: [1100, 1500] }, v = { x0: 900, x1: 2000, y0: 0, y1: row.y - 270 }, f = pen(); drawChannelBack(f.g, wet, v, 4.2, 26);
  const wall = f.out.filter((s) => s.wide === CARVE.far[2]), falls = f.out.filter((s) => s.wide === CARVE.fall[2]);
  assert.ok(wall.length && Math.max(...wall.map((s) => s.x + s.w)) <= row.x1 + 0.01 && Math.max(...wall.map((s) => s.y + s.h)) <= v.y1 + 0.01);
  for (const x of wet.drains) assert.ok(falls.some((s) => s.x < x && s.x + s.w > x && s.y + s.h > v.y1 - 1), `no water falls at ${x}`);
  const low = pen(); drawChannelBack(low.g, wet, all, 4.2, 26); assert.ok(low.out.filter((s) => s.wide === CARVE.fall[2]).every((s) => s.y + s.h <= row.y + 6.01));
  const dry = pen(); drawChannelBack(dry.g, row, all, 4.2, 26); assert.equal(dry.out.filter((s) => s.wide === CARVE.fall[2]).length, 0); assert.equal(low.g.globalAlpha, 1);
});
test('out of the view nothing is stamped, and in it only a few', () => {
  const far = pen(); drawChannelBack(far.g, row, { x0: 3000, x1: 3400, y0: 0, y1: 900 }, 3, 26); drawChannelFront(far.g, row, { x0: 3000, x1: 3400, y0: 0, y1: 900 }, 3); assert.equal(far.out.length, 0);
  const near = pen(), v = { x0: 1300, x1: 1700, y0: 0, y1: 900 }; drawChannelBack(near.g, { ...row, drains: [1500] }, v, 3, 26); drawChannelFront(near.g, row, v, 3); assert.ok(near.out.length <= 20, `${near.out.length}`);
});
test('7-3: the channel wears it, on both settings, and it changes nothing about the water', () => {
  for (const s of ['normal', 'easy'] as const) {
    const L = layout73(s), M = MARKS_73[s], w = L.beats.flatMap((b) => b.water ?? []); assert.equal(w.length, 1);
    assert.deepEqual({ ...w[0], look: undefined, drains: undefined }, { kind: 'gray', x0: M.edge, x1: M.bank, y: M.court + 40, bed: M.court + 300, look: undefined, drains: undefined }); assert.equal(w[0].look, 'channel');
    // (its drains fall between the chairs, never behind one: a chair is 84 wide)
    for (const x of w[0].drains!) assert.ok([M.frog, M.elephant, M.monkey].every((c) => Math.abs(c.x - x) >= CHAIR.w / 2 + 25) && x - 34 > M.edge, `${s}: ${x}`);
    // (its near bank is the carved wall: as wide as that floor, sharp at the water, and down to the level's foot, so no other earth shows under it)
    const f = L.beats.flatMap((b) => b.floors ?? []).filter((q) => q.stone === 'terrace'); assert.equal(f.length, 1);
    assert.deepEqual([f[0].x0, f[0].x1, f[0].y], [M.dip[1], M.edge, M.terrace]); assert.equal(f[0].x1 - f[0].x0, CARVE_SIZE.terrace[0]); assert.ok(M.terrace + CARVE_SIZE.terrace[1] >= L.height);
  }
});
