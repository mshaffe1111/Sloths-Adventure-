/**
 * The hollow arch's broken top (5-7, ENG-STEPFOOT 12-22): its trunk ended in a ruler-straight cut. Moss and torn wood over the cut, one
 * picture, never stretched, drawn wherever any of it shows, and nothing about what is solid moves: he stands on the trunk's own top.
 *   npx tsx --test src/game/archTop.test.ts
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { backdropBox, TREE_ARCH, type Backdrop } from './backdrop.ts';
import type { GeneratedStage } from './stageGenerator.ts';

const made: Array<{ onload?: () => void; src?: string }> = [];
(globalThis as { Image: unknown }).Image = class { naturalWidth = 304; naturalHeight = 216; onload?: () => void; src = ''; constructor() { made.push(this); } };
const { ARCH_TOP } = await import('./greatTreeArt.ts');
const { BACKDROP_PIECE } = await import('./pieces/backdropPiece.ts');
const ARCH: Backdrop = { kind: 'treeArch', x: 1500, floor: 5500 }, box = backdropBox(ARCH);

test('the picture has its own shape and stands past the trunk on both sides, over its top and under it', () => {
  const b = readFileSync(new URL('../assets/w5tree/w5-archtop.webp', import.meta.url)), w = 1 + b.readUIntLE(24, 3), h = 1 + b.readUIntLE(27, 3);
  assert.equal(b.toString('ascii', 12, 16), 'VP8X');
  assert.ok(Math.abs(w / h / ((TREE_ARCH.w + 2 * ARCH_TOP.over) / (ARCH_TOP.up + ARCH_TOP.down)) - 1) < 0.004, `${w}x${h}`);
  assert.ok(ARCH_TOP.over > 0 && ARCH_TOP.over <= 12, 'no ledge drawn past what holds him');
});

test("the arch is drawn in its own box, as solid as before, and its top over the cut whenever any of it shows, one picture each", () => {
  const piece = BACKDROP_PIECE.start({ backdrops: [ARCH] } as unknown as GeneratedStage, {} as never)!;
  assert.deepEqual(made.map((m) => m.src!.split('/').pop()).sort(), ['w5-archtop.webp', 'w5-treearch.webp']);
  for (const m of made) m.onload!();
  const calls: Array<{ src: string; n: number[] }> = [];
  const ctx = { drawImage: (im: { src: string }, ...n: number[]) => calls.push({ src: im.src.split('/').pop()!, n }) } as unknown as CanvasRenderingContext2D;
  const seen = (y: number, x = 1200) => { calls.length = 0; piece.draw!(ctx, 'under', { view: { x, y, w: 585, h: 700, zoom: 1 } } as never); return calls.map((c) => c.src.slice(3, -5)); };
  assert.deepEqual(seen(box.y - 350), ['treearch', 'archtop'], 'the top over the trunk');
  const [, , , , dx, dy, dw, dh] = calls[1].n;
  assert.deepEqual([dx, dy, dx + dw, dy + dh].map((v) => Math.round(v)), [box.x - ARCH_TOP.over, box.y - ARCH_TOP.up, box.x + box.w + ARCH_TOP.over, box.y + ARCH_TOP.down]);
  assert.deepEqual(seen(box.y - 700 - 20), ['archtop'], 'the trunk still under the screen: its torn wood shows');
  assert.deepEqual(seen(box.y + ARCH_TOP.down + 5), ['treearch'], 'under the top');
  assert.deepEqual(seen(box.y - 700 - ARCH_TOP.up - 5), [], 'above it all');
  assert.deepEqual(seen(box.y, box.x + box.w + ARCH_TOP.over + 5), [], 'past it');
});
