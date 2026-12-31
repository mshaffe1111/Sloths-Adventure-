/**
 * 4-6'S LOOK, the engine's draw (ENG-46C; the lead's look at DIRECT-46's stills 05, 07, 16 and the rest):
 *   - HER under a lip or beside his ride is drawn BEHIND him: on the 'world' layer, last in it (over her lane and her wake), never 'front';
 *   - her WAKE is one strip up the column: each piece starts where the last ended (no overlap: a lighter line at every join; no step: one
 *     sheared column), its foot and its top fade out (no stair at its foot, no hard rectangle under its crown), and its painting CLIMBS
 *     (it ran down the column, like falling water);
 *   - her LANE is drawn from the lane picture with its channel shaded (a baked copy, not the clear picture: white on white over a fall);
 *   - the REST NOOK: only under a roof over a story panel (a thin shelf reaching well past the panel both ways), nowhere else.
 * The pictures "load" here (a stand-in Image that loads at once), so the draw calls can be read.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DIVE_PIECE, type DivePiece } from './pieces/divePiece.ts';
import { findNooks, NOOK, NOOK_PIECE } from './pieces/nookPiece.ts';
import { DIVE_LINE_TOY, DIVE_TOYS, DIVE_WAKE_TOY } from './direct/diveHarness.ts';
import { builtStageKeys, type BuiltStage } from './stageManifest.ts';
import { plainUrls } from './plainSheets.ts';
import { NOOK_ART, NOOK_INV, nookArtUrls } from './nookArt.ts';
import { loadInventory } from './art/catalogFiles.ts';
import { divePic } from './diveArt.ts';
import type { Platform } from './types.ts';

const layOf = (id: string) => DIVE_TOYS.find(([t]) => t === id)![1];
type Call = { k: string; a: unknown[]; m: number[] };
type Piece = DivePiece & { step(dt: number, h: unknown): void; draw(c: unknown, l: string, h: unknown): void };

/** a recording canvas: every call with the transform in force (a, b, c, d, e, f), kept through save/restore */
function recorder() {
  const calls: Call[] = [];
  let m = [1, 0, 0, 1, 0, 0];
  const kept: number[][] = [];
  const mul = (n: number[]) => { const [a, b, c, d, e, f] = m; m = [a * n[0] + c * n[1], b * n[0] + d * n[1], a * n[2] + c * n[3], b * n[2] + d * n[3], a * n[4] + c * n[5] + e, b * n[4] + d * n[5] + f]; };
  const ctx = new Proxy({ globalAlpha: 1 } as Record<string | symbol, unknown>, {
    get(o, k) {
      if (k in o) return o[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop() {} });
      if (k === 'save') return () => { kept.push(m); };
      if (k === 'restore') return () => { m = kept.pop() ?? m; };
      if (k === 'translate') return (x: number, y: number) => mul([1, 0, 0, 1, x, y]);
      if (k === 'scale') return (x: number, y: number) => mul([x, 0, 0, y, 0, 0]);
      if (k === 'rotate') return (r: number) => mul([Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]);
      if (k === 'transform') return (...n: number[]) => mul(n);
      if (k === 'getTransform') return () => ({ a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5] });
      return (...a: unknown[]) => { calls.push({ k: String(k), a: [...a, o.globalAlpha], m: [...m] }); };
    },
    set(o, k, v) { o[k] = v; return true; },
  });
  return { ctx, calls };
}

/** pictures that load at once (the stand-in Image), for the body of `f` */
async function withPictures(f: (made: object[]) => void | Promise<void>) {
  const made: object[] = [];
  const g = globalThis as { Image?: unknown };
  const had = g.Image;
  g.Image = class { onload: (() => void) | null = null; onerror: (() => void) | null = null; width = 400; height = 800; naturalWidth = 400; naturalHeight = 800; complete = true; private s = '';
    constructor() { made.push(this); }
    get src() { return this.s; }
    set src(v: string) { this.s = v; setTimeout(() => this.onload?.(), 0); } };
  try { await f(made); } finally { g.Image = had; }
}

