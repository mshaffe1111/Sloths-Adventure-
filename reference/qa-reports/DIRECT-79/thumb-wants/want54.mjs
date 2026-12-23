import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-hall3'), out = process.argv[2], arg = (k) => process.argv.indexOf(k), again = arg('--again') > 0, six = arg('--hall') > 0 ? process.argv[arg('--hall') + 1] : '', wild = arg('--wild') > 0 ? Number(process.argv[arg('--wild') + 1]) : 0;
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
// DIRECT-54's hand for the whole row: keys, real time. node row54.mjs <out> <up|side> <think s> [edge]
const [n, thinkS, how, only] = process.argv.slice(3), think = +thinkS, url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const [W, H] = n === 'up' ? [390, 844] : [844, 390], ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), k = page.keyboard; page.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200)));
await page.goto(url); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
let key = null, was = null, shot = -9, N = 0, h = -1; const S = []; const set = async (z) => { if (z === key) return; if (key) await k.up(key); if (z) await k.down(z); key = z; }, nap = (ms) => page.waitForTimeout(ms);
const st = async () => { const q = await page.evaluate(() => { const e = window.__toy.engine(), h = e.pieces.find((q) => q.kind === 'hall'), s = h.runs[h.now], r = h.rows[h.now], B = h.inBrow; return { t: e.gameTime, hall: B ? 7 : h.now, x: e.player.x - (r?.x ?? 0), y: e.player.y - (r?.y ?? 0), gr: e.player.grounded, ph: B ? 'face' : s.ride ? s.ride.ph : '', far: B ? 0 : Math.max(...s.three.map((q) => Math.abs(q.x - (e.player.x - r.x)))), px: e.player.x, py: e.player.y, pet: h.petals.filter((q) => !q.got && q.t > 0).map((q) => [q.x, q.y, !!q.run, !!q.hangs]), fdone: B ? !!h.brow.run.done : false, g: s?.g ?? 0, ride: B ? '' : s.ride?.kind ?? '', three: B ? [] : s.three.map((q) => Math.round(q.x)), rides: B ? 0 : s.rides.length, petals: h.caught, over: !!document.querySelector('.ft-again'), m: window.__toy.next() }; });
  if (q.hall !== h) { h = q.hall; S[h] = { t0: q.t, idle: 0, run: 0, long: 0, rides: 0 }; } const s = S[h]; s.t = q.t; s.rides = q.rides; if (was) { const d = q.t - was.t; if (d > 0 && !key && q.gr && d < 1) { s.idle += d; { const w = q.ph === 'face' ? (q.fdone ? 'end' : 'face') : q.ph || (q.far > 118 ? 'come' : 'ready'); (s.by ??= {})[w] = (s.by[w] ?? 0) + d; } s.run += d; if (s.run > s.long) { s.long = s.run; s.at = q.t - s.t0; } } else if (d > 0) s.run = 0; } was = q;
  if (q.t - shot > 0.7) { shot = q.t; await page.screenshot({ path: path.join(out, `h${h}-${String(++N).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 80 }); } return q; };
const rest = async (s) => { await set(null); const e = (await st()).t + s; while ((await st()).t < e) await nap(8); }, dir = (d) => set(d > 0 ? 'ArrowRight' : 'ArrowLeft'), hop = async () => { await k.press('ArrowUp', { delay: 60 }); };
const calls = async () => { await set(null); let q = await st(); if (q.m.hop) return; if (!q.ride && q.gr && q.far > 118) { await nap(120); await hop(); } };
const T0 = Date.now(); let q = await st(), stuck = 0;
if (only) { await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: only, exact: true }).tap(); await nap(900); was = null; h = -1; S.length = 0; q = await st(); }
let bn = -1, bl = -1, err = 0, bw = null, stuckB = 0, bLost = 0, bT = 0; const notes = []; const rnd = () => Math.random() - 0.5;
while (!q.over && Date.now() - T0 < 285000) { q = await st(); const m = q.m; if (m.brow) { if (!bT) bT = q.t; if (m.done) { if (!bw) { bw = q.t; notes.push(`whole after ${(q.t - bT).toFixed(1)} s, tipped over ${m.lost}`); } await set(null); await nap(20); continue; } if (m.back > 0) { await set(null); await nap(10); continue; }
  if (m.n !== bn || m.lost !== bl) { err = rnd() * 2 * (+process.env.OFF || 10) * (m.lost !== bl && m.n === bn ? 0.5 : 1); bn = m.n; bl = m.lost; } let X = m.aim + err; if (how === 'middle') X = m.t > m.w - 1 && m.t < m.w + 1.6 ? (m.aim > 0 ? 216 : -216) : 0; const M = X - m.x; await set(Math.abs(M) < (key ? 9 : 22) ? null : M > 0 ? 'ArrowRight' : 'ArrowLeft'); await nap(8); continue; }
  if (m.c === null || m.stair) { await dir(m.stair || m.out); const H0 = q.hall; const e = Date.now() + 14000; while (!q.over && q.hall === H0 && !(m.stair && q.g === 0) && Date.now() < e) { q = await st(); await nap(8); } if (Date.now() >= e) { console.log('STUCK going out of hall', H0, JSON.stringify(q)); break; } await set(null); continue; }
  const to = how === 'edge' && !m.hop ? m.mid - (q.x < m.mid ? 1 : -1) * 40 : m.mid + (q.three[0] < m.mid ? 14 : -14);
  if (!m.on || (how !== 'edge' && Math.abs(q.x - to) > 24)) { const d = q.x < to ? 1 : -1; await dir(d); const e = Date.now() + 9000; while (d * (q.x - to) < -8 && Date.now() < e) { q = await st(); await nap(6); } await set(null); }
  if (process.env.WANT) await calls(); else await rest(think); q = await st(); if (q.m.hop && !q.ride) { const e = Date.now() + 4000; while (!q.three.every((z) => Math.abs(z - q.x) < 110) && Date.now() < e) { q = await st(); await nap(8); } await hop(); }
  const n0 = q.rides, e = Date.now() + 9000; let hopped = false, t1 = 0; while (Date.now() < e) { q = await st(); if (q.ride && !t1) t1 = q.t; if (q.ride && !hopped && q.t - t1 > 0.75) { hopped = true; await hop(); } if (q.rides > n0 && !q.ride) break; if (process.env.WANT && q.ride) { const z = q.pet.filter((a) => a[2]).sort((a, b) => (q.ph === 'up' ? b[1] - a[1] : a[1] - b[1]))[0]; if (z) { hopped = true; const M = z[0] - q.px; await set(Math.abs(M) < 6 ? null : M > 0 ? 'ArrowRight' : 'ArrowLeft'); } else await set(null); } await nap(8); } await set(null);
  if (Date.now() >= e && ++stuck > 4) { console.log('NO RIDE', JSON.stringify(q)); break; } }
await set(null); await nap(300); const names = [1, 2, 3, 4, 6, 7, 8, 9]; let tot = 0, idle = 0;
for (const [i, s] of S.entries()) if (s) { tot += s.t - s.t0; idle += s.idle; console.log(`${n} hall ${names[i]}: ${(s.t - s.t0).toFixed(1)} s, stands ${s.idle.toFixed(1)}, longest ${s.long.toFixed(1)} at ${(s.at ?? 0).toFixed(1)}, rides ${s.rides}  ${Object.entries(s.by ?? {}).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ')}`); }
console.log(`${n} think ${think} ${how ?? ''}: ${q.over ? 'OUT' : 'NOT OUT'} ${tot.toFixed(1)} s, thumb off ${Math.round(100 * idle / tot)} %, petals ${q.petals}; the face: ${notes.join()}`); await b.close(); srv.close();
