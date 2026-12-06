// one still of 3-1's first thorn bed (list index <idx>, Normal) from a FRESH load of the built development page (its __engine hook), 390x844 at
// deviceScaleFactor 2: Pokey set down once on the bed's left lip (feet = player.y, 2 px over the top), physics settles him, then the still
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [distArg, idx, out, orient = 'up'] = process.argv.slice(2);
const dist = path.resolve(distArg), PREFIX = '/Sloths-Adventure-/';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const server = http.createServer((req, res) => { let u = decodeURIComponent(req.url.split('?')[0]); if (!u.startsWith(PREFIX)) { res.writeHead(404); res.end(); return; } u = u.slice(PREFIX.length) || 'index.html'; const p = path.join(dist, u); if (!p.startsWith(dist) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: orient === 'up' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); } catch {} });
const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
await page.goto(`http://127.0.0.1:${server.address().port}${PREFIX}index.html?layout=${Number(idx) - 1}&lessons=off#autostart=1&level=3-1`, { timeout: 120000 });
const eng = `(typeof window.__engine === 'function' ? window.__engine() : window.__engine)`;
let info = null;
for (let i = 0; i < 200 && !info; i++) { await page.waitForTimeout(500); info = await page.evaluate((E) => { const e = eval(E); return e && e.currentStage && e.currentStage.config.id === '3-1' && e.player && e.gameTime > 1 ? { id: e.currentStage.config.id, seed: e.currentStage.gen2?.seed } : null; }, eng).catch(() => null); if (!info) { const sk = page.getByRole('button', { name: /^skip/i }).first(); if (await sk.isVisible().catch(() => false)) await sk.click().catch(() => {}); } }
if (!info) { console.log('NOT STARTED', JSON.stringify(errs)); process.exit(1); }
await page.waitForTimeout(3000);
const set = await page.evaluate((E) => {
  const e = eval(E); const P = e.platforms;
  const bed = P.filter((q) => q.pit === 'hurt' && !q.broken).sort((a, b) => a.y - b.y || a.x - b.x)[0];
  const lip = P.filter((q) => q !== bed && q.type === 'solid' && q.y < bed.y - 30 && bed.y - q.y <= 300 && Math.abs(q.x + q.width - bed.x) < 3)[0];
  const p = e.player; p.x = lip.x + lip.width - 60; p.y = lip.y - 2; p.vx = 0; p.vy = 0; p.facing = 1;
  return { bed: [bed.x, bed.y, bed.width, bed.height, bed.floorArt], lip: [lip.x, lip.y, lip.width] };
}, eng);
await page.waitForTimeout(2500);
const st = await page.evaluate((E) => { const e = eval(E); const p = e.player; return { feet: Math.round(p.y), x: Math.round(p.x), grounded: !!p.grounded, dpr: window.devicePixelRatio, canvas: `${e.canvas.width}x${e.canvas.height}` }; }, eng);
const js = fs.readdirSync(path.join(dist, 'assets')).filter((f) => /^index-.*\.js$/.test(f))[0];
await page.screenshot({ path: out, type: out.endsWith('.png') ? 'png' : 'jpeg', quality: out.endsWith('.png') ? undefined : 90 });
console.log(JSON.stringify({ built: js, list: Number(idx), setting: await page.evaluate(() => localStorage.getItem('sloth_difficulty')), ...info, ...set, ...st, orient, pageErrors: errs.length }));
await browser.close(); server.close();