test('her dive is drawn BEHIND him: on the world layer, last in it, over her lane and her wake; no front layer', async () => {
  await withPictures(async () => {
    const st = layDirect(threadFixtureLevel(DIVE_LINE_TOY), layOf(DIVE_LINE_TOY)('normal'), 'normal');
    const piece = DIVE_PIECE.start(st as never, undefined as never) as unknown as Piece;
    await new Promise((r) => setTimeout(r, 20));
    assert.ok(!piece.layers.includes('front'), `layers ${piece.layers.join(', ')}: nothing over him`);
    const d = st.dives![0];
    const host = { t: 0, easy: false, player: { x: d.to.x, y: d.to.y + 200, height: 60, grounded: true }, platforms: [], say() {}, focus() {}, frame() {},
      view: { x: d.to.x - 422, y: d.to.y - 300, w: 844, h: 390, zoom: 1 } };
    // (mid-dive: her body down her line, her lane fading under her)
    host.t = d.offset + d.tell + d.dive * 0.6;
    piece.step(1 / 30, host);
    assert.equal(piece.phase(0).phase, 'dive');
    const { ctx, calls } = recorder();
    piece.draw(ctx, 'world', host);
    const pics = calls.filter((q) => q.k === 'drawImage');
    assert.ok(pics.length >= 2, `her lane and her body are drawn (${pics.length})`);
    // (her body is one whole picture, drawn last: 5 arguments and the alpha)
    assert.equal(pics[pics.length - 1].a.length, 6, 'her body last in the world layer');
  });
});

test('her wake: one strip up the column, each piece starting where the last ended, its ends faded, its painting climbing', async () => {
  await withPictures(async () => {
    const st = layDirect(threadFixtureLevel(DIVE_WAKE_TOY), layOf(DIVE_WAKE_TOY)('normal'), 'normal');
    const piece = DIVE_PIECE.start(st as never, undefined as never) as unknown as Piece;
    await new Promise((r) => setTimeout(r, 20));
    const d = st.dives![0];
    const host = { t: 0, easy: false, player: { x: d.wake.x0 - 300, y: d.wake.bottom, height: 60, grounded: true }, platforms: [], say() {}, focus() {}, frame() {},
      view: { x: d.wake.x0 - 300, y: d.wake.top - 100, w: 844, h: 2000, zoom: 1 } };
    const strip = (t: number) => {
      host.t = t;
      piece.step(1 / 30, host);
      assert.equal(piece.phase(0).phase, 'wake');
      const { ctx, calls } = recorder();
      piece.draw(ctx, 'world', host);
      // (the wake's tile pieces: 9 arguments, the source cut in rows, drawn at the column's width)
      return calls.filter((q) => q.k === 'drawImage' && q.a.length === 10 && Math.abs((q.a[7] as number) - (d.wake.x1 - d.wake.x0)) < 1)
        .map((q) => ({ sy: q.a[2] as number, sh: q.a[4] as number, y: q.a[6] as number, h: q.a[8] as number, alpha: q.a[9] as number }));
    };
    const t0 = d.offset + d.tell + d.dive + d.wake.time * 0.4;
    const s = strip(t0);
    assert.ok(s.length >= 3, `the column is drawn (${s.length} pieces)`);
    for (let k = 1; k < s.length; k++) assert.ok(Math.abs(s[k].y - (s[k - 1].y + s[k - 1].h)) < 1e-6, `piece ${k} starts where piece ${k - 1} ended (${s[k - 1].y + s[k - 1].h} -> ${s[k].y})`);
    assert.ok(s[s.length - 1].y + s[s.length - 1].h <= d.wake.bottom + 1e-6, 'never under the floor it rises from');
    assert.ok(s[0].alpha < 0.5 && s[s.length - 1].alpha < 0.5, `its top and foot fade (${s[0].alpha.toFixed(2)}, ${s[s.length - 1].alpha.toFixed(2)})`);
    assert.ok(Math.max(...s.map((q) => q.alpha)) > 0.9, 'whole in its middle');
    // (a moment later, the painting at the same height comes from further down the picture: it climbs)
    const at = (pieces: typeof s, y: number) => { const q = pieces.find((p) => y >= p.y && y < p.y + p.h)!; return q.sy + ((y - q.y) / q.h) * q.sh; };
    const y = (d.wake.top + d.wake.bottom) / 2, later = strip(t0 + 0.05);
    const a = at(s, y), b = at(later, y);
    assert.ok(b > a || a - b > 200, `the painting climbs (source row at the column's middle ${a.toFixed(1)} -> ${b.toFixed(1)})`);
  });
});

