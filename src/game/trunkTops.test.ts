/**
 * THE TRUNKS GO ON UP OFF THE SCREEN (ENG-LIGHT, 12-22; tools/art/w5/trunksup.py, scenery.ts layRise): upright, a World 5 forest's trunks are painted on
 * up over their strip: the picture is there for each set that names one, at the strip's own size, tall enough for the tallest phone, and laid
 * with no row left bare up to the top of the view.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { TREES_OF } from './paintedBackdrops.ts';
import { W5_SEAMS } from './w5SeamData.ts';
import { layRise, stripTop } from './scenery.ts';

// (no DOM under the test runner: a stand-in canvas class, so scenery.ts can tell a baked layer from a picture)
(globalThis as { HTMLCanvasElement?: unknown }).HTMLCanvasElement ??= class {};
const DIR = new URL('../assets/backdrops/', import.meta.url);
/** a webp's pixel size, from its VP8X / VP8 / VP8L header */
function webpSize(name: string): { w: number; h: number } {
  const b = fs.readFileSync(new URL(name, DIR)), kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { w: 1 + (v & 0x3fff), h: 1 + ((v >> 14) & 0x3fff) }; }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
}
const tops = fs.readdirSync(DIR).filter((f) => f.endsWith('-midup.webp')).map((f) => f.replace('-midup.webp', ''));
const img = ({ w, h }: { w: number; h: number }) => ({ naturalWidth: w, naturalHeight: h, width: w, height: h }) as unknown as HTMLImageElement;

test('a set names the row its painted trunks stand on, and has the picture: one with the other', () => {
  assert.ok(tops.length >= 2);
  // (a set that stands in another's trees, paintedBackdrops.ts TREES_OF, has that one's tops with them: 5-6's)
  assert.deepEqual([...new Set(Object.keys(W5_SEAMS).filter((s) => W5_SEAMS[s].mid.rise !== undefined).map((s) => TREES_OF[s] ?? s))].sort(), tops.sort());
  for (const [s, trees] of Object.entries(TREES_OF)) assert.deepEqual(W5_SEAMS[s], W5_SEAMS[trees!], `${s} stands in ${trees}'s trees`);
});

test('on every phone held upright they reach the top of the view, from their foot up, with no row bare and no picture turned over', () => {
  for (const s of tops) {
    const mid = webpSize(`${s}-mid.webp`), up = webpSize(`${s}-midup.webp`);
    for (const [vw, vh] of [[360, 640], [390, 844], [412, 915], [360, 800], [360, 840]]) {
      // (as the engine passes them, and as scenery.ts places a middle strip, the climb's slide at its lowest)
      const ps = (540 * vw) / 440 / 720, { top, dh } = stripTop('mid', vh, ps, 24 * ps), foot = top + W5_SEAMS[s].mid.rise! * dh;
      const drawn: Array<[number, number]> = [], turned: number[] = [];
      let at = 0;
      const c = { save() {}, restore() {}, translate: (_x: number, y: number) => { at = y; }, scale: (_x: number, y: number) => turned.push(y), drawImage: (...a: unknown[]) => { drawn.push([at + (a[6] as number), at + (a[6] as number) + (a[8] as number)]); } };
      layRise(c as unknown as CanvasRenderingContext2D, img(mid), img(up), 0, foot, 500, dh);
      assert.ok(Math.abs(drawn[0][1] - foot) < 1e-6, 'its foot on the strip');
      assert.ok(drawn.at(-1)![0] <= 0, `${s} on ${vw}x${vh}: ${drawn.at(-1)![0].toFixed(0)} px under the top`);
      assert.equal(turned.length, 0, `${s} on ${vw}x${vh}: tall enough by itself`);
      // (its columns are the strip's own: the trunks meet)
      assert.ok(Math.abs(up.w / up.h * (drawn[0][1] - drawn[0][0]) / dh - mid.w / mid.h) < 0.01);
    }
  }
});
