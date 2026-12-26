/**
 * WORLD 5'S LIGHT IN TWO PICTURES, NOT SIX (w5LightLook.ts washOver, staySky; scenery.ts takeVignetteUnder). A gold frame laid the edge
 * vignette, the wash, the sun's glow and three beams each over the whole or half of the screen: about 9 of the 17 ms of its drawing (4-3's
 * whole frame: 10). The wash is baked over the vignette and the sky's light composed small, each stretched once.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';

/** a canvas whose calls are counted */
interface Cv { width: number; height: number; calls: string[]; getContext(): unknown }
const made: Cv[] = [];
function canvas(): Cv {
  const calls: string[] = [], state: Record<string, unknown> = { globalAlpha: 1, imageSmoothingQuality: 'low' };
  const ctx = new Proxy(state, {
    get: (o, k: string) => (k in o ? o[k] : k === 'isContextLost' ? () => false : k.startsWith('create') ? () => ({ addColorStop() {} }) : (...a: unknown[]) => { calls.push(k === 'drawImage' ? `drawImage:${(a[0] as Cv).width}x${(a[0] as Cv).height}` : k); }),
    set: (o, k: string, v) => { o[k] = v; if (k === 'globalCompositeOperation' && v !== 'source-over') calls.push(`blend ${String(v)}`); return true; },
  });
  const cv: Cv = { width: 300, height: 150, calls, getContext: () => ctx };
  made.push(cv);
  return cv;
}
(globalThis as unknown as { document: { createElement: () => Cv; addEventListener(): void } }).document = { createElement: canvas, addEventListener() {} };
const { drawLightBehind, drawLightRow } = await import('./w5LightLook.ts');
const { drawW5Light } = await import('./w5Look.ts');

const VW = 440, VH = 952, mix = (k = 0, a = 'gold', b = 'dusk') => ({ a, b, k }) as Parameters<typeof drawLightBehind>[3];
const screen = () => { const cv = canvas(); return { cv, ctx: cv.getContext() as CanvasRenderingContext2D, draws: () => cv.calls.filter((c) => c === 'fill' || c === 'fillRect' || c.startsWith('drawImage')) }; };
const bakes = (f: () => void): number => { const was = made.map((c) => c.calls.length), n = made.length; f(); return made.filter((c, i) => i >= n || c.calls.length > was[i]).length; };

test('the wash and the vignette under it are one picture on the screen, made again only when one of them changes', () => {
  const vig = { pic: canvas() as unknown as HTMLCanvasElement, key: 'v1' }, s = screen();
  const frame = (m = mix(), u = vig) => drawLightRow(s.ctx, VW, VH, m, 1, [], { x: 0, y: 0 }, u);
  frame();
  assert.equal(s.draws().length, 1, s.draws().join());
  const only = (f: () => void) => bakes(f) - 1; // (the screen itself)
  assert.equal(only(() => frame()), 0, 'kept');
  assert.equal(only(() => frame(mix(0.5))), 1, 'the light passes: made again');
  assert.equal(only(() => frame(mix(0.5), { ...vig, key: 'v2' })), 1, 'the view or its vignette changes: made again');
  assert.equal(only(() => frame(mix(0.5), { ...vig, key: 'v2' })), 0);
  // (no vignette given: the wash alone, as before)
  const t = screen();
  drawLightRow(t.ctx, VW, VH, mix(), 1);
  assert.deepEqual(t.draws(), ['fill']);
});

test('at rest the wash is laid pixel for pixel at the size of the screen, not stretched over it each frame; while the light passes it is stretched, as before', () => {
  const vig = { pic: canvas() as unknown as HTMLCanvasElement, key: 'still' }, s = screen(), k = 1.5;
  Object.assign(s.ctx, { getTransform: () => ({ a: k, b: 0, c: 0, d: k, e: 0, f: 0 }) });
  const laid = (m = mix()) => { const n = s.draws().length; drawLightRow(s.ctx, VW, VH, m, 1, [], { x: 0, y: 0 }, vig); const d = s.draws().slice(n); assert.equal(d.length, 1); return d[0]; };
  const full = `drawImage:${Math.round(VW * k)}x${Math.round(VH * k)}`;
  const seen = Array.from({ length: 8 }, () => laid());
  assert.notEqual(seen[0], full);
  assert.deepEqual(seen.slice(4), Array(4).fill(full));
  assert.equal(bakes(() => laid()) - 1, 0, 'kept');
  // (every frame another light: never one made for a single frame)
  for (let i = 1; i <= 10; i++) assert.notEqual(laid(mix(i / 32)), full);
});