test('her lane is drawn from the shaded lane picture (baked once), not the clear one', async () => {
  await withPictures(async (made) => {
    const st = layDirect(threadFixtureLevel(DIVE_LINE_TOY), layOf(DIVE_LINE_TOY)('normal'), 'normal');
    const piece = DIVE_PIECE.start(st as never, undefined as never) as unknown as Piece;
    await new Promise((r) => setTimeout(r, 20));
    const d = st.dives![0];
    const host = { t: d.offset + d.tell * 0.9, easy: false, player: { x: d.to.x - 400, y: d.to.y, height: 60, grounded: true }, platforms: [], say() {}, focus() {}, frame() {},
      view: { x: d.to.x - 422, y: d.to.y - 300, w: 844, h: 390, zoom: 1 } };
    piece.step(1 / 30, host);
    assert.equal(piece.phase(0).phase, 'tell');
    const { ctx, calls } = recorder();
    piece.draw(ctx, 'world', host);
    const lane = calls.filter((q) => q.k === 'drawImage');
    assert.ok(lane.length > 0, 'her lane is drawn');
    const clear = divePic('laneTile');
    assert.ok(clear, 'the lane picture is in');
    for (const q of lane) assert.ok(!made.includes(q.a[0] as object) && q.a[0] !== clear, 'from the baked, shaded copy, not the clear picture');
    const first = lane[0].a[0];
    piece.draw(recorder().ctx, 'world', host);
    const again = recorder();
    piece.draw(again.ctx, 'world', host);
    assert.equal(again.calls.find((q) => q.k === 'drawImage')?.a[0], first, 'baked once, the same copy every frame');
  });
});

test('the rest nook: only under a ROOF over a story panel (thin, at roof height, reaching well past the panel both ways)', () => {
  const plat = (x: number, y: number, width: number, height = 40) => ({ id: 1, x, y, width, height, type: 'solid' }) as unknown as Platform;
  const panel = { x: 1000, y: 2000 };
  assert.deepEqual(findNooks([panel], [plat(700, 1780, 700)]), [{ x0: 700, x1: 1400, top: 1780, under: 1820, floor: 2000 }], 'a roof over the panel');
  assert.deepEqual(findNooks([panel], [plat(800, 1780, 375)]), [], 'a ledge he hops to (the panel near one end): no nook');
  assert.deepEqual(findNooks([panel], [plat(700, 1780, 700, 300)]), [], 'a thick block over him: no nook');
  assert.deepEqual(findNooks([panel], [plat(700, 2000 - NOOK.up[1] - 40, 700)]), [], 'too high to be his roof');
  assert.deepEqual(findNooks([panel], [plat(700, 2000 - NOOK.up[0] + 20, 700)]), [], 'too low to stand under');
  assert.deepEqual(findNooks(undefined, [plat(700, 1780, 700)]), [], 'no panel, no nook');
  // (the piece starts only where there is one, and its picture is loaded before the first frame)
  const st = { platforms: [plat(700, 1780, 700)], panels: [panel], enemies: [], vines: [], collectibles: [], config: { worldIndex: 4, id: 'toy' } };
  assert.ok(NOOK_PIECE.start(st as never, undefined as never), 'the nook piece on a stage with a roof over its panel');
  assert.equal(NOOK_PIECE.start({ ...st, panels: [] } as never, undefined as never), null, 'none without');
  const keys = builtStageKeys(st as unknown as BuiltStage);
  assert.ok(keys.includes('nook-art'), 'its picture is asked for');
  for (const u of nookArtUrls()) assert.ok(plainUrls(keys).includes(u), u);
  assert.ok(!builtStageKeys({ ...st, panels: [] } as unknown as BuiltStage).includes('nook-art'));
});

test('the rest nook\'s picture: in the game at 2x its world size, with its catalog row', async () => {
  const cast = await loadInventory('cast');
  const r = cast.byId(NOOK_INV);
  assert.ok(r, `${NOOK_INV} is in the inventory`);
  assert.equal(r!.file, 'src/assets/w4-46/rest-nook.webp');
  assert.deepEqual([r!.w, r!.h], [NOOK_ART.w * 2, Math.round(NOOK_ART.h * 2)], 'its pixels are 2x its world size');
  assert.equal(r!.status, 'in game');
  assert.ok(NOOK_ART.under < NOOK_ART.floor, 'its overhang is over its floor');
});
