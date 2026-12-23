/**
 * A HALL'S PAGE (7-9; toy/HallToyApp.tsx), PLAYED WITH REAL TOUCHES by touch-sized Chromium in real time, both ways up:
 *   node tools/testlink/hallplay.mjs <out dir> [--hall 6 [--wrong]] [--again] [--wild 40]
 * It serves tools/testlink/dist-toy-hall3. A thumb pushes him in, lifts once he is well on the piece, and all four ride up; a tap for the petal on the way; then the thumb walks him out.
 * `--hall 6`: that hall, by its own way: a hop on the first piece, then the next, then the third and two hops more (`--wrong`: up and down with the first one twice before
 * that, till the right one lifts a finger). `--again`: up there he hops first (the piece goes down with them, finds no hand, comes back up: they look down, then at him). `--wild n`: n seconds of any touches first (pushes both
 * ways, flicks, taps, two thumbs), then the same hand walks him out from wherever that left him. Exit 1 when he did not get out or an error came.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-hall3'), out = process.argv[2], arg = (k) => process.argv.indexOf(k), again = arg('--again') > 0, six = arg('--hall') > 0 && process.argv[arg('--hall') + 1] === '6', wild = arg('--wild') > 0 ? Number(process.argv[arg('--wild') + 1]) : 0;
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));

// DIRECT-54's hand: keys, real time. node hall54.mjs <out> <up|side> <think>
const [n, thinkS] = process.argv.slice(3), think = +thinkS, url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const [W, H] = n === 'up' ? [390, 844] : [844, 390], ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), k = page.keyboard; page.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200)));
await page.goto(url); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
let key = null, was = null, idle = 0, run = 0, long = 0, longAt = 0, t0 = 0, N = 0, shot = -9, tag = '', inside = false; const set = async (z) => { if (z === key) return; if (key) await k.up(key); if (z) await k.down(z); key = z; };
const st = async () => { const q = await page.evaluate(() => { const e = window.__toy.engine(), h = e.pieces.find((q) => q.kind === 'hall'), s = h.runs[0], r = h.rows[0]; return { t: e.gameTime, x: e.player.x - r.x, y: e.player.y - r.y, gr: e.player.grounded, g: s.g, ride: s.ride?.kind ?? '', ph: s.ride?.ph ?? '', three: s.three.map((q) => Math.round(q.x)), looks: s.three.map((q) => q.look), stir: s.pieces.map((q) => +q.stir.toFixed(1)), rides: s.rides.map((q) => 'ABC'[q.c ?? 0] + q.kind), petals: h.caught, over: !!document.querySelector('.ft-again'), z: e.zoom }; }); if (!inside && q.x > 0) { inside = true; t0 = q.t; } if (was && inside) { const d = q.t - was.t; if (d <= 0) { /* the same frame, asked twice */ } else if (!key && q.gr && d < 1) { idle += d; run += d; if (run > long) { long = run; longAt = q.t - t0; } } else run = 0; } was = q; if (q.t - shot > 0.5) { shot = q.t; await page.screenshot({ path: path.join(out, `${tag}-${String(++N).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 80 }); } return q; };
const nap = (ms) => page.waitForTimeout(ms), rest = async (s) => { await set(null); const e = (was ?? (await st())).t + s; while ((await st()).t < e) await nap(10); }, walk = async (x, s = 7) => { let q = await st(); const d = Math.sign(x - q.x), e = Date.now() + s * 1000; while ((x - q.x) * d > 6 && Date.now() < e && !q.over) { await set(d > 0 ? 'ArrowRight' : 'ArrowLeft'); q = await st(); await nap(8); } await set(null); return q; };
const ride = async (s = 9) => { const r = (await st()).rides.length, e = Date.now() + s * 1000; let q = await st(), hopped = false; while (Date.now() < e) { q = await st(); if (q.ride && !hopped && q.gr) { const m = q.t; if (q.ph !== 'feel') { hopped = 1; setTimeout(() => k.press('ArrowUp', { delay: 60 }).catch(() => {}), 550); } } if (!q.ride && q.rides.length > r) return q; await nap(8); } return q; };
const hop = () => k.press('ArrowUp', { delay: 60 }), begin = async (name, i) => { tag = name; N = 0; idle = run = long = 0; inside = false; was = null; shot = -9; if (i) { await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: i }).tap(); await nap(700); } await st(); }, end = async (name) => { const q = was, T = q.t - t0; console.log(`${n} ${name}: ${T.toFixed(1)} s from the door, stands ${idle.toFixed(1)} (${Math.round(100 * idle / T)} %), longest ${long.toFixed(1)} at ${longAt.toFixed(1)}; rides ${q.rides.join(' ')}; petals ${q.petals}; ${q.over ? 'OUT' : 'not out'}`); };
const c = (i) => 22 + i * 212 + 95, out6 = async () => { let q = await st(); const e = Date.now() + 9000; await set('ArrowRight'); while (!q.over && Date.now() < e) { q = await st(); await nap(10); } await set(null); };
await begin('h3'); await walk(c(1)); await ride(); await rest(think); { let q = await st(); const e = Date.now() + 9000; await set('ArrowLeft'); while (!q.over && Date.now() < e) { q = await st(); await nap(10); } await set(null); } await end('hall 3, stops in the middle of the piece');
await begin('h3edge', 'Hall 3'); await walk(234 + 55); await rest(6); console.log(`   he stops 55 px in: after 6 s rides ${was.rides.length}, the three at ${was.three} look ${was.looks}`); await walk(c(1) + 30); await ride(); await end('hall 3, stops too early first');
await begin('h6', 'Hall 6'); await walk(c(0)); await rest(think); await hop(); await ride(); await rest(think); await walk(c(1)); await ride(); await rest(think); await walk(c(2)); await ride(); await rest(think); await hop(); await ride(); await rest(think); await hop(); await ride(); await rest(think); await out6(); await end('hall 6');
await begin('h6w', 'Hall 6'); await walk(c(0)); await rest(think); await hop(); await ride(); for (let i = 0; i < 4; i++) { await rest(think); await hop(); await ride(); } let hi = 0; const e = Date.now() + 5000; while (Date.now() < e) { const q = await st(); hi = Math.max(hi, ...q.stir); await nap(16); } console.log(`   up and down with A four times more: rides ${was.rides.join(' ')}, a finger lifted ${hi}`); await end('hall 6, wrong on purpose');
await b.close(); srv.close();
