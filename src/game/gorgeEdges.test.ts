/**
 * THE GORGE's LAST TWO RULER EDGES (ENG-CAM39 job 14; 4-1's stills on 2e2f92cc6):
 *  - the cut ledge's lip: the painting's dark underside reached its picture's bottom row (548 of 1476 columns opaque there), so every lip
 *    ended in a straight ruler line in the air. Its underside now fades out up from the bottom edge over an uneven run (lipFootAlpha):
 *    gone at the edge, whole by LIP_FOOT.reach, the run varying along the lip by 15 px or more and smoothly (no straight line, no saw).
 *  - a mist band's soft end: the band's soft foot and the fill under it were faded as two layers, so the rows where both lay came out
 *    denser than either, a light strip over the rock. The fill's end is now drawn only UNDER the band's rows; in them the band's own end
 *    carries the fill, baked under its foot before the fade.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { GORGE_ART, LIP_FOOT, lipFootAlpha, lipFootRun } from './gorgeArt.ts';

test("the lip's underside fades out up from its bottom edge, along an uneven, smooth edge, and only its underside", () => {
  const L = GORGE_ART.lip;
  const runs: number[] = [];
  let worst = 0;
  for (let x = 0; x < L.w; x++) {
    assert.equal(lipFootAlpha(0, x), 0, `column ${x}: gone at the bottom edge`);
    assert.equal(lipFootAlpha(LIP_FOOT.reach, x), 1, `column ${x}: whole by LIP_FOOT.reach`);
    for (let dy = 0; dy < LIP_FOOT.reach; dy++) worst = Math.max(worst, Math.abs(lipFootAlpha(dy + 1, x) - lipFootAlpha(dy, x)));
    runs.push(lipFootRun(x));
  }
  assert.ok(worst <= 0.08, `the steepest row-to-row step is ${worst.toFixed(3)} (a cut edge is 1.0)`);
  assert.ok(Math.max(...runs) - Math.min(...runs) >= 15, `the edge is uneven: its run ranges ${Math.round(Math.min(...runs))}..${Math.round(Math.max(...runs))} px`);
  let jag = 0;
  for (let x = 1; x < L.w; x++) jag = Math.max(jag, Math.abs(runs[x] - runs[x - 1]));
  assert.ok(jag <= 2, `the edge is smooth along the lip: ${jag.toFixed(2)} px a px`);
  assert.ok(LIP_FOOT.reach <= L.h / 3, `the fade stays in the underside: ${LIP_FOOT.reach} of the lip's ${L.h}`);
});

test("the piece draws the faded lip, and a band's soft end lays the fill only under the band's rows", async () => {
  class FakeImage { onload: (() => void) | null = null; naturalWidth = 1321; naturalHeight = 384; private s = ''; get src() { return this.s; } set src(v: string) { if (/ledge-lip/.test(v)) { this.naturalWidth = 1476; this.naturalHeight = 280; } this.s = v; this.onload?.(); } }
  (globalThis as unknown as { Image: unknown }).Image = FakeImage;
  class FakeCanvas { width = 0; height = 0; style = {}; private px = new Uint8ClampedArray(0);
    getContext() { const c = this; return { drawImage() {}, fillRect() {}, set fillStyle(_v: string) {}, globalCompositeOperation: 'source-over',
      getImageData: (_x: number, _y: number, w: number, h: number) => {
        if (c.px.length !== w * h * 4) {
          c.px = new Uint8ClampedArray(w * h * 4).fill(255);
          // (the mist band's picture, read for its foot: like the painting, its last rows fade out, so its dense foot is inside the band)
          if (w === 1321 && h === 384) for (let y = 350; y < h; y++) for (let x = 0; x < w; x++) c.px[(y * w + x) * 4 + 3] = 0;
        }
        return { data: c.px };
      },
      putImageData() {} }; } }
  const doc = (globalThis as unknown as { document: { createElement: unknown } }).document;
  const was = doc.createElement;
  doc.createElement = () => new FakeCanvas();
  const { GORGE_PIECE } = await import('./pieces/gorgePiece.ts');
  const { gorgeMistFoot } = await import('./gorgeArt.ts');
  const band = { x0: 1000, x1: 3500, top: 400, bottom: 1400 };
  const lip = { x: 5000, y: 300, w: 400 };
  const piece = GORGE_PIECE.start({ gorge: { faces: [], lips: [lip], mists: [band] }, platforms: [] } as never, {} as never) as unknown as { draw(ctx: unknown, layer: string, host: unknown): void };
  const calls: Array<{ img: unknown; args: number[] }> = [];
  const ctx = { save() {}, restore() {}, translate() {}, scale() {}, fillRect() {}, set fillStyle(_v: string) {}, drawImage(img: unknown, ...args: number[]) { calls.push({ img, args }); } };
  const host = { view: { x: 0, y: 0, w: 1e6, h: 1e6, zoom: 1 } };
  piece.draw(ctx, 'world', host);
  const lips = calls.filter((c) => c.args.length === 8 && c.args[5] === lip.y);
  assert.equal(lips.length, 1, 'the lip is drawn once');
  assert.ok(lips[0].img instanceof FakeCanvas, 'the lip is drawn from its faded bake (lipFaded), not the raw picture with its cut bottom');
  const baked = lips[0].img as FakeCanvas & { getContext(): { getImageData(x: number, y: number, w: number, h: number): { data: Uint8ClampedArray } } };
  const al = (px: number, py: number) => baked.getContext().getImageData(0, 0, baked.width, baked.height).data[(py * baked.width + px) * 4 + 3];
  assert.ok(al(700, baked.height - 1) <= 3 && al(700, 0) === 255, `the bake: ${al(700, baked.height - 1)} at the bottom row, ${al(700, 0)} at the top`);
  calls.length = 0;
  piece.draw(ctx, 'front', host);
  const M = GORGE_ART.mist, foot = gorgeMistFoot();
  assert.ok(foot && foot.y < M.h, 'the fill starts inside the band (its dense foot)');
  // (the fill's soft ends: the 9-argument draws of a baked canvas outside x0..x1)
  const fillEnds = calls.filter((c) => c.img instanceof FakeCanvas && c.args.length === 8 && (c.args[4] < band.x0 || c.args[4] >= band.x1 - 1));
  assert.ok(fillEnds.length > 0, 'the fill has soft ends');
  for (const c of fillEnds) assert.ok(c.args[5] >= band.top + M.h, `a fill end starts at y ${c.args[5]}: in the band's rows (${band.top}..${band.top + M.h}) the band's end carries it`);
  doc.createElement = was;
});

test("a floor a laid lip's picture covers is the lip's rock (no bank of earth, no pit wall); a floor no lip covers stays a floor", async () => {
  const { lipRocks } = await import('./direct/lay.ts');
  const { paintedBank } = await import('./w1Pits.ts');
  // (4-1's joint: a rock 60 wide under a mirrored lip and a lip meeting over it, their top 6 over its top; the ground 300 under)
  const lips = [{ x: 7206, y: 3082, w: 718 }, { x: 7924, y: 3082, w: 260 }];
  const rock = { x: 7894, y: 3088, width: 60, height: 124 }, ground = { x: 7716, y: 3400, width: 420, height: 3380 };
  const poke = { x: 8150, y: 3090, width: 60, height: 124 }, low = { x: 7300, y: 3240, width: 60, height: 124 };
  assert.deepEqual(lipRocks([rock, ground, poke, low], lips), [rock], 'only the rock inside the lips\' span and band is the lip\'s');
  assert.equal(paintedBank({ ...rock, art: 'lipRock' } as never), false, 'the lip\'s rock is no bank of earth (the ground painter and its pit finder skip it)');
  assert.equal(paintedBank({ ...rock } as never), true, 'as a plain floor it was one');
});

test("a lip's underside fades out toward its root end too (no crop line under the cap), along an uneven, smooth edge; its face is as painted", async () => {
  const { LIP_ROOT_END, lipRootAlpha, lipRootRun } = await import('./gorgeArt.ts');
  const L = GORGE_ART.lip;
  const runs: number[] = [];
  let worst = 0;
  for (let y = LIP_ROOT_END.from + LIP_ROOT_END.ramp; y < L.h; y++) {
    assert.equal(lipRootAlpha(0, y), 0, `row ${y}: gone at the root end (the crop)`);
    assert.equal(lipRootAlpha(LIP_ROOT_END.reach, y), 1, `row ${y}: whole by LIP_ROOT_END.reach`);
    for (let dx = 0; dx < LIP_ROOT_END.reach; dx++) worst = Math.max(worst, Math.abs(lipRootAlpha(dx + 1, y) - lipRootAlpha(dx, y)));
    runs.push(lipRootRun(y));
  }
  for (let y = 0; y < LIP_ROOT_END.from; y++) assert.equal(lipRootAlpha(0, y), 1, `row ${y}: the lip's face and top are as painted, at the root end too`);
  // (the phase-in: no row-to-row step over 0.1 at the root end, so the underside's fade has no horizontal edge where it starts)
  let phase = 0;
  for (let y = 1; y < L.h; y++) phase = Math.max(phase, Math.abs(lipRootAlpha(0, y) - lipRootAlpha(0, y - 1)));
  assert.ok(worst <= 0.06, `the steepest column-to-column step is ${worst.toFixed(3)} (a crop edge is 1.0)`);
  assert.ok(phase <= 0.1, `the fade phases in down the lip: ${phase.toFixed(3)} a row at most`);
  assert.ok(Math.max(...runs) - Math.min(...runs) >= 20, `the edge is uneven: its run ranges ${Math.round(Math.min(...runs))}..${Math.round(Math.max(...runs))} px`);
});
