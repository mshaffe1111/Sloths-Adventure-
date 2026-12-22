/**
 * THE GREAT TREE (5-7; ENG-W5C 12-22, the lead's packet): the rows `greatTree`, `treeArch` (backdrop.ts) and `crown` (direct/lay.ts). The arch
 * is solid just where it is drawn and he walks through its opening, in the real engine; a tree is scenery only; each picture has its box's
 * shape, and one is one drawImage a frame, only its part in view; and the crown strips show in no stage that does not ask for them.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { chairToy } from './direct/chairsToy.ts';
import { CHAIR_TOY } from './direct/chairsHarness.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { backdropBox, backdropFaults, crownFaults, CROWN_WORLDS, GREAT_TREE, TREE_ARCH, type Backdrop } from './backdrop.ts';
import { drawTreeArt, warmTreeArt } from './greatTreeArt.ts';

const G = 5500, X = 1500;
const layout = (backdrops: Backdrop[], more: Partial<DirectLayout> = {}) => (_s: Setting): DirectLayout => ({
  width: 3000, height: 5800, spawn: { x: 160, floor: G }, exit: { x: 2800, floor: G },
  beats: [{ name: 'foot', x0: 0, x1: 3000, floors: [{ x0: 0, x1: 3000, y: G, style: 'moss_stone' }], backdrops }], ...more,
});
const TREE: Backdrop = { kind: 'greatTree', x: X, floor: G }, ARCH: Backdrop = { kind: 'treeArch', x: X, floor: G };
const lay = (l: (s: Setting) => DirectLayout, s: Setting = 'normal') => layDirect(threadFixtureLevel(CHAIR_TOY), l(s), s);

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: the great tree is scenery: he walks right past its roots; under the arch too; what is solid of the arch is just its drawn width, over its opening`, () => {
    const walk = (rows: Backdrop[]) => { const sim = chairToy(CHAIR_TOY, layout(rows), s); sim.stand(600, G); for (let i = 0; i < 30 * 12 && sim.p.x < 2400; i++) sim.frame({ right: true }); return sim; };
    assert.equal(lay(layout([TREE]), s).platforms.length, lay(layout([]), s).platforms.length, 'the tree lays nothing solid');
    assert.ok(walk([TREE]).p.x >= 2400);
    const sim = walk([TREE, ARCH]);
    assert.ok(sim.p.x >= 2400, `stopped at x ${sim.p.x.toFixed(0)}`);
    const box = backdropBox(ARCH), q = lay(layout([ARCH]), s).platforms.find((p) => p.art === 'kit')!;
    assert.deepEqual([q.x, q.width, q.y, q.y + q.height], [box.x, box.w, box.y, G - TREE_ARCH.high], 'solid = drawn, over the opening');
    // (and from the side, over its opening, it stops him: he flies at it and never gets into it)
    sim.fly(X - 200, G - 300, 260, 0);
    let far = 0;
    for (let i = 0; i < 40 && sim.p.y < G - 210; i++) { sim.frame({ right: true }); if (sim.p.y - 100 < q.y + q.height && sim.p.y < q.y + q.height) far = Math.max(far, sim.p.x); }
    assert.ok(far > 0 && far < q.x, `his middle got to ${far.toFixed(0)}, its side is ${q.x}`);
  });
}

test('faults: a tree over the edge or the top of the world, an arch on no floor, two trees; an arch in front of the tree is allowed; a crown in a world with no crown strips', () => {
  const floor = [{ x: 0, y: G, width: 3000 }], W = { width: 3000, height: 5800 };
  assert.deepEqual(backdropFaults([TREE, ARCH], floor, W), []);
  assert.deepEqual(backdropFaults([ARCH, TREE], floor, W), []);
  assert.match(backdropFaults([{ ...TREE, x: 600 }], floor, W).join(), /past the world/);
  assert.match(backdropFaults([{ ...TREE, floor: 5000 }], [{ x: 0, y: 5000, width: 3000 }], W).join(), /over the world's top/);
  assert.match(backdropFaults([{ ...ARCH, floor: G - 50 }], floor, W).join(), /no floor laid/);
  assert.match(backdropFaults([TREE, { ...TREE, x: X + 100 }], floor, W).join(), /overlaps/);
  assert.match(backdropFaults([ARCH, { ...ARCH, x: X + 100 }], floor, W).join(), /overlaps/);
  // (the row's height: the tree stands on its foot, taller or shorter by a tenth at most; nothing else takes one)
  assert.deepEqual(backdropFaults([{ ...TREE, tall: 5400 }], floor, W), []);
  assert.deepEqual([backdropBox({ ...TREE, tall: 5000 }).y, backdropBox({ ...TREE, tall: 5000 }).h], [G - 5000, 5000]);
  assert.match(backdropFaults([{ ...TREE, tall: 4000 }], floor, W).join(), /tall 4000/);
  assert.match(backdropFaults([{ ...ARCH, tall: 755 }], floor, W).join(), /only a great tree/);
  assert.deepEqual(crownFaults({ from: 340, over: 420 }, 5), []);
  assert.deepEqual(crownFaults(undefined, 3), []);
  assert.match(crownFaults({ from: 340, over: 420 }, 3).join(), /no crown strips/);
  assert.match(crownFaults({ from: 340, over: 0 }, 5).join(), /over 60 px/);
  assert.throws(() => lay(layout([TREE], { crown: { from: 0, over: 1 } })), /the crown/);
});

/** a WebP's size, from its header (these are VP8X: lossy with alpha) */
const size = (path: string) => { const b = readFileSync(new URL(path, import.meta.url)); assert.equal(b.toString('ascii', 12, 16), 'VP8X'); return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) }; };
test('the pictures: each has its box\'s own shape (never stretched), and every crown world has both its strips', () => {
  for (const [f, w, h] of [['w5-greattree', GREAT_TREE.w, GREAT_TREE.h], ['w5-treearch', TREE_ARCH.w, TREE_ARCH.solid + TREE_ARCH.high]] as const) {
    const p = size(`../assets/w5tree/${f}.webp`);
    assert.ok(Math.abs(p.w / p.h / (w / h) - 1) < 0.004, `${f} ${p.w}x${p.h} for ${w}x${h}`);
  }
  for (const w of CROWN_WORLDS) for (const part of ['mid', 'near']) assert.ok(existsSync(new URL(`../assets/backdrops/w${w}crown-${part}.webp`, import.meta.url)), `w${w}crown-${part}`);
});

