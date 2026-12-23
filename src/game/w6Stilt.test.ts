/** WORLD 6'S STILTS (w6Stilt.ts): one post with no joint in it, lashed under its deck, behind what it stands behind, its foot gone in the water */
import test from 'node:test';
import assert from 'node:assert/strict';
import { headlessCanvas } from './headlessDom.ts';
import { FOOT, footPlain, shaftWalk, STILT, stiltCut, underWater, type Stilt } from './w6Stilt.ts';
import { OpenWaterPiece } from './pieces/openWaterPiece.ts';
import { brokenRope, PlankPiece } from './pieces/plankPiece.ts';
import { plankFault } from './plankWalk.ts';
import { waterFaults } from './openWater.ts';
import type { GeneratedStage } from './stageGenerator.ts';

/** the rows a walk lays, one after another */
const rows = (v: 0 | 1) => shaftWalk(v).flatMap(([row, n, up]) => Array.from({ length: n }, (_, i) => (up ? row + n - 1 - i : row + i)));
test('the shaft: every row laid is next to the one before it in the paint, from the head\'s last row on and round into itself again: no step anywhere, at any height', () => {
  for (const v of [0, 1] as const) {
    const all = rows(v);
    assert.ok(all.length >= STILT.tile, `${all.length} rows`);
    let was: number = STILT.end - 1;
    for (const r of [...all, ...all]) { assert.ok(Math.abs(r - was) <= 1, `post ${v}: row ${was} then ${r}`); was = r; }
    assert.ok(Math.min(...all) >= STILT.turn[0] && Math.max(...all) < STILT.end, 'the shaft\'s own rows, none of the lashing');
  }
});
test('it turns at a new place each time: no two turns running alike', () => {
  for (const v of [0, 1] as const) { const ups = shaftWalk(v).filter((q) => q[2]).map((q) => `${q[0]}:${q[1]}`); for (let i = 1; i < ups.length; i++) assert.notEqual(ups[i], ups[i - 1]); }
});
test('its foot: plainest at the top of the water, fainter all the way down, and nothing left where it ends in the gray', () => {
  for (let u = 0.1; u <= 1.001; u += 0.1) assert.ok(footPlain(true, u) < footPlain(true, u - 0.1));
  assert.ok(footPlain(true, 1) < 1e-9);
});
const plat = (x: number, y: number, width: number, height: number) => ({ id: `${x}:${y}`, x, y, width, height, type: 'solid' });
const laid = (dress: object[]) => (new OpenWaterPiece({
  openWater: [{ kind: 'gray', x0: 0, x1: 1000, y: 1600, bed: 1800, dress }], platforms: [plat(100, 1400, 100, 24), plat(90, 1500, 120, 24), plat(1000, 1560, 400, 300)],
} as unknown as GeneratedStage) as unknown as { stilts: Array<{ post: Stilt; earth: boolean; behind?: Stilt; by?: { y: number } }>; dress: Array<Array<{ n: string }>> });
test('lashed under the planks it holds, wherever behind them the level laid it from; one that holds none begins where it was laid', () => {
  const s = laid([{ n: 'stilt', x: 120, b: 1414, w: 28, foot: 1626 }, { n: 'stilt', x: 180, b: 1400, w: 28, foot: 1626 }, { n: 'stilt', x: 600, b: 1300, w: 28, foot: 1626 }, { n: 'cattails', x: 300, b: 1600, w: 90 }]);
  const top = (x: number) => s.stilts.find((q) => q.post.x === x)!.post.top;
  assert.equal(top(120), top(180)); assert.ok(top(120) > 1424 && top(120) < 1440, `${top(120)}`); assert.equal(top(600), 1300);
  assert.deepEqual(s.dress[0].map((d) => d.n), ['cattails'], 'no stilt is left among what is drawn in front of the decks');
});
test('a taller stand\'s posts are drawn before a lower one\'s, however the level lists them', () => {
  const s = laid([{ n: 'stilt', x: 125, b: 1514, w: 28, foot: 1626 }, { n: 'stilt', x: 120, b: 1414, w: 28, foot: 1626 }]);
  assert.deepEqual(s.stilts.map((q) => q.post.x), [120, 125]);
});
test('on the ground its foot goes on into the earth in front of it; at the very end of a bank, on down behind it into the water', () => {
  const s = laid([{ n: 'stilt', x: 1200, b: 1300, w: 28, foot: 1566 }, { n: 'stilt', x: 1004, b: 1300, w: 28, foot: 1566 }]), at = (x: number) => s.stilts.find((q) => q.post.x === x)!;
  assert.ok(at(1200).earth && at(1200).behind!.foot > 1590 && !at(1200).by);
  assert.ok(at(1004).earth && at(1004).by!.y === 1600 && at(1004).behind!.foot >= 1600 + FOOT.gray, 'till the gray has it');
});
test('no post is drawn from a picture more than 2.5 times its size (the draw check counts those), the thinnest the levels lay among them', () => {
  for (const w of [14, 16, 20, 23, 24, 25, 28, 40, 62]) { const k = w / STILT.w; assert.ok(stiltCut(k) / k <= 2.5 && stiltCut(k) / k >= 0.99, `${w} wide: ${(stiltCut(k) / k).toFixed(2)}`); }
});
test('a sea that comes up over the very planks: the whole post is seen under it, down to its foot; one still under its top, from there; none where it is dry', () => {
  const p: Stilt = { x: 0, top: 833, foot: 1346, w: 18, v: 0 }, sea = (y: number) => ({ y, deep: 1346 - y, gray: false, moves: true });
  assert.deepEqual(underWater(p, sea(820)), [833, 1346]);
  assert.deepEqual(underWater(p, sea(1100)), [1100, 1346]);
  assert.equal(underWater(p, sea(1400)), null);
});
test('THE ORDER: the pictures a water is dressed in, then the posts, both before any floor is drawn (layer \'back\'); nothing of either in a layer drawn after the floors', async () => {
  const g = globalThis as Record<string, unknown>, was = [g.Image, g.document];
  g.Image = class { onload?: () => void; url = ''; naturalWidth = 2048; naturalHeight = 2048; set src(u: string) { this.url = u; setTimeout(() => this.onload?.(), 0); } get src() { return this.url; } };
  g.document = { createElement: () => headlessCanvas(), addEventListener: () => undefined };
  try {
    const { stiltArtReady } = await import('./w6StiltArt.ts');
    for (let i = 0; i < 50 && !stiltArtReady(); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(stiltArtReady());
    const dress = [{ n: 'stilt', x: 120, b: 1414, w: 28, foot: 1626 }, { n: 'cattails', x: 150, b: 1600, w: 90 }, { n: 'stilt', x: 1200, b: 1300, w: 28, foot: 1566 }];
    const piece = laid(dress) as unknown as { draw: (c: unknown, layer: string, host: unknown) => void };
    const by: Record<string, string[]> = {};
    for (const layer of ['far', 'under', 'back', 'world', 'front']) {
      const list: string[] = (by[layer] = []), ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
        get: (o, k: string) => (k in o ? o[k] : k === 'drawImage' ? (im: { url?: string; width?: number }) => list.push(/w6c\./.test(im.url ?? '') ? 'picture' : im.url === undefined && im.width !== undefined ? 'post' : 'other') : k === 'getTransform' ? () => ({ a: 1, e: 0, f: 0 }) : k.startsWith('create') ? () => ({ addColorStop: () => undefined }) : () => undefined),
        set: (o, k: string, v) => { o[k] = v; return true; },
      });
      if (layer === 'far' || layer === 'front') continue; // (the water's own top is drawn over what stands in it: not this test's)
      piece.draw(ctx, layer, { view: { x: -200, y: 1000, w: 2000, h: 1000, zoom: 1 }, t: 0, player: { x: 0, y: 0 } });
    }
    assert.ok(by.back.includes('picture') && by.back.includes('post'), JSON.stringify(by));
    assert.ok(by.back.lastIndexOf('picture') < by.back.indexOf('post'), 'the pictures first, then the posts');
    assert.ok(by.under.length > 0, 'the one on dry ground, behind the earth');
    assert.ok(!by.world.includes('picture') && !by.world.includes('post'), 'nothing of either over the floors');
  } finally { [g.Image, g.document] = was; }
});
test('planks on the old rope: said on planks or a hung board only, and tied some way over them', () => {
  const f = { x0: 0, x1: 170, y: 1130, crumble: true, thin: 22, planks: true as const };
  assert.equal(plankFault({ ...f, ropes: true }), null);
  assert.equal(plankFault({ ...f, ropes: 800 }), null);
  assert.match(plankFault({ ...f, ropes: 1110 })!, /no way over it/);
  assert.match(plankFault({ x0: 0, x1: 170, y: 1130, thin: 22, ropes: true })!, /hangs on none/);
});
test('what planks hang on is tied where the level says; else to the floor over them, or out of sight', () => {
  const p = (ropes?: true | number) => ({ ...plat(400, 1130, 170, 22), id: 1, type: 'fragile', planks: true, ...(ropes !== undefined ? { ropes } : {}) }), roof = { ...plat(300, 600, 400, 40), id: 2 };
  const up = (all: object[], w: object) => (new PlankPiece({ platforms: [w, ...all] } as unknown as GeneratedStage, [w] as never, []) as unknown as { walks: Array<{ ends: Array<{ by: string; up: number }> }> }).walks[0].ends.map((e) => e.up);
  assert.deepEqual(up([roof], p(800)), [800, 800]);
  assert.deepEqual(up([roof], p(true)), [636, 636]);
  assert.deepEqual(up([], p()), [-Infinity, -Infinity]);
});
test('a root still wet from the water: laid on that root alone, from the water as it stands; refused in the waves, or up where he stands', () => {
  const row = (wet?: number) => ({ kind: 'clear' as const, x0: 0, x1: 1000, y: 1600, bed: 1900, roots: [{ x0: 100, x1: 400, up: 68 }, { x0: 600, x1: 940, up: 68, ...(wet !== undefined ? { wet } : {}) }] });
  const at = (new OpenWaterPiece({ openWater: [row(28)], platforms: [] } as unknown as GeneratedStage) as unknown as { roots: Array<Array<{ x: number; wet?: object }>> }).roots[0];
  assert.deepEqual(at.filter((q) => q.wet).map((q) => [q.x, q.wet]), [[600, { y: 1600, up: 28 }]]);
  const bad = (wet?: number) => waterFaults([row(wet)], [], { width: 1000, height: 2300 }).filter((f) => /wet/.test(f)).length;
  assert.deepEqual([bad(), bad(28), bad(6), bad(60)], [0, 0, 1, 1]);
});
test('a broken rope: as long all the way through its swing, lying as it lay when it lets go, hanging straight down once it is still', () => {
  const long = (q: ReadonlyArray<readonly [number, number]>) => q.slice(1).reduce((n, [x, y], i) => n + Math.hypot(x - q[i][0], y - q[i][1]), 0);
  for (const way of [1, -1]) for (let t = 0; t < 4; t += 0.1) { const q = brokenRope(50, 10, way, t, 112); assert.ok(Math.abs(long(q) - 112) < 1e-6); assert.deepEqual(q[0], [50, 10]); }
  const [, first] = brokenRope(0, 0, 1, 0, 112), end = brokenRope(0, 0, 1, 4, 112).at(-1)!;
  assert.ok(first[0] > 0 && Math.abs(end[0]) < 1 && Math.abs(end[1] - 112) < 1);
});
