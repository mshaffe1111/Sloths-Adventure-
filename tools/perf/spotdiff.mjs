/**
 * Two builds' stills at the same draw check spots, pixel for pixel (ENG-FALLDRAW): a cut that leaves out only what is never seen must
 * change no pixel. Shoot each build with PERF_SHOT_SPOTS=1 (run.mjs writes <results dir>/spots/<scenario>-<orient>-<spot>.png), then
 *
 *   node tools/perf/spotdiff.mjs <before results dir> <after results dir> [outDir]
 *
 * Per still: the pixels that differ (any channel), the largest difference, and their box; with outDir, a side-by-side of each still that
 * differs (before | after | the differing pixels in red). Exit 1 when any still differs or is missing from either side.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const [a, b, outDir] = process.argv.slice(2);
if (!a || !b) { console.error('usage: node tools/perf/spotdiff.mjs <before dir> <after dir> [outDir]'); process.exit(2); }
const list = (d) => (fs.existsSync(path.join(d, 'spots')) ? fs.readdirSync(path.join(d, 'spots')).filter((f) => f.endsWith('.png')) : []);
const names = [...new Set([...list(a), ...list(b)])].sort();
if (!names.length) { console.error('no stills: shoot both with PERF_SHOT_SPOTS=1'); process.exit(2); }
const browser = await chromium.launch();
const page = await browser.newPage();
let bad = 0;
for (const n of names) {
  const fa = path.join(a, 'spots', n), fb = path.join(b, 'spots', n);
  if (!fs.existsSync(fa) || !fs.existsSync(fb)) { console.log(`${n}: missing ${fs.existsSync(fa) ? 'after' : 'before'}`); bad++; continue; }
  const url = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
  const r = await page.evaluate(async ([ua, ub, side]) => {
    const load = async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return { c, d: g.getImageData(0, 0, i.width, i.height) }; };
    const A = await load(ua), B = await load(ub);
    const w = A.d.width, h = A.d.height;
    if (B.d.width !== w || B.d.height !== h) return { size: `${w}x${h} vs ${B.d.width}x${B.d.height}` };
    let n = 0, max = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
    const red = new ImageData(w, h);
    for (let i = 0; i < A.d.data.length; i += 4) {
      let m = 0;
      for (let k = 0; k < 4; k++) m = Math.max(m, Math.abs(A.d.data[i + k] - B.d.data[i + k]));
      const p = i / 4, x = p % w, y = (p - x) / w;
      red.data[i] = 255; red.data[i + 3] = m ? 255 : 0;
      if (!m) continue;
      n++; if (m > max) max = m;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    let png = null;
    if (n && side) {
      const c = document.createElement('canvas'); c.width = w * 3; c.height = h;
      const g = c.getContext('2d'); g.drawImage(A.c, 0, 0); g.drawImage(B.c, w, 0); g.drawImage(B.c, 2 * w, 0); g.globalAlpha = 0.4; g.fillStyle = '#000'; g.fillRect(2 * w, 0, w, h); g.globalAlpha = 1;
      const rc = document.createElement('canvas'); rc.width = w; rc.height = h; rc.getContext('2d').putImageData(red, 0, 0); g.drawImage(rc, 2 * w, 0);
      png = c.toDataURL('image/png');
    }
    return { n, max, box: n ? [x0, y0, x1, y1] : null, of: w * h, png };
  }, [url(fa), url(fb), !!outDir]);
  if (r.size) { console.log(`${n}: sizes differ ${r.size}`); bad++; continue; }
  console.log(`${n}: ${r.n ? `DIFFERS ${r.n} px of ${r.of} (largest ${r.max}, box ${r.box.join(',')})` : 'identical'}`);
  if (r.n) {
    bad++;
    if (outDir && r.png) { fs.mkdirSync(outDir, { recursive: true }); fs.writeFileSync(path.join(outDir, n.replace('.png', '-diff.png')), Buffer.from(r.png.split(',')[1], 'base64')); }
  }
}
await browser.close();
console.log(bad ? `spotdiff: ${bad} of ${names.length} stills differ or are missing` : `spotdiff: all ${names.length} stills identical`);
process.exit(bad ? 1 : 0);
