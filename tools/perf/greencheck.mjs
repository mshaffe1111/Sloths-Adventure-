/**
 * The green screen check (ART-W5C, 2026-12-22): no painted picture ships with green screen left in it. A gate step, under a minute, Chromium.
 *
 *   node tools/perf/greencheck.mjs [file or folder ...]
 *
 * World 5's cut-out strips shipped with bright flat green between a web's threads. This opens every webp and png in src/assets and public and
 * counts 4x4 blocks that are all screen green (g 175 or more, r 45-74% of it, b 42-66%) and flat (each channel within 30), see-through ones too.
 * Real paint is green as well (leaves, moss, a gecko): those pictures are named in greenknown.json with what the green is and how many blocks,
 * each looked at by eye. Fails on a picture that is not named, or one with more green than its line allows; it never passes what it cannot open.
 * A leftover that is found and not cured yet is named there too, with `owed` for its reason, and is printed on every run.
 */
import fs from 'node:fs';
import os from 'node:os';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// (playwright is installed globally in the container: require() finds it through NODE_PATH, an ESM import does not)
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const KNOWN = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'perf', 'greenknown.json'), 'utf8')).pictures;
const walk = (p) => (fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap((f) => walk(path.join(p, f))) : /\.(webp|png)$/i.test(p) ? [p] : []);
const args = process.argv.slice(2);
const files = (args.length ? args.map((a) => path.resolve(a)) : [path.join(root, 'src', 'assets'), path.join(root, 'public')]).flatMap(walk);

/** runs in the page: the green blocks of the picture at `url` and where the first one is */
async function count(url) {
  const bmp = await createImageBitmap(await (await fetch(url)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const W = bmp.width >> 2, cv = new OffscreenCanvas(bmp.width, 512), g = cv.getContext('2d', { willReadFrequently: true });
  let n = 0, at = null;
  for (let y0 = 0; y0 < bmp.height; y0 += 512) { // (a band at a time: the tall sheets are 8000 px)
    g.clearRect(0, 0, bmp.width, 512); g.drawImage(bmp, 0, -y0);
    const rows = Math.min(512, bmp.height - y0) >> 2, d = g.getImageData(0, 0, bmp.width, 512).data;
    for (let by = 0; by < rows; by++) for (let bx = 0; bx < W; bx++) {
      const lo = [255, 255, 255], hi = [0, 0, 0]; let ok = true;
      for (let k = 0; ok && k < 16; k++) {
        const i = ((by * 4 + (k >> 2)) * bmp.width + bx * 4 + (k & 3)) * 4, r = d[i], G = d[i + 1], b = d[i + 2];
        ok = d[i + 3] > 30 && G >= 175 && r * 100 >= G * 45 && r * 100 <= G * 74 && b * 100 >= G * 42 && b * 100 <= G * 66;
        for (let c = 0; ok && c < 3; c++) { lo[c] = Math.min(lo[c], d[i + c]); hi[c] = Math.max(hi[c], d[i + c]); ok = hi[c] - lo[c] <= 30; }
      }
      if (ok) { n++; at ??= [bx * 4, y0 + by * 4]; }
    }
  }
  bmp.close();
  return { n, at };
}

const browser = await chromium.launch();
const ctx = await browser.newContext();
await ctx.route('http://art.local/**', (r) => {
  const p = decodeURIComponent(new URL(r.request().url()).pathname);
  return p === '/' ? r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }) : r.fulfill({ path: p, contentType: p.endsWith('.png') ? 'image/png' : 'image/webp' });
});
const todo = [...files], found = [], broken = [];
await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, async () => {
  const page = await ctx.newPage(); await page.goto('http://art.local/');
  for (let f; (f = todo.pop()); ) {
    try { const { n, at } = await page.evaluate(count, 'http://art.local' + encodeURI(f)); if (n) found.push({ f: path.relative(root, f).split(path.sep).join('/'), n, at }); }
    catch (e) { broken.push(`${path.relative(root, f)}: ${String(e.message).split('\n')[0]}`); }
  }
}));
await browser.close();
if (process.env.GREEN_LIST) console.log(JSON.stringify(Object.fromEntries(found.sort((a, b) => b.n - a.n).map((x) => [x.f, x.n]))));
const bad = found.filter((x) => x.n > (KNOWN[x.f]?.blocks ?? 0)).sort((a, b) => b.n - a.n);
for (const [f, k] of Object.entries(KNOWN)) if (k.owed) console.log(`OWED ${f}: ${k.owed}`);
for (const x of bad) console.log(`GREEN SCREEN? ${x.f}: ${x.n} flat green blocks (${KNOWN[x.f]?.blocks ?? 0} allowed), the first at ${x.at.join(',')}. Clear it (tools/art/greenscrap/clear.py), or name it in greenknown.json if it is paint`);
for (const b of broken) console.log(`COULD NOT OPEN ${b}`);
console.log(`greencheck: ${files.length} pictures, ${found.length} with this green, bad ${bad.length + broken.length}`);
process.exit(bad.length + broken.length || !files.length ? 1 : 0);
