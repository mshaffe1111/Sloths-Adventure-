/**
 * THE MIST BAND's SOFT ENDS (ENG-CAM39 job 13b; DIRECT-41's pics-r7 11c sideways: the creep's white band started at a hard straight
 * vertical line at the pit's near edge). Past each end the band goes on over the rock and fades out along an uneven edge; its middle over
 * the pit, and the white under it, are drawn exactly as today (no fade where he can fall). The measure: the share of the band kept per
 * world px past an end (mistEndAlpha) never steps by more than 0.03 from one column to the next (today's end steps 1.0 to 0 in one
 * column), and the run-out distance varies down the band by 40 px or more (no straight line), smoothly (2 px or less from row to row).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { GORGE_ART, MIST_END, mistEndAlpha, mistEndRun } from './gorgeArt.ts';

test('past a band end the mist fades with no hard step, along an uneven edge, and is whole at the end itself', () => {
  const H = GORGE_ART.mist.h;
  let worst = 0;
  const runs: number[] = [];
  for (let y = 0; y < H; y++) {
    assert.ok(mistEndAlpha(0, y) === 1 && mistEndAlpha(0.5, y) >= 0.98, `row ${y}: whole at the end`);
    assert.equal(mistEndAlpha(MIST_END.reach, y), 0, `row ${y}: gone by MIST_END.reach`);
    for (let dx = 0; dx < MIST_END.reach; dx++) worst = Math.max(worst, Math.abs(mistEndAlpha(dx + 1, y) - mistEndAlpha(dx, y)));
    runs.push(mistEndRun(y));
  }
  assert.ok(worst <= 0.03, `the steepest column-to-column step is ${worst.toFixed(3)} (a hard end is 1.0)`);
  assert.ok(Math.max(...runs) - Math.min(...runs) >= 40, `the edge is uneven: its run-out ranges ${Math.round(Math.min(...runs))}..${Math.round(Math.max(...runs))} px`);
  let jag = 0;
  for (let y = 1; y < H; y++) jag = Math.max(jag, Math.abs(runs[y] - runs[y - 1]));
  assert.ok(jag <= 2, `the edge is smooth row to row: ${jag.toFixed(2)} px`);
});

test("the band's middle draws as today and its soft ends lie wholly past its ends, over the rock", async () => {
  // (a picture that loads at once: the piece's own loader, under the test runner)
  class FakeImage { onload: (() => void) | null = null; naturalWidth = 1321; naturalHeight = 384; private s = ''; get src() { return this.s; } set src(v: string) { this.s = v; this.onload?.(); } }
  (globalThis as unknown as { Image: unknown }).Image = FakeImage;
  // (and a canvas whose pixels can be read and written, for the baked ends)
  class FakeCanvas { width = 0; height = 0; style = {}; private px = new Uint8ClampedArray(0);
    getContext() { const c = this; return { drawImage() {}, fillRect() {}, set fillStyle(_v: string) {},
      getImageData: (_x: number, _y: number, w: number, h: number) => { if (c.px.length !== w * h * 4) c.px = new Uint8ClampedArray(w * h * 4).fill(255); return { data: c.px }; },
      putImageData() {} }; } }
  const doc = (globalThis as unknown as { document: { createElement: unknown } }).document;
  const was = doc.createElement;
  doc.createElement = () => new FakeCanvas();
  const { GORGE_PIECE, END_SEAM } = await import('./pieces/gorgePiece.ts');
  const band = { x0: 1000, x1: 3500, top: 400, bottom: 1400 };
  const piece = GORGE_PIECE.start({ gorge: { faces: [], lips: [], mists: [band] }, platforms: [] } as never, {} as never) as unknown as { draw(ctx: unknown, layer: string, host: unknown): void };
  const calls: Array<{ img: unknown; args: number[] }> = [];
  const ctx = { save() {}, restore() {}, translate() {}, scale() {}, fillRect() {}, set fillStyle(_v: string) {}, drawImage(img: unknown, ...args: number[]) { calls.push({ img, args }); } };
  piece.draw(ctx, 'front', { view: { x: 0, y: 0, w: 1e6, h: 1e6, zoom: 1 } });
  const M = GORGE_ART.mist;
  const tiles = calls.filter((c) => c.img instanceof FakeImage);
  // (the middle: 1b's tiles, exactly)
  const want: number[][] = [];
  for (let tx = band.x0; tx < band.x1; tx += M.w) { const w = Math.min(M.w, band.x1 - tx); want.push([0, 0, (1321 * w) / M.w, 384, tx, band.top, w, M.h]); }
  assert.deepEqual(tiles.map((c) => c.args), want, "the band's own tiles are today's");
  // (its ends: drawn wholly outside x0..x1, MIST_END.reach wide, one each side, at the band's top and height)
  const ends = calls.filter((c) => !(c.img instanceof FakeImage) && c.args.length === 4);
  // (overlapping the band's end by END_SEAM, where both are whole: no hairline)
  assert.deepEqual(ends.map((c) => c.args), [[band.x0 - MIST_END.reach + END_SEAM, band.top, MIST_END.reach, M.h], [band.x1 - END_SEAM, band.top, MIST_END.reach, M.h]], 'one soft end past each end, nothing over the pit');
  // (each baked end fades outward: whole at the band's end, gone at its far side)
  const [left, right] = ends.map((c) => c.img as FakeCanvas & { getContext(): { getImageData(x: number, y: number, w: number, h: number): { data: Uint8ClampedArray } } });
  const a = (cv: typeof left, px: number, py: number) => cv.getContext().getImageData(0, 0, cv.width, cv.height).data[(py * cv.width + px) * 4 + 3];
  assert.ok(a(right, 0, 100) >= 250 && a(right, right.width - 1, 100) === 0, `the right end: ${a(right, 0, 100)} at the band, ${a(right, right.width - 1, 100)} at its far side`);
  assert.ok(a(left, left.width - 1, 100) >= 250 && a(left, 0, 100) === 0, `the left end: ${a(left, left.width - 1, 100)} at the band, ${a(left, 0, 100)} at its far side`);
  doc.createElement = was;
});
