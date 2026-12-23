// DIRECT-54's hand on the lean/catch page: real keys, real time. node lp.mjs <out> <lean|catch> <upright|sideways>
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); const [out, way, name] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const dist = path.resolve('tools/testlink/dist-toy-lean'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const [width, height] = name === 'upright' ? [390, 844] : [844, 390], ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200)));
await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
if (way === 'catch') { await p.locator('.ft-chip').tap(); await p.getByText('Catch', { exact: true }).first().tap(); await p.waitForTimeout(900); }
const k = p.keyboard; let held = null, N = 1000, last = 0, t0 = Date.now(); const idle = { stand: 0, lean: 0, move: 0 }; let was = null;
const S = async () => { const q = await p.evaluate(() => { const e = window.__toy.engine(), P = e.player, w = e.pieces.find((q) => q.kind === 'roller'); return { t: e.gameTime, x: P.x, y: P.y, g: P.grounded, vx: P.vx, s: w.stones.map((q) => ({ id: q.s.id, ph: q.r.phase, x: q.r.x, y: q.r.y, w: q.s.size, v: q.r.v })), done: !!document.querySelector('.ft-again') }; });
  if (was) { const d = q.t - was.t; if (d > 0 && d < 1) idle[held && Math.abs(q.x - was.x) < 40 * d ? 'lean' : Math.abs(q.x - was.x) < 25 * d && q.g ? 'stand' : 'move'] += d; } was = q;
  if (Date.now() - last > 450) { last = Date.now(); await p.screenshot({ path: path.join(out, `f-${++N}.jpg`), type: 'jpeg', quality: 80 }); } return q; };
const key = async (z) => { if (z === held) return; if (held) await k.up(held); if (z) await k.down(z); held = z; }, R = 'ArrowRight', Lf = 'ArrowLeft';
const till = async (fn, s = 14) => { let q; for (const end = Date.now() + s * 1000; Date.now() < end; await p.waitForTimeout(16)) { q = await S(); if (q.done || fn(q)) return true; } console.log('  gave up', JSON.stringify(q)); return false; };
const say = async (m) => { const q = await S(); console.log(`${((Date.now() - t0) / 1000).toFixed(1)} s ${m}: he ${q.x | 0},${q.y | 0}; ${q.s.map((s) => `${s.id} ${s.ph} ${s.x | 0}`).join(', ')}`); };
const L = (q) => q.s[0], B = (q) => q.s[1];
const over = async (i, d) => { for (let n = 0; n < 5; n++) { let q = await S(); const past = (q) => (d > 0 ? q.x > q.s[i].x + q.s[i].w + 14 : q.x < q.s[i].x - 14) && q.g; if (past(q)) return true; await key(d > 0 ? R : Lf);
  await till((q) => past(q) || (d > 0 ? q.s[i].x - q.x < 60 && q.s[i].x > q.x : q.x - q.s[i].x - q.s[i].w < 60 && q.x > q.s[i].x), 6); if (past(await S())) break; await k.down('ArrowUp'); await p.waitForTimeout(190); await k.up('ArrowUp'); await till((q) => (d > 0 ? q.x > q.s[i].x + q.s[i].w + 26 : q.x < q.s[i].x - 26), 1.2); await key(null); await till((q) => q.g, 2); } await key(null); return past(await S()); };
const goto = async (x) => { for (let n = 0; n < 4; n++) { const q = await S(); if (Math.abs(q.x - x) < 14) break; const d = Math.sign(x - q.x); await key(d > 0 ? R : Lf); await till((q) => (x - q.x) * d < 14, 6); await key(null); await p.waitForTimeout(140); } };
const quiet = (s) => s.ph === 'sleep' || s.ph === 'in';
await say('start');
if (way === 'lean') {
  await key(R); await till((q) => L(q).ph === 'fall' || L(q).ph === 'bed', 20); await key(null); await say('row 1'); await till((q) => quiet(L(q)), 4);
  await over(0, 1); await say('over the little one'); await key(R); await till((q) => B(q).ph === 'in' || B(q).ph === 'wake', 14); await key(null); await say('big one'); await p.waitForTimeout(400);
  await over(0, -1); await say('back behind the little one'); await key(R); await till((q) => L(q).ph === 'in' || L(q).ph === 'wake', 16); await key(null); await say('little one'); await over(0, 1); await key(R); await till((q) => q.done, 10); await key(null);
} else {
  const shove = async (i) => { await key(R); await till((q) => q.s[i].ph === 'think' || q.s[i].ph === 'no', 6); await key(null); };
  await shove(0); await say('shoved'); await till((q) => L(q).ph === 'sleep' && L(q).y > 900, 20); await say('little lies'); await over(0, 1); await shove(1); await say('big shoved'); await till((q) => quiet(B(q)), 9); await say('big in');
  for (const worn of [1760, 2110]) { for (let n = 0; n < 4; n++) { const q = await S(); if (quiet(L(q)) && Math.abs(L(q).x + 26 - worn) <= 45) break; await over(0, -1); await shove(0); await say('shoved'); await over(0, 1); await goto(worn + 58); await say(`stands at ${worn + 58}`); await till((q) => quiet(L(q)), 14); await say('it lies'); } await p.waitForTimeout(2600); await say('after the wall'); }
  await key(R); await till((q) => q.done, 8); await key(null);
}
await say('end'); console.log(name, way, `done ${(await S()).done}; leaning ${idle.lean.toFixed(1)} standing ${idle.stand.toFixed(1)} moving ${idle.move.toFixed(1)} s`); console.log(await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('lean-toy-plays') ?? '[]').at(-1) ?? '')).then((s) => s.replace(/\\n/g, '\n').slice(0, 1200)));
await b.close(); srv.close();
