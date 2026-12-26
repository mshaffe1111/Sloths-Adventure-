/**
 * THE STRIPS' FIRST PAINTED ROWS, measured here and shipped as data (src/game/stripInkData.ts; REL-51, 12-22). The game used to measure each
 * strip as it was unpacked (stripInk.ts measureInk: a quarter of a second in one block at World 5's change of light, in the middle of play).
 *   node tools/perf/stripink.mjs           measure every src/assets/backdrops/w*.webp in Chromium, the game's own search, and write the file
 *   node tools/perf/stripink.mjs --check   write nothing; fail if any row differs from the file's
 * stripInk.test.ts fails on a strip with no row, or one whose picture has changed since (its sha): run this again then.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(import.meta.dirname, '../..'), dir = path.join(root, 'src/assets/backdrops'), out = path.join(root, 'src/game/stripInkData.ts');
const files = fs.readdirSync(dir).filter((f) => /^w\d+.*-.*\.webp$/.test(f)).sort();
const srv = http.createServer((q, r) => { const f = path.basename(decodeURIComponent(q.url)); if (!f) { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html>'); } r.writeHead(200, { 'content-type': 'image/webp' }); fs.createReadStream(path.join(dir, f)).pipe(r); });
await new Promise((k) => srv.listen(0, '127.0.0.1', k));
const b = await chromium.launch(), p = await b.newPage();
await p.goto(`http://127.0.0.1:${srv.address().port}/`);
const rows = {};
for (const f of files) rows[f.replace('.webp', '')] = await p.evaluate(async (u) => {
  const im = new Image(); im.src = u; await im.decode();
  const w = im.naturalWidth, h = im.naturalHeight, cv = document.createElement('canvas'); cv.width = w; cv.height = 64;
  const c = cv.getContext('2d', { willReadFrequently: true });
  // (stripInk.ts firstInkRow: the first row with any pixel not fully clear; 0 for a strip with none)
  for (let y0 = 0; y0 < h; y0 += 64) { const n = Math.min(64, h - y0); c.clearRect(0, 0, w, 64); c.drawImage(im, 0, y0, w, n, 0, 0, w, n); const d = c.getImageData(0, 0, w, n).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return y0 + Math.floor((i >> 2) / w); }
  return 0;
}, `/${f}`);
await b.close(); srv.close();
const sha = Object.fromEntries(files.map((f) => [f.replace('.webp', ''), crypto.createHash('sha1').update(fs.readFileSync(path.join(dir, f))).digest('hex').slice(0, 10)]));
const text = `/** Written by tools/perf/stripink.mjs: do not edit. Each backdrop strip's first row holding any paint (source px from its top; stripInk.ts). */
export const STRIP_INK: Readonly<Record<string, number>> = ${JSON.stringify(rows).replace(/,/g, ', ').replace(/(.{120,160}?), /g, '$1,\n  ')};

/** the pictures the rows were measured on (stripInk.test.ts alone reads it) */
export const STRIP_SHA: Readonly<Record<string, string>> = ${JSON.stringify(sha).replace(/,/g, ', ').replace(/(.{120,160}?), /g, '$1,\n  ')};
`;
if (process.argv.includes('--check')) { const same = fs.existsSync(out) && fs.readFileSync(out, 'utf8') === text; console.log(`stripink: ${files.length} strips, ${same ? 'PASS' : 'FAIL: run node tools/perf/stripink.mjs'}`); process.exit(same ? 0 : 1); }
fs.writeFileSync(out, text); console.log(`stripink: ${files.length} strips written`);