test("the sun's glow and its three beams are one picture on the screen, composed a few times a second and when the sun sinks", () => {
  const s = screen(), at = (t: number, k = 0) => drawLightBehind(s.ctx, VW, VH, mix(k), t);
  at(10);
  assert.equal(s.draws().length, 1);
  const only = (f: () => void) => bakes(f) - 1;
  assert.equal(only(() => { for (let i = 1; i < 5; i++) at(10 + i / 30); }), 0, 'kept for a few frames');
  assert.equal(only(() => at(10.5)), 1, 'the beams have drifted');
  assert.equal(only(() => at(10.5, 0.15)), 1, 'the sun is lower');
  let n = 0;
  for (let i = 0; i < 30; i++) n += only(() => at(20 + i / 30));
  assert.ok(n >= 5 && n <= 7, `${n} times in a second`);
  const d = screen();
  drawLightBehind(d.ctx, VW, VH, mix(0, 'dusk', 'dusk'), 10);
  assert.deepEqual(d.draws(), [], 'no sun, nothing drawn');
});

test("the moon's shafts add their light, as they did", () => {
  const s = screen();
  drawLightBehind(s.ctx, VW, VH, mix(0, 'moon', 'moon'), 10);
  assert.equal(s.draws().length, 1);
  assert.ok(s.cv.calls.includes('blend lighter'));
});

test('by height (lightBy): the wash changes as he climbs and is still one picture on the screen, made again only when a step of it changes', () => {
  const vig = { pic: canvas() as unknown as HTMLCanvasElement, key: 'v1' }, s = screen(), up = (k: number) => ({ ...mix(k, 'evening', 'moon'), rise: true });
  const front = (k: number) => drawLightRow(s.ctx, VW, VH, up(k), 1, [], { x: 0, y: 0 }, vig), behind = (k: number, t = 10) => drawLightBehind(s.ctx, VW, VH, up(k), t);
  front(0.2);
  assert.equal(s.draws().length, 1);
  const only = (f: () => void) => Math.max(0, bakes(f) - 1);
  assert.equal(only(() => front(0.2)), 0, 'he stands: kept');
  // (a whole passage climbed in 300 frames, 10 s: the wash in its 32 steps, the moon's light in no more)
  const n = only(() => {}) + Array.from({ length: 300 }, (_, i) => only(() => front(0.2 + (0.8 * i) / 300))).reduce((a, b) => a + b, 0);
  assert.ok(n >= 20 && n <= 32, `the wash made ${n} times over the passage`);
  let m = 0;
  for (let i = 0; i < 300; i++) m += bakes(() => behind(i / 300)) > 1 ? 1 : 0;
  assert.ok(m >= 10 && m <= 32, `the moon's light made ${m} times over the passage`);
  // (nothing of it before the trees have passed: RISE_PASS)
  const d = screen();
  drawLightBehind(d.ctx, VW, VH, up(0.7), 10);
  assert.deepEqual(d.draws(), []);
});

test("the older light (5-2 to 5-4): vignette, glow and wash are two pictures in the gold, one at dusk, made again only when the view or the light changes", () => {
  const vig = { pic: canvas() as unknown as HTMLCanvasElement, key: 'v1' };
  const pics = (mood: 'gold' | 'dusk' | 'twilight', u: typeof vig | null, t = 1) => { const s = screen(); drawW5Light(s.ctx, VW, VH, mood, t, u); return s.draws().map((c) => c.split(':')[0]); };
  // (the gold's three drifting beams are laid into the second)
  assert.deepEqual(pics('gold', vig), ['drawImage', 'drawImage']);
  const only = (f: () => void) => bakes(f) - 1; // (the screen itself)
  assert.equal(only(() => pics('gold', vig)), 0, 'kept');
  assert.equal(only(() => pics('gold', vig, 1.4)), 0, 'kept for a few frames');
  assert.equal(only(() => pics('gold', vig, 1.6)), 1, 'the beams have drifted: that one made again');
  assert.ok(only(() => pics('gold', { ...vig, key: 'v2' })) > 0, 'the view or its vignette changes: made again');
  assert.deepEqual(pics('dusk', vig), ['drawImage']);
  assert.deepEqual(pics('twilight', vig), ['drawImage']);
  assert.equal(only(() => pics('twilight', vig)), 0, 'kept');
  // (no vignette given: the layers alone, as before)
  assert.deepEqual(pics('gold', null), ['fill', 'fill', 'fill', 'fill', 'fill']);
  assert.deepEqual(pics('dusk', null), ['fill']);
});
