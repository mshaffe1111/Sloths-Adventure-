import { test } from 'node:test';
import assert from 'node:assert/strict';

// (no DOM under the test runner: a canvas whose context writes down what it is asked to draw, the blend and strength in force each time)
interface Op { on: string; op: string; gco: string; alpha: number; args: unknown[] }
const ops: Op[] = [];
function fakeCanvas(name: string) {
  const ctx = {
    globalCompositeOperation: 'source-over', globalAlpha: 1, fillStyle: '', imageSmoothingEnabled: true, imageSmoothingQuality: 'low',
    note(op: string, args: unknown[]) { ops.push({ on: name, op, gco: this.globalCompositeOperation, alpha: this.globalAlpha, args }); },
    fillRect(...a: unknown[]) { this.note('fillRect', a); },
    clearRect(...a: unknown[]) { this.note('clearRect', a); },
    drawImage(...a: unknown[]) { this.note('drawImage', a); },
    setTransform() {}, save() {}, restore() { this.globalAlpha = 1; this.globalCompositeOperation = 'source-over'; },
    getTransform: () => ({ a: 3, b: 0, c: 0, d: 3, e: 0, f: 0 }),
    createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }),
  };
  return { name, width: 0, height: 0, getContext: () => ctx, ctx };
}
let made = 0;
(globalThis as { document?: unknown }).document ??= { createElement: () => fakeCanvas(`made${made++}`) };
(globalThis as { HTMLCanvasElement?: unknown }).HTMLCanvasElement ??= class {};

const { drawDarkness } = await import('./zoneArt.ts');

const VW = 880, VH = 400;
const fullScreen = (o: Op) => o.on === 'main' && o.op === 'drawImage' && o.args.slice(-4).join() === `0,0,${VW},${VH}`;

test('a dark frame\'s edge vignette rides UNDER the veil in the veil\'s own canvas: one full-screen picture on the game\'s canvas, not two', () => {
  const main = fakeCanvas('main');
  const vignette = { name: 'vignette', width: 110, height: 50 };
  // as the frame was drawn before: the vignette stretched over the screen, then the veil stretched over the screen at its strength
  ops.length = 0;
  main.ctx.drawImage(vignette, 0, 0, 110, 50, 0, 0, VW, VH);
  drawDarkness(main.ctx as unknown as CanvasRenderingContext2D, VW, VH, 1, { x: 400, y: 200 }, [{ x: 100, y: 100, r: 160 }], 0, { ink: 'rgb(2, 12, 10)', fireflies: false });
  const before = ops.filter(fullScreen);
  assert.equal(before.length, 2, 'two full-screen pictures a frame');
  assert.ok(Math.abs(before[1].alpha - 0.9) < 1e-9, 'the veil at its strength (depth 0.9 x level 1)');

  // with the vignette handed to the veil
  ops.length = 0;
  drawDarkness(main.ctx as unknown as CanvasRenderingContext2D, VW, VH, 1, { x: 400, y: 200 }, [{ x: 100, y: 100, r: 160 }], 0, { ink: 'rgb(2, 12, 10)', fireflies: false, under: vignette as unknown as CanvasImageSource });
  const after = ops.filter(fullScreen);
  assert.equal(after.length, 1, 'ONE full-screen picture a frame');
  assert.equal(after[0].alpha, 1, 'drawn whole: its strength is already in it');
  assert.equal(after[0].gco, 'source-over');
  // in the veil's canvas, after its holes: every pixel brought to the veil's strength, THEN the vignette laid under it (so the screen
  // gets the vignette and then the veil over it, as two draws gave: "over" is associative)
  const veil = ops.filter((o) => o.on !== 'main');
  const scale = veil.findIndex((o) => o.op === 'fillRect' && o.gco === 'destination-in');
  const lay = veil.findIndex((o) => o.op === 'drawImage' && o.gco === 'destination-over' && o.args[0] === vignette);
  assert.ok(scale >= 0, 'the veil is brought to its strength in its own canvas');
  assert.ok(Math.abs(veil[scale].alpha - 0.9) < 1e-9, 'by exactly the strength it was drawn at');
  assert.deepEqual(veil[scale].args, [0, 0, VW, VH], 'all of it');
  assert.ok(lay > scale, 'and the vignette is laid under it afterwards');
  assert.equal(veil[lay].alpha, 1, 'the vignette at its own full strength');
  assert.deepEqual(veil[lay].args.slice(1), [0, 0, VW, VH], 'stretched over the whole view, as the frame stretched it');
  assert.equal(veil.slice(lay + 1).length, 0, 'nothing is drawn into the veil after it');
  // every hole is cut BEFORE the strength and the vignette go in (a hole cut after would cut the vignette too)
  assert.ok(veil.slice(0, scale).some((o) => o.gco === 'destination-out'), 'the lights are cut first');
  assert.ok(!veil.slice(scale).some((o) => o.gco === 'destination-out'));
});

test('a fading veil carries the vignette at the veil\'s own strength of the moment; with nothing to carry it is drawn as it always was', () => {
  const main = fakeCanvas('main');
  const vignette = { name: 'vignette', width: 110, height: 50 };
  ops.length = 0;
  drawDarkness(main.ctx as unknown as CanvasRenderingContext2D, VW, VH, 0.4, { x: 400, y: 200 }, [], 0, { depth: 0.84, under: vignette as unknown as CanvasImageSource });
  const s = ops.find((o) => o.on !== 'main' && o.gco === 'destination-in')!;
  assert.ok(Math.abs(s.alpha - 0.84 * 0.4) < 1e-9, 'depth x level');
  ops.length = 0;
  drawDarkness(main.ctx as unknown as CanvasRenderingContext2D, VW, VH, 0.4, { x: 400, y: 200 }, [], 0, { depth: 0.84 });
  assert.ok(!ops.some((o) => o.gco === 'destination-in' || o.gco === 'destination-over'), 'no vignette, no extra step in the veil');
  const one = ops.filter(fullScreen);
  assert.equal(one.length, 1);
  assert.ok(Math.abs(one[0].alpha - 0.84 * 0.4) < 1e-9, 'the veil alone, at its strength');
});
