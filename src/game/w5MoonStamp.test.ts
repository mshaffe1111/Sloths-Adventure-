/**
 * THE MOON FLOWERS' LIGHT COSTS NO FULL-SCREEN STRETCH A FRAME (w5MoonLook.ts shine; softStamp.ts; ENG-LAIRDRAW 12-22). Each soft light over 5-8's
 * steps was enlarged over the screen every frame, twice a flower: a quarter of its frame, 1.5 times 4-3's. A light that holds its size is
 * stretched once and stamped; what is kept of them stays a few pictures however many flowers a level has.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const K = 1.44; // (a phone on its side: device px a view px)
interface Cv { width: number; height: number; drew: Array<{ of: Cv; to: number[]; from: number[]; plain: boolean }>; fills: number[][]; getContext(): unknown }
const made: Cv[] = [];
let camX = 0;
function canvas(): Cv {
  const cv: Cv = { width: 300, height: 150, drew: [], fills: [], getContext: () => ctx };
  let raw = false;
  const saved: Array<[boolean, unknown]> = [], state: Record<string, unknown> = { globalAlpha: 1, imageSmoothingQuality: 'high', imageSmoothingEnabled: true };
  const ctx = new Proxy(state, {
    get: (o, k: string) => {
      if (k in o) return o[k];
      if (k === 'isContextLost') return () => false;
      if (k.startsWith('create')) return () => ({ addColorStop() {} });
      if (k === 'getTransform') return () => ({ a: K, b: 0, c: 0, d: K, e: -Math.round(camX * K), f: 0 });
      if (k === 'save') return () => void saved.push([raw, state.imageSmoothingEnabled]);
      if (k === 'restore') return () => { [raw, state.imageSmoothingEnabled] = saved.pop()!; };
      if (k === 'setTransform') return () => void (raw = true);
      // (every place in device px)
      const dev = (a: number[]) => (raw ? a : [a[0] * K - Math.round(camX * K), a[1] * K, a[2] * K, a[3] * K]);
      if (k === 'drawImage') return (of: Cv, ...a: number[]) => void cv.drew.push({ of, from: a.length === 8 ? a.slice(0, 4) : [0, 0, of.width, of.height], to: dev(a.slice(-4)), plain: state.imageSmoothingEnabled === false });
      if (k === 'fillRect') return (...a: number[]) => void cv.fills.push(dev(a));
      return () => undefined;
    },
    set: (o, k: string, v) => { o[k] = v; return true; },
  });
  made.push(cv);
  return cv;
}
(globalThis as unknown as { document: unknown }).document = { createElement: canvas, addEventListener() {} };
const { W5Moon, MOON5 } = await import('./w5Moon.ts');
const { drawMoonBack, drawMoonFront } = await import('./w5MoonLook.ts');
const { dropSoft } = await import('./softStamp.ts');
type Moon = import('./w5Moon.ts').Moon;

const VW = 1169, VH = 540;
/** a flower at x whose steps reach `far` px on */
const flower = (x: number, far = 600, more: Partial<Moon> = {}): Moon => ({ x, y: 400, phase: 0, pool: { x0: x, x1: x + far }, steps: [150, 350, 550].map((d) => ({ x: x + d, y: 380, w: 96, petal: `p${x + d}` })) as unknown as Moon['steps'], ...more });
const LIT = MOON5.normal.shade + MOON5.normal.over + 0.4;
const start = (moons: Moon[]) => { dropSoft(); made.length = 0; camX = 0; const run = new W5Moon(moons, []), screen = canvas(); run.t = LIT; return { run, screen, ctx: screen.getContext() as CanvasRenderingContext2D }; };
const view = () => ({ x0: camX, x1: camX + VW, y0: 0, y1: VH });
/** drawn at another size with the browser's smoothing, a filter over every pixel (not one stamped plainly from its kept picture: how far
 *  from its own size that may be is softStamp.ts NEAR, 1.25 times at most, held by softStamp.test.ts) */
const stretched = (cv: Cv) => cv.drew.filter((d) => !d.plain && (Math.abs(d.from[2] - d.to[2]) > 0.01 || Math.abs(d.from[3] - d.to[3]) > 0.01));
/** the canvases a light was stretched into (the art itself is painted with a gradient, never drawn into) */
const kept = (screen: Cv) => made.filter((c) => c !== screen && c.drew.length > 0);

