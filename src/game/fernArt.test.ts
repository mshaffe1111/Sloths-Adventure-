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

const { warmFernArt, drawHollowBack, drawGlowMushrooms, fernArtReady } = await import('./fernArt.ts');
const { MUSHROOM } = await import('./fernPiece.ts');
warmFernArt();
const screen = (log: Call[]) => canvas(log).getContext as () => CanvasRenderingContext2D;
const file = (from: string) => from.split('/').pop()!.split('?')[0];

test('a hollow laid back: grotto draws the glowworm grotto over its box; one without draws the small hollow, fitted the same way', () => {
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
