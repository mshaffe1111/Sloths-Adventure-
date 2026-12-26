/**
 * A strip unpacked off the main thread draws the very px of the plain <img> (src/game/stripAside.ts; REL-51, 12-23): every strip of
 * src/assets/backdrops, drawn both ways at the scales it is ever cut at, the values compared one by one.
 *   node tools/perf/asidecheck.mjs <port of a dev server> [strips matching]
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, only = ''] = process.argv.slice(2), dir = path.resolve(import.meta.dirname, '../../src/assets/backdrops');
const names = fs.readdirSync(dir).filter((f) => /^w\d+.*-.*\.webp$/.test(f) && f.includes(only)).map((f) => f.slice(0, -5)).sort();
const SCALES = [0.36, 0.45, 0.4718, 0.5, 0.5992, 0.6452, 0.7541, 0.903, 1.0054, 1.21];
const b = await chromium.launch(), p = await b.newPage();
await p.goto(`http://127.0.0.1:${port}/src/assets/backdrops/${names[0]}.webp`);
let n = 0, bad = 0, asImg = 0;
for (const name of names) {
  const r = await p.evaluate(async ([name, scales]) => {
    const A = await import('/src/game/stripAside.ts'), url = `/src/assets/backdrops/${name}.webp`, im = new Image();
    im.src = url; await im.decode(); await A.unpackAside(im, url);
    if (!A.hasAside(im)) return 'NOT UNPACKED ASIDE';
    const W = im.naturalWidth, H = im.naturalHeight, out = [];
    for (const k of scales) {
      // (as makeFit asks: a whole width, a height with its fraction, laid at a whole row)
      const w = Math.ceil(W * k) + 1, h = H * k + 0.37, px = [];
      for (const way of [0, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = Math.ceil(h) + 7; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; if (way) A.drawAside(g, im, W, H, 0, 5, w, h); else g.drawImage(im, 0, 0, W, H, 0, 5, w, h); px.push(new Uint32Array(g.getImageData(0, 0, c.width, c.height).data.buffer)); c.width = 0; }
      let d = 0; for (let i = 0; i < px[0].length; i++) if (px[0][i] !== px[1][i]) d++;
      out.push([k, d, A.roadOf(W, H, w, h)]);
    }
    A.letAsideGo(im); return out;
  }, [name, SCALES]);
  if (typeof r === 'string') { bad++; console.log(name, r); continue; }
  for (const [k, d, road] of r) { n++; if (road === 'img') asImg++; if (d) { bad++; console.log(`${name} at ${k} (${road}): ${d} px differ`); } }
}
await b.close();
console.log(`asidecheck: ${names.length} strips, ${n} drawings (${asImg} of them by the <img> itself), ${bad} differ: ${bad ? 'FAIL' : 'PASS'}`);
process.exit(bad ? 1 : 0);
