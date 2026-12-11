/**
 * fernArt's two pieces for 3-6's last hollow and its secret trail (ENG-36G), drawn into a recording canvas: every picture is a fake whose
 * bake remembers the file it was made from, so a test reads WHICH painted file a draw call puts on the screen, and where.
 *   - a hollow laid `back: 'grotto'` draws grotto.webp over its box; a hollow without draws hollow-small.webp, fitted the same way;
 *   - the glowing mushrooms: each drawn where it is laid (~0.4 Pokey tall, its foot on its floor), none off the view, none when none laid.
 * (Their light in the dark, the lay rows and the lead's fern rule: fernPiece.test.ts and fernLamp.test.ts.)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

type Call = { from: string; x: number; y: number; w: number; h: number; alpha: number };
const g = globalThis as Record<string, unknown>;
/** a canvas whose context remembers the file drawn into it (its `from`), and logs every drawImage onto it */
function canvas(log?: Call[]): Record<string, unknown> {
  const c: Record<string, unknown> = { width: 0, height: 0, from: '' };
  const ctx: Record<string, unknown> = {
    globalAlpha: 1,
    drawImage: (img: { from?: string; src?: string }, x: number, y: number, w: number, h: number) => {
      const from = img.from ?? img.src ?? '?';
      if (!c.from) c.from = from;
      log?.push({ from, x, y, w, h, alpha: ctx.globalAlpha as number });
    },
    createRadialGradient: () => ({ addColorStop: () => {} }),
    createLinearGradient: () => ({ addColorStop: () => {} }),
  };
  // (every other call draws nothing)
  const p = new Proxy(ctx, { get: (t, k) => (k in t ? t[k as string] : () => {}) });
  c.getContext = () => p;
  return c;
}
class FakeImage {
  naturalWidth = 0;
  naturalHeight = 0;
  onload: (() => void) | null = null;
  #src = '';
  get src() { return this.#src; }
  set src(v: string) {
    this.#src = v;
    // (the cut pieces' own shapes: the two backdrops 1344 x 768, the mushrooms 107 x 100; every other piece square)
    const [w, h] = /grotto|hollow-small/.test(v) ? [1344, 768] : /glow-mushrooms/.test(v) ? [107, 100] : [128, 128];
    this.naturalWidth = w;
    this.naturalHeight = h;
    this.onload?.();
  }
}
g.Image = FakeImage;
g.document = { createElement: () => canvas() };

const { warmFernArt, drawHollowBack, drawGlowMushrooms, fernArtReady, wallTiles, faceTiles, WALL } = await import('./fernArt.ts');
const { MUSHROOM } = await import('./fernPiece.ts');
warmFernArt();
const screen = (log: Call[]) => canvas(log).getContext as () => CanvasRenderingContext2D;
const file = (from: string) => from.split('/').pop()!.split('?')[0];

test('a hollow laid back: grotto draws the glowworm grotto over its box; one without draws the small hollow, each over its box', () => {
  assert.ok(fernArtReady('grotto') && fernArtReady('hollow'), 'both backdrops baked');
  const box = { x0: 1300, x1: 1900, top: 580, floor: 770, cover: 'rock' as const, mouth: 'left' as const };
  const a: Call[] = [], b: Call[] = [];
  drawHollowBack(screen(a)(), { ...box, back: 'grotto' });
  drawHollowBack(screen(b)(), box);
  assert.equal(a.length, 1);
  assert.equal(b.length, 1);
  assert.equal(file(a[0].from), 'grotto.webp', 'the grotto hollow draws grotto.webp');
  assert.equal(file(b[0].from), 'hollow-small.webp', 'a hollow with no back draws the small hollow');
  for (const c of [a[0], b[0]]) assert.deepEqual([c.x, c.y, c.w, c.h], [box.x0, box.top, box.x1 - box.x0, box.floor - box.top + 4], 'stretched over the room\'s box');
});

test('the glowing mushrooms: each drawn where laid (~0.4 Pokey tall, its foot on its floor) with its halo; none off the view; none when none laid', () => {
  assert.ok(fernArtReady('mushroom'), 'the mushrooms baked');
  const laid = [{ x: 470, y: 770 }, { x: 590, y: 770 }, { x: 1600, y: 770 }];
  const log: Call[] = [];
  drawGlowMushrooms(screen(log)(), laid, 300, 900, 4);
  const pics = log.filter((c) => file(c.from) === 'glow-mushrooms.webp');
  assert.equal(pics.length, 2, 'the two in the view are drawn, the one at x 1600 is not');
  for (const [i, m] of laid.slice(0, 2).entries()) {
    const c = pics[i];
    assert.ok(Math.abs(c.x + c.w / 2 - m.x) < 0.01, `mushroom ${i} centred on its x (${c.x + c.w / 2} vs ${m.x})`);
    assert.ok(Math.abs(c.y + c.h - m.y) <= 2, `mushroom ${i}'s foot on its floor (${c.y + c.h} vs ${m.y})`);
    assert.equal(c.h, MUSHROOM.h, 'drawn at its world height');
    assert.ok(c.h >= 0.35 * 89 && c.h <= 0.45 * 89, `~0.4 Pokey tall (${c.h} px against his 89)`);
    assert.equal(c.alpha, 1, 'the mushroom itself drawn whole');
  }
  assert.equal(log.length - pics.length, 2, 'a halo behind each drawn mushroom');
  const none: Call[] = [];
  drawGlowMushrooms(screen(none)(), [], 0, 5000, 4);
  assert.equal(none.length, 0, 'none laid: nothing drawn');
});

test('ENG-36G round 2, a wall\'s fit: for any box, every copy keeps the picture\'s shape (never stretched), the copies cover the box edge to edge, its floor on the floor, its ceiling kept, mirrored joins meet', () => {
  const PW = 1344, PH = 768;
  // (the toy's pocket room, 3-6's last hollow, a near-square, the painting's own shape, a very wide and a narrow box)
  const boxes = [[600, 194], [1700, 304], [400, 380], [1344, 768], [672, 384], [740, 384], [700, 380], [3000, 200], [300, 260], [900, 194]];
  for (const [W, H] of boxes) {
    const tiles = wallTiles(W, H, PW, PH);
    const tag = `${W} x ${H}`;
    assert.ok(tiles.length >= 1, `${tag}: drawn`);
    let at = 0;
    for (const t of tiles) {
      assert.ok(Math.abs(t.sw / t.sh - t.dw / H) < 1e-9, `${tag}: a copy keeps the picture's shape (source ${(t.sw / t.sh).toFixed(4)}, drawn ${(t.dw / H).toFixed(4)})`);
      assert.ok(Math.abs(t.sy + t.sh - PH) < 1e-9, `${tag}: its floor on the room's floor (source bottom ${t.sy + t.sh})`);
      assert.ok(t.sh >= WALL.keep * PH - 1e-9, `${tag}: at least ${WALL.keep} of its height shows (${(t.sh / PH).toFixed(3)}): the ceiling kept`);
      assert.ok(t.sx >= -1e-9 && t.sx + t.sw <= PW + 1e-9 && t.sy >= -1e-9, `${tag}: inside the picture`);
      assert.ok(Math.abs(t.dx - at) < 1e-6, `${tag}: no gap or overlap at x ${at.toFixed(2)} (next copy at ${t.dx.toFixed(2)})`);
      at = t.dx + t.dw;
    }
    assert.ok(Math.abs(at - W) < 1e-6, `${tag}: covered to its right edge (${at.toFixed(2)})`);
    // (a mirrored join: the picture's column at the join is the same on both sides)
    const edge = (t: typeof tiles[number], side: 'l' | 'r') => ((side === 'r') !== t.flip ? t.sx + t.sw : t.sx);
    for (let i = 1; i < tiles.length; i++) assert.ok(Math.abs(edge(tiles[i - 1], 'r') - edge(tiles[i], 'l')) < 1e-6, `${tag}: join ${i} meets itself`);
    if (tiles.length === 1) assert.ok(!tiles[0].flip, `${tag}: a single copy is the picture, not its mirror`);
    else assert.ok(tiles.some((t) => !t.flip && t.sx === 0 && Math.abs(t.sw - PW) < 1e-6), `${tag}: the whole picture once, in the middle`);
  }
});

test("ENG-36R job 7, a rock cover's face: drawn at its own scale (max(1, height / its height)), never stretched to the cover's width; the picture's own edge at the mouth, mirrored copies on across edge to edge, floor on floor, every join meeting itself (3-6's last door: one face stretched 3.86x made its moss tuft a flat lime shape)", () => {
  const PW = 512, PH = 395;
  // (the covers as baked (fernArt.ts coverBake: the room + 2 x 138 px, its height + 142): 3-6's last hollow (1700 x 300), its first
  //  (600 x 190), the toy's door hollow, a short one, a tall one, the face's own shape, one narrower than the face)
  const boxes = [[1976, 442], [876, 332], [836, 332], [556, 280], [700, 900], [512, 395], [300, 200], [3000, 442]];
  for (const [W, H, from] of boxes.flatMap(([w, h]) => [[w, h, 'left'], [w, h, 'right']] as const)) {
    const tiles = faceTiles(W, H, PW, PH, from);
    const tag = `${W} x ${H} from the ${from}`;
    const own = Math.max(1, H / PH);
    assert.ok(tiles.length >= 1, `${tag}: drawn`);
    let at = 0;
    for (const t of tiles) {
      const sxScale = t.dw / t.sw, syScale = H / t.sh;
      assert.ok(Math.abs(sxScale - own) < 1e-9 && Math.abs(syScale - own) < 1e-9, `${tag}: drawn at ${sxScale.toFixed(3)} x ${syScale.toFixed(3)}, its own scale is ${own.toFixed(3)} (never stretched)`);
      assert.ok(Math.abs(t.sy + t.sh - PH) < 1e-9, `${tag}: its floor on the cover's floor`);
      assert.ok(t.sx >= -1e-9 && t.sx + t.sw <= PW + 1e-9 && t.sy >= -1e-9, `${tag}: inside the picture`);
      assert.ok(Math.abs(t.dx - at) < 1e-6, `${tag}: no gap or overlap at x ${at.toFixed(2)}`);
      at = t.dx + t.dw;
    }
    assert.ok(Math.abs(at - W) < 1e-6, `${tag}: covered to its right edge`);
    const edge = (t: typeof tiles[number], side: 'l' | 'r') => ((side === 'r') !== t.flip ? t.sx + t.sw : t.sx);
    for (let i = 1; i < tiles.length; i++) assert.ok(Math.abs(edge(tiles[i - 1], 'r') - edge(tiles[i], 'l')) < 1e-6, `${tag}: join ${i} meets itself`);
    // (the picture's own edge at the mouth: its left edge at the left mouth, unmirrored; mirrored from the right, its left edge at the right)
    const m = from === 'left' ? tiles[0] : tiles[tiles.length - 1];
    assert.ok(Math.abs(m.sx) < 1e-9 && m.flip === (from === 'right'), `${tag}: the picture's own edge at the mouth`);
  }
  // (3-6's last hollow: copies of the face, never one face 3.86x)
  assert.ok(faceTiles(1976, 442, PW, PH).length >= 4, "3-6's last hollow is covered by copies at the face's own scale");
});
