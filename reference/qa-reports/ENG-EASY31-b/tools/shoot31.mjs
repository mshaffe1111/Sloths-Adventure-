// scratch stills: node shoot31.mjs <root> <outDir> <prefix> <easy|normal> <port> x1,x2 y
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [root, outDir, prefix, diff, portArg, xsArg, yArg] = process.argv.slice(2);
const port = Number(portArg), xs = xsArg.split(',').map(Number), Y = Number(yArg);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, NODE_ENV: 'development' } });
let vout = ''; vite.stdout.on('data', (d) => (vout += d)); vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
try {
for (const o of [{ id: 'land', viewport: { width: 844, height: 390 } }, { id: 'port', viewport: { width: 390, height: 844 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch {} }, diff);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  page.on('console', (m) => { const t = m.text(); if (/refus|gen2|Error/i.test(t)) console.log('console', t.slice(0, 300)); });
  await page.goto(`http://127.0.0.1:${port}/?layout=0&lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(1000); }
  await sleep(3000);
  let ok = false;
  for (let tries = 0; tries < 3 && !ok; tries++) {
    await page.evaluate(() => window.__play('3-1', 0)); await sleep(6000);
    ok = await page.evaluate(() => { const e = typeof window.__engine === "function" ? window.__engine() : window.__engine; return !!(e && e.currentStage); });
  }
  if (!ok) { console.log(o.id, 'no engine'); continue; }
  const info = await page.evaluate((Y) => {
    const e = typeof window.__engine === "function" ? window.__engine() : window.__engine; const s = e.currentStage;
    const near = (s.platforms || []).filter((p) => Math.abs(p.y - Y) < 2 && p.x + p.width > 600 && p.x < 1400).map((p) => `${p.type} ${Math.round(p.x)}-${Math.round(p.x + p.width)} @${Math.round(p.y)}`);
    const R = Object.getPrototypeOf(e).render;
    e.render = function () { const pin = window.__pin; if (pin && this.player) { const p = this.player; p.x = pin.x; p.y = pin.y - (p.height || 40); p.vx = 0; p.vy = 0; if (this.lives < 5) this.lives = 9; } R.call(this); };
    return { setting: localStorage.getItem('sloth_difficulty'), near };
  }, Y);
  console.log(o.id, JSON.stringify(info));
  for (const x of xs) {
    await page.evaluate((p) => { window.__pin = p; }, { x, y: Y });
    await sleep(3000);
    const f = path.join(outDir, `${prefix}-${o.id}-x${x}.png`);
    await page.screenshot({ path: f }); console.log('shot', f);
    const boxes = await page.evaluate((Y) => {
      const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; const s = e.currentStage; const z = e.zoom || 1;
      const cv = document.querySelector('canvas'); const r = cv.getBoundingClientRect();
      const out = [];
      for (const p of s.platforms || []) { if (Math.abs(p.y - Y) > 2 || p.x + p.width < e.camera.x || p.x > e.camera.x + e.camera.viewportWidth) continue;
        out.push({ l: r.left + (p.x - e.camera.x) * z, t: r.top + (p.y - e.camera.y) * z, w: p.width * z, h: Math.max(4, (p.height || 16) * z), lab: `${Math.round(p.x)}-${Math.round(p.x + p.width)}` }); }
      const pl = e.player; out.push({ l: r.left + (pl.x - e.camera.x) * z, t: r.top + (pl.y - e.camera.y) * z, w: (pl.width || 30) * z, h: (pl.height || 40) * z, lab: 'Pokey', pk: 1 });
      for (const b of out) { const d = document.createElement('div'); d.className = '__box'; d.style.cssText = `position:fixed;left:${b.l}px;top:${b.t}px;width:${b.w}px;height:${b.h}px;border:2px solid ${b.pk ? '#0ff' : '#ff0'};z-index:99999;pointer-events:none;font:11px monospace;color:${b.pk ? '#0ff' : '#ff0'}`; d.textContent = b.lab; document.body.appendChild(d); }
      return { zoom: z, cam: [Math.round(e.camera.x), Math.round(e.camera.y)], n: out.length };
    }, Y);
    await sleep(200); await page.screenshot({ path: f.replace('.png', '-boxes.png') }); console.log('boxes', JSON.stringify(boxes));
    await page.evaluate(() => document.querySelectorAll('.__box').forEach((d) => d.remove()));
  }
  await ctx.close();
}
} finally { await browser.close(); vite.kill(); }
process.exit(0);
