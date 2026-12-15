// job 14: what draws a spot on the real page of 4-1. Pokey put at world x (floor under it), the view settled, then ONE frame's canvas
// calls are recorded with their device box and call site; prints those covering the css point (px,py).
// node trace14.mjs <upright|sideways> <port> <worldX> <px> <py> [shot.jpg]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [orient, port, wx, px, py, shot, skip] = process.argv.slice(2);
const vp = orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript((sk) => {
  if (sk && sk.startsWith('@')) window.__skip = sk.slice(1);
  try { localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_story_w4', '1'); } catch {}
  window.__rec = null;
  const P = CanvasRenderingContext2D.prototype;
  const box = (c, x, y, w, h) => {
    const m = c.getTransform();
    const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  const site = () => (new Error().stack || '').split('\n').slice(2, 6).map((s) => s.trim().replace(/https?:\/\/[^/]+/, '').replace(/\?[^:]*/, '')).join(' < ');
  const wrap = (name, toBox) => {
    const f = P[name];
    P[name] = function (...a) {
      if (window.__skip && (new Error().stack || '').includes(window.__skip)) return;
      if (window.__rec && this.canvas === window.__recCanvas) {
        let bx = null; try { bx = toBox(this, a); } catch {}
        window.__rec.push({ m: name, bx, al: +this.globalAlpha.toFixed(3), op: this.globalCompositeOperation, fs: typeof this.fillStyle === 'string' ? this.fillStyle : 'obj', site: site(), img: a[0] && a[0].src ? a[0].src.split('/').pop().split('?')[0] : (a[0] && a[0].width ? `canvas ${a[0].width}x${a[0].height}` : '') });
      }
      return f.apply(this, a);
    };
  };
  wrap('fillRect', (c, a) => box(c, a[0], a[1], a[2], a[3]));
  wrap('drawImage', (c, a) => a.length >= 5 ? (a.length === 9 ? box(c, a[5], a[6], a[7], a[8]) : box(c, a[1], a[2], a[3], a[4])) : box(c, a[1], a[2], a[0].width, a[0].height));
  wrap('fill', (c) => [-1e9, -1e9, 1e9, 1e9]);
  (async () => {
    for (let k = 0; k < 600 && !window.__E41h; k++) {
      try {
        const em = await import('/src/game/engine.ts');
        const U = em.GameEngine.prototype.update;
        em.GameEngine.prototype.update = function (dt) { if (this.currentStage?.config?.id === '4-1') window.__E41 = this; return U.call(this, dt); };
        window.__E41h = true;
      } catch { await new Promise((r) => setTimeout(r, 25)); }
    }
  })();
}, skip || '');
const page = await ctx.newPage();
await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=4-1&layout=1`, { timeout: 300000 });
await page.waitForFunction(() => window.__E41 && (window.__E41.inputGrace ?? 0) <= 0 && document.documentElement.dataset.hudCard !== '1', null, { timeout: 120000 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await page.evaluate((fx) => {
  const e = window.__E41;
  const under = e.platforms.filter((p) => !p.broken && p.x <= fx && p.x + p.width >= fx).sort((a, b) => a.y - b.y);
  const f = under.find((p) => p.y > 2900) || under[0];
  Object.assign(e.player, { x: fx, y: f.y, vx: 0, vy: 0, grounded: true });
}, +wx);
await sleep(2200);
if (skip && !skip.startsWith('@')) { await page.evaluate((s) => { window.__skip = s; }, skip); await sleep(300); }
if (shot) await page.screenshot({ path: shot, type: 'jpeg', quality: 85 });
const res = await page.evaluate(async ([px, py]) => {
  const cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  const r = cv.getBoundingClientRect(); const sx = cv.width / r.width, sy = cv.height / r.height;
  window.__recCanvas = cv; window.__rec = [];
  await new Promise((res) => setTimeout(res, 80));
  const rec = window.__rec; window.__rec = null;
  const X = (px - r.left) * sx, Y = (py - r.top) * sy;
  const e = window.__E41;
  return { canvas: [cv.width, cv.height, +sx.toFixed(3)], cam: [Math.round(e.camera.x), Math.round(e.camera.y), +e.zoom.toFixed(3)], X, Y, n: rec.length,
    hits: rec.filter((c) => c.bx && c.m !== 'fill' && c.bx[0] <= X && c.bx[2] >= X && c.bx[1] <= Y && c.bx[3] >= Y).map((c) => ({ ...c, bx: c.bx.map(Math.round) })) };
}, [+px, +py]);
const seen = new Set();
console.log(JSON.stringify({ canvas: res.canvas, cam: res.cam, X: res.X, Y: res.Y, n: res.n }));
for (const h of res.hits) { const k = h.site + h.img + h.bx; if (seen.has(k)) continue; seen.add(k); console.log(JSON.stringify(h).slice(0, 420)); }
await b.close();
