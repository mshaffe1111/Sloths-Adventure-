/**
 * World 5's two looks (the lead, 12-22). Read from what drawProtoScene draws: every picture is traced to its sheet and frame.
 *  - A high bank over a yard keeps its own painted earth end: the kit's root wall (a beige trunk, 230 wide, cut flat at its foot) stood out
 *    past the far end of a narrower bank (5-1, 5-4). Every other world keeps its wall.
 *  - A bough that breaks shows it before he stands on it: the dry, cracked bough in World 5 (which borrows World 1's log); every other
 *    world as ever, until it is rebuilt and joins SHOWS_BREAK. Its crumbs drop once he lands, not before.
 *   npx tsx --test src/game/w5Looks.test.ts
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { KIT_FRAMES } from './kitAtlasData.ts';
import { PROTO_FRAMES } from './protoAtlasData.ts';
import type { Platform } from './types.ts';
import { frameOfCopy } from './frameCopy.ts';

interface Draw { src: string; x: number; y: number; w: number; h: number }
const G = globalThis as unknown as Record<string, unknown>;
G.Image = class {
  onload: (() => void) | null = null;
  width = 4096; height = 4096; naturalWidth = 4096; naturalHeight = 4096; complete = true;
  src = '';
  decode() { return Promise.resolve(); }
  constructor() { setTimeout(() => this.onload?.(), 0); }
};
const A = await import('./protoArt.ts');
const D = await import('./dryBough.ts');
const P = (id: number, x: number, y: number, width: number, height: number, o: Partial<Platform> = {}): Platform => ({ id, x, y, width, height, type: 'solid', style: 'moss_stone', ...o }) as Platform;

async function scene(w: number, ps: Platform[], t = 0): Promise<{ draws: Draw[]; chips: number }> {
  A.setKitWorld(w);
  A.setGroundPaint(true);
  for (let i = 0; i < 100 && !(A.protoArtReady() && D.dryBoughReady()); i++) await new Promise((r) => setTimeout(r, 5));
  assert.ok(A.protoArtReady() && D.dryBoughReady(), 'the sheets are in');
  const draws: Draw[] = [];
  let chips = 0;
  const ctx = new Proxy({} as Record<string, unknown>, {
    get: (_t, k) => k === 'drawImage' ? (im: { src?: string; width: number; height: number }, ...a: number[]) => {
      if (a.length !== 8) return;
      // (a small copy of one frame, frameCopy.ts, is traced to the frame it is of)
      const of = frameOfCopy(im), kx = of ? of.f.w / im.width : 1, ky = of ? of.f.h / im.height : 1;
      draws.push({ src: String((of ? (of.img as { src?: string }).src : im.src) ?? ''), x: (of?.f.x ?? 0) + a[0] * kx, y: (of?.f.y ?? 0) + a[1] * ky, w: a[2] * kx, h: a[3] * ky });
    }
      : k === 'fillRect' ? () => { chips++; }
      : k === 'getTransform' ? undefined
      : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : () => {},
    set: () => true,
  });
  A.drawProtoScene(ctx as unknown as CanvasRenderingContext2D, ps, [], [], t, { x0: 0, x1: 2000, y0: 0, y1: 1400 }, { movedAt: new Map(), brokeAt: new Map() });
  return { draws, chips };
}
const inside = (d: Draw, src: string, f: { x: number; y: number; w: number; h: number }) => d.src.includes(src) && d.x >= f.x - 1 && d.y >= f.y - 1 && d.x + d.w <= f.x + f.w + 1 && d.y + d.h <= f.y + f.h + 1;

test("a high bank over a yard: World 5 keeps its own earth end, never the root wall; every other world's wall stands", async () => {
  const ps = [P(1, 0, 900, 800, 500), P(2, 800, 600, 130, 800), P(3, 930, 760, 700, 640)];
  for (let w = 1; w <= 10; w++) {
    const wall = w === 1 ? PROTO_FRAMES.wall : KIT_FRAMES[w]!.wall!, sheet = w === 1 ? 'props-atlas' : `kits/w${w}`;
    const { draws } = await scene(w, ps);
    const n = draws.filter((d) => inside(d, sheet, wall)).length, how = A.bankOpen(ps[1], ps)!;
    if (w === 5) {
      assert.equal(n, 0, 'the beige trunk is not drawn');
      assert.ok(!how.isWall && how.open.left && how.open.leftStep === 900, `its left end is its own, down to the yard: ${JSON.stringify(how)}`);
    } else assert.ok(how.isWall && !how.open.left && (n > 0 || w === 7), `world ${w}: its wall stands (${n} drawn)`);
  }
});

test('a bough that breaks shows it at rest in World 5, by a picture of its own; a solid one beside it does not; every other world is as it was', async () => {
  const solid = P(1, 200, 500, 160, 24, { style: 'branch' }), brk = P(2, 500, 500, 160, 24, { style: 'branch', type: 'fragile' });
  for (let w = 1; w <= 10; w++) {
    if (w === 4) continue; // (its shelves are cut from its ground sheet: lipShelf.test.ts)
    const own = w > 1 && !!KIT_FRAMES[w]?.branch, sheet = own ? `kits/w${w}` : 'props-atlas';
    const whole = own ? KIT_FRAMES[w]!.branch! : PROTO_FRAMES.branch, creak = own ? KIT_FRAMES[w]!.branchCreak! : PROTO_FRAMES.branchCreak;
    const a = (await scene(w, [solid])).draws, b = (await scene(w, [brk])).draws;
    // (World 7's short ledges have pictures of their own length: shortSlab.test.ts)
    assert.ok(a.some((d) => (w === 7 ? d.src.includes('short-slab') : inside(d, sheet, whole))) && !a.some((d) => d.src.includes('dry-bough')), `world ${w}: the solid bough is its whole picture`);
    if (w !== 5) {
      const key = (ds: Draw[]) => ds.map((d) => [d.src, d.x, d.y, d.w, d.h]);
      assert.deepEqual(key(b), key(a), `world ${w}: at rest as it always was`);
      const landed = await scene(w, [{ ...brk, fragileTimer: 0.8 }]);
      assert.ok(landed.draws.some((d) => inside(d, sheet, creak)) && landed.chips === 0, `world ${w}: its creak once he stands on it, no crumbs`);
    } else {
      assert.ok(!b.some((d) => inside(d, sheet, whole)), 'the one that breaks is not drawn whole');
      assert.ok(b.some((d) => inside(d, 'dry-bough', D.DRY_FRAMES.bough)), 'it shows its cracks');
    }
  }
});

test('its crumbs drop when he lands and are gone before it breaks; its halves are the dry ones; a cookie, a doily and a tile are not boughs', async () => {
  const at = (o: Partial<Platform>) => [P(2, 500, 500, 160, 24, { style: 'branch', type: 'fragile', ...o })];
  assert.equal((await scene(5, at({}))).chips, 0, 'none at rest');
  assert.ok((await scene(5, at({ fragileTimer: 1.1 - 0.25 }))).chips >= D.CRUMBS.n, 'a quarter second after he lands');
  assert.equal((await scene(5, at({ fragileTimer: 1.1 - D.CRUMBS.s - 0.1 }))).chips, 0, 'gone before it breaks');
  const halves = (await scene(5, at({ broken: true }))).draws;
  assert.ok(halves.some((d) => inside(d, 'dry-bough', D.DRY_FRAMES.snapL)) && halves.some((d) => inside(d, 'dry-bough', D.DRY_FRAMES.snapR)), 'both halves');
  assert.equal(D.breaks({ type: 'fragile', art: 'kit', height: 24 }), false);
  assert.equal(D.breaks({ type: 'fragile', crumbleAfter: 0.85, height: 40 }), false);
  assert.equal(D.breaks({ type: 'solid', height: 24 }), false);
});

test('a broken bough over ground comes down on it and is gone; over an open drop it falls away as it did', () => {
  A.setKitWorld(5);
  const b = P(2, 500, 500, 160, 24, { style: 'branch', type: 'fragile', broken: true }), floor = P(1, 300, 700, 280, 600);
  assert.deepEqual(A.landsOn(b, [b, floor]), [700, Infinity], 'the ground is under its left half alone');
  assert.deepEqual(A.landsOn(b, [b, P(3, 400, 300, 400, 20)]), [Infinity, Infinity], 'nothing over it is under it');
  const at = (since: number, land?: [number, number]) => {
    const ys: number[] = [];
    const ctx = new Proxy({}, { get: (_t, k) => (k === 'translate' ? (_x: number, y: number) => ys.push(y) : () => {}), set: () => true }) as unknown as CanvasRenderingContext2D;
    A.drawBranchArt(ctx, b, 'snapped', since, land);
    return ys;
  };
  for (let s = 0; s < 1.4; s += 1 / 30) {
    const free = at(s), over = at(s, [700, Infinity]);
    assert.equal(free.length, 2, `at ${s.toFixed(2)} s both fall`);
    assert.equal(over.at(-1), free[1], 'the half over the drop as it was');
    if (over.length === 2) assert.ok(over[0] <= 700, `at ${s.toFixed(2)} s the other is no deeper than the ground: ${over[0].toFixed(0)}`);
    if (s > 0.9) assert.equal(over.length, 1, 'and it is gone');
  }
});
