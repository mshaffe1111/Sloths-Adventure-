// swing.mjs <dist> <out.jpg-prefix>: the first visit's picture over 6 s, every animation set to the same moment by hand (so a busy machine changes nothing); a sheet of 12 frames and, large, his claws and her fist
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'), [, , D, O] = process.argv, T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' };
const s = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]).replace('/Sloths-Adventure-/', '/'); if (u === '/') u = '/index.html'; const f = path.join(D, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }); await new Promise((r) => s.listen(0, r));
const b = await chromium.launch(); fs.mkdirSync(O, { recursive: true });
await Promise.all([[412, 785, 'up'], [844, 390, 'side']].map(async ([w, h, way]) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', (e) => console.log(way, 'PAGEERR', e.message));
  await p.goto(`http://127.0.0.1:${s.address().port}/Sloths-Adventure-/`); await p.waitForFunction(() => window.__front?.ready, null, { timeout: 30000 }); await p.waitForTimeout(1800);
  for (let i = 0; i < 12; i++) {
    const a = await p.evaluate((t) => { const f = document.getElementById('front'); for (const x of document.getAnimations()) if (x.effect?.target && f.contains(x.effect.target) && /fr-/.test(x.animationName ?? '')) { x.pause(); x.currentTime = t; } const m = [...document.querySelectorAll('.fr-m-swing')].map((e) => getComputedStyle(e).transform); return m.map((v) => { const q = new DOMMatrix(v); return +((Math.atan2(q.b, q.a) * 180) / Math.PI).toFixed(2); }); }, i * 500 + 6800);
    await p.waitForTimeout(60); await p.screenshot({ path: `${O}/${way}-${String(i).padStart(2, '0')}.png` }); console.log(way, (i / 2).toFixed(1), 's: he hangs at', a.join(' '), 'degrees');
  } await c.close();
})); await b.close(); s.close();
