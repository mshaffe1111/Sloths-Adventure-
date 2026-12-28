/**
 * WHAT WORLD 9'S FIRE DRAWS (9-3, 9-4 gray and in paint; ENG-W9FIRE): every number it gives the canvas is one, from the very first picture on, which the game may draw before anything has moved. One that is not throws in a browser
 * half way through the picture, and all that comes after is drawn askew for the rest of the level (found by the draw check, 12-26). Headless canvases say nothing, so this one does
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout } from './direct/level93.ts';
import { LEVEL_94, LEVEL_94_PAINT, level94Layout, level94PaintLayout } from './direct/level94.ts';
import { inEmber } from './emberPaint.ts';
import type { PieceHost, StagePiece } from './stagePiece.types.ts';
import { handFor, won } from '../../tools/difficulty/fireHands.ts';

const RADII: Record<string, readonly number[]> = { arc: [2], ellipse: [2, 3], createRadialGradient: [2, 5], arcTo: [4] };
/** a canvas that minds: a number that is none, a circle less than nothing, a save without its restore */
const minds = () => {
  const seen = { calls: 0, depth: 0 }, own: Record<string | symbol, unknown> = { globalAlpha: 1 };
  const grad = { addColorStop: (u: number, c: string) => { assert.ok(u >= 0 && u <= 1 && !/NaN|undefined/.test(c), `addColorStop(${u}, ${c})`); } };
  const ctx = new Proxy(own, {
    get: (o, k) => k in o ? o[k] : (...a: unknown[]) => {
      seen.calls++; const say = `${String(k)}(${a.map(String).join(', ')})`;
      for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v), say);
      for (const i of RADII[String(k)] ?? []) assert.ok((a[i] as number) >= 0, say);
      if (k === 'save') seen.depth++; if (k === 'restore') { seen.depth--; assert.ok(seen.depth >= 0, 'a restore too many'); }
      return k === 'getTransform' ? { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 } : String(k).startsWith('create') ? grad : k === 'measureText' ? { width: 10 } : undefined;
    },
    set: (o, k, v) => { if (typeof v === 'number') assert.ok(Number.isFinite(v), `${String(k)} = ${v}`); if (typeof v === 'string') assert.ok(!/NaN|undefined/.test(v), `${String(k)} = ${v}`); o[k] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, seen };
};
// (node has none: one that minds too)
(globalThis as { Path2D?: unknown }).Path2D ??= class { constructor() { return minds().ctx as unknown as object; } };
// (nor any picture: one that is there at once, so that 9-4 is drawn in its paint)
(globalThis as { Image?: unknown }).Image = class { onload: (() => void) | null = null; width = 1024; height = 512; set src(_: string) { this.onload?.(); } };
const MINE = ['lampRoad', 'tapCoal', 'fire', 'emberBranch', 'stickInsect'];
const draw = (e: { pieces: unknown; pieceHost?: unknown }) => {
  const host = (e as unknown as { pieceHost: PieceHost }).pieceHost, m = minds(), mine = (e.pieces as StagePiece[]).filter((q) => MINE.includes(q.kind));
  for (const q of mine) for (const l of q.layers) { q.draw!(m.ctx, l, host); assert.equal(m.seen.depth, 0, `${q.kind} ${l}: saved and not put back`); }
  return { calls: m.seen.calls, mine };
};
const LEVELS = [[LEVEL_93, level93Layout], [LEVEL_94, level94Layout], [LEVEL_94_PAINT, level94PaintLayout]] as const, WAYS = [[390, 844], [844, 390]] as const;
const open = (i: number, w: readonly [number, number]) => { const r = chairToy(LEVELS[i][0], LEVELS[i][1], 'normal'), e = r.e as unknown as { camera: { viewportWidth: number; viewportHeight: number }; cssW: number; cssH: number; pieces: unknown }; Object.assign(e, { cssW: w[0], cssH: w[1] }); Object.assign(e.camera, { viewportWidth: w[0] / 0.74, viewportHeight: w[1] / 0.74 }); return { r, e }; };
test('the first picture, before anything has moved: every number is one, and what is saved is put back; both ways up; planted: a height that is none is caught', () => {
  for (const i of LEVELS.keys()) for (const w of WAYS) { const { calls } = draw(open(i, w).e); assert.ok(calls > 0, `${LEVELS[i][0]} ${w[0]}: ${calls}`); }
  const o = open(2, WAYS[1]); assert.ok(inEmber(), 'in paint'); const R = (o.e.pieces as Array<{ kind: string; darkY: number }>).find((q) => q.kind === 'lampRoad')!; R.darkY = NaN; assert.throws(() => draw(o.e), /NaN/);
});
test('and all the way to the door, ten pictures a second, with a thumb that does everything', () => {
  for (const i of LEVELS.keys()) { const { r, e } = open(i, WAYS[1]), hand = handFor('child'); r.safe = true; let calls = 0, n = 0; while (!won(r.e as never) && n++ < 30 * 160) { r.frame(hand(r.e as never)); if (n % 3 === 0) calls += draw(e).calls; } assert.ok(won(r.e as never), `${LEVELS[i][0]}: at ${Math.round(r.p.x)}`); assert.ok(calls > 40 * (n / 3), `${LEVELS[i][0]}: ${calls} calls in ${n} steps`); }
});