test('he walks by an open flower: not one of its lights is resized on the screen, and each is made once', () => {
  const s = start([flower(300)]);
  for (let i = 0; i < 60; i++) { camX = i * 4.3; drawMoonBack(s.ctx, s.run, i / 30, view()); }
  assert.ok(s.screen.drew.length >= 60 * 5, 'its pool, its bloom and three steps, every frame');
  assert.equal(stretched(s.screen).length, 0);
  assert.ok(kept(s.screen).every((c) => c.drew.length === 1), 'each made once');
  assert.equal(kept(s.screen).length, 3, 'a pool, a bloom, a step');
});

test('each lands where it lay, to the pixel', () => {
  const s = start([flower(300)]);
  camX = 37.3;
  drawMoonBack(s.ctx, s.run, 1, view());
  const at = (x: number, y: number, w: number, h: number) => [(x - w / 2) * K - Math.round(camX * K), (y - h / 2) * K, w * K, h * K];
  for (const want of [at(600, 290, 760, 470), at(300, 272, 320, 320)]) assert.ok(s.screen.drew.some((d) => d.to.every((v, i) => Math.abs(v - want[i]) <= 1)), want.join());
});

// (four, not three, since c982bfaf8, 12-23: at 5-8's wave, sideways, the view's left edge from x 21,440 to 21,800, flowers of four pool widths are lit at once
//  (522, 265, 357, 799). With three kept each took another's picture and was stretched anew frame after frame; the fourth adds at most 3 MB sideways, 5 upright)
test('a level of twelve flowers keeps four pools, not twelve', () => {
  const s = start(Array.from({ length: 12 }, (_, i) => flower(300 + i * 900, 500 + i * 20)));
  for (camX = 0; camX < 11000; camX += 40) drawMoonBack(s.ctx, s.run, camX / 1200, view());
  const wide = kept(s.screen).filter((c) => c.width > 700);
  assert.ok(wide.length >= 2 && wide.length <= 4, `${wide.length} wide pictures`);
  assert.ok(s.screen.drew.length > 1000);
});

test("the great flower's light breathes in steps: made again a few times a second at most, stamped between", () => {
  const s = start([flower(500, 600, { follow: true })]);
  const FRAMES = 420;
  for (let i = 0; i < FRAMES; i++) drawMoonBack(s.ctx, s.run, i / 30, view());
  const great = kept(s.screen).filter((c) => c.height > 900)[0];
  assert.ok(great, 'it is kept');
  // (since REL-51, 12-23, a light that only changes size is stamped from the one kept: it is the size on the SCREEN that must breathe, in steps, there and back)
  const wide = s.screen.drew.filter((d) => d.to[3] > 900).map((d) => Math.round(d.to[2])), steps = wide.filter((w, i) => i > 0 && w !== wide[i - 1]).length;
  assert.equal(wide.length, FRAMES, 'laid once every frame');
  assert.ok(steps >= 8 && steps <= 40 && new Set(wide).size >= 8, `${steps} steps, ${new Set(wide).size} sizes, in ${FRAMES} frames`);
  assert.ok(great.drew.length <= 40, `made ${great.drew.length} times in ${FRAMES} frames`);
  assert.ok(stretched(s.screen).filter((d) => d.to[3] > 900).length <= 40, 'and hardly ever stretched');
});

test('the dark ahead of it: its soft edge and its whole part meet on a pixel, no gap and no line', () => {
  const s = start([flower(500.3, 3000, { follow: true })]);
  for (const x of [0, 13.7, 101.2, 155.9]) {
    camX = x;
    s.screen.drew.length = s.screen.fills.length = 0;
    drawMoonFront(s.ctx, s.run, 1, view(), { x: 520, y: 400, facing: 1 });
    const soft = s.screen.drew.at(-1)!.to, whole = s.screen.fills.at(-1)!;
    assert.ok(Math.abs(soft[0] + soft[2] - whole[0]) < 1e-6, `${soft[0] + soft[2]} and ${whole[0]}`);
    assert.ok(Math.abs(whole[0] - Math.round(whole[0])) < 1e-6);
    assert.ok(whole[0] + whole[2] >= VW * K - 1, 'to the edge of the view');
  }
});