test('one picture is one drawImage a frame, only its part in view, inside the picture; nothing before it has loaded', () => {
  const was = globalThis.Image, made: Array<{ onload?: () => void; naturalWidth: number; naturalHeight: number }> = [];
  (globalThis as { Image: unknown }).Image = class { naturalWidth = 1056; naturalHeight = 3090; onload?: () => void; constructor() { made.push(this); } };
  try {
    warmTreeArt('greatTree');
    warmTreeArt('greatTree');
    assert.equal(made.length, 1, 'one load');
    const calls: number[][] = [], ctx = { drawImage: (_: unknown, ...n: number[]) => calls.push(n) } as unknown as CanvasRenderingContext2D;
    const box = backdropBox(TREE), at = (x0: number, y0: number) => drawTreeArt(ctx, 'greatTree', box, { x0, x1: x0 + 585, y0, y1: y0 + 1266 });
    assert.equal(at(1200, 2000), false, 'not loaded');
    made[0].onload!();
    for (const [x, y] of [[1200, 2000], [box.x - 300, box.y - 600], [box.x + box.w - 100, G - 700]]) {
      calls.length = 0;
      at(x, y);
      assert.equal(calls.length, 1);
      const [sx, sy, sw, sh, dx, dy, dw, dh] = calls[0];
      assert.ok(sx >= 0 && sy >= 0 && sx + sw <= 1056 && sy + sh <= 3090, 'inside the picture');
      assert.ok(dx <= Math.max(x, box.x) && dx + dw >= Math.min(x + 585, box.x + box.w) - 0.01 && dy <= Math.max(y, box.y) && dy + dh >= Math.min(y + 1266, box.y + box.h) - 0.01, 'all of the view is covered');
      assert.ok(dw < 585 + 8 && dh < 1266 + 8, 'and no more');
    }
  } finally { (globalThis as { Image: unknown }).Image = was; }
});

test('off everywhere else: only a stage with a `crown` row asks for the crown strips', () => {
  assert.equal(lay(layout([TREE])).crown, undefined);
  assert.deepEqual(lay(layout([TREE], { crown: { from: 340, over: 420 } })).crown, { from: 340, over: 420 });
  const eng = readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');
  assert.match(eng, /if \(crown\) setCanopy\([^;]*, true\);\s*else setCanopy\(/, 'the row, or else as it was');
});
