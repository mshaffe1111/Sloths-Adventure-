/**
 * All ten worlds' maps with stages behind him, the next one and shut ones on each: node tools/menus/maps.mjs <dist> <out> [412x785,844x390]
 * Writes <out>/<size>-<world>.png; sheets of them, and the third-size look test (the lead, 1-1-2027), by tools/menus/mapsheet.py.
 */
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'); const [, , D, O, sizes = '412x785,844x390'] = process.argv; fs.mkdirSync(O, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; const f = path.join(D, u); if (!f.startsWith(D) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=3600' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}/?lessons=off`, b = await chromium.launch();
const jobs = sizes.split(',').flatMap((s) => Array.from({ length: 10 }, (_, i) => [s, i + 1]));
await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) { const [s, w] = j, [width, height] = s.split('x').map(Number), p = await b.newPage({ viewport: { width, height } }); await p.goto(base);
  await p.evaluate((w) => { const L = localStorage; L.clear(); for (const [k, v] of [['howto_seen', 1], ['coach_done', 1], ['difficulty', 'normal']]) L.setItem(`sloth_${k}`, v); for (let W = 1; W <= w; W++) { L.setItem(`sloth_story_w${W}`, '1'); for (let m = 1; m <= (W < w ? 10 : 4); m++) L.setItem(`sloth_lvl_${W}-${m}`, JSON.stringify({ completed: true, stars: 1 + (m % 3), highScore: 900, bestTime: 90 })); } for (const x of ['4-D', '5-M']) L.setItem(`sloth_lvl_${x}`, JSON.stringify({ completed: true, stars: 2, highScore: 900, bestTime: 90 })); }, w);
  await p.goto(base); await p.locator('.ttl-leaf').first().waitFor({ state: 'attached' }); await p.evaluate(() => document.querySelector('.ttl-leaf').click()); await p.locator('.wm-head').waitFor(); await p.waitForTimeout(2200); await p.screenshot({ path: path.join(O, `${s}-${w}.png`) }); await p.close(); } }));
await b.close(); srv.close(); console.log(`${fs.readdirSync(O).filter((f) => f.endsWith('.png')).length} maps`);
