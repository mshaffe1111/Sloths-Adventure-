// mem.mjs <upright|sideways> <name=port:stage> ...: what the page holds as he walks the whole stage at q0: every canvas and every decoded picture still alive after a collection, w x h x 4; the peak and where
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/')('playwright');
const [how, ...who] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), b = await chromium.launch();
await Promise.all(who.map(async (w) => {
  const [name, at] = w.split('='), [port, id] = at.split(':');
  const ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort()); const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
  await p.addInitScript(() => { const cv = [], im = [], bm = []; const mk = Document.prototype.createElement; Document.prototype.createElement = function (t, ...a) { const e = mk.call(this, t, ...a); if (String(t).toLowerCase() === 'canvas') cv.push(new WeakRef(e)); return e; };
    const I = window.Image; window.Image = class extends I { constructor(...a) { super(...a); im.push(new WeakRef(this)); } }; const O = window.OffscreenCanvas; if (O) window.OffscreenCanvas = class extends O { constructor(...a) { super(...a); cv.push(new WeakRef(this)); } };
    const c = window.createImageBitmap; window.createImageBitmap = async (...a) => { const r = await c(...a); bm.push(new WeakRef(r)); return r; };
    const mb = (l) => l.reduce((s, r) => { const e = r.deref(); return s + (e ? (e.naturalWidth ?? e.width) * (e.naturalHeight ?? e.height) * 4 : 0); }, 0) / 1e6; window.__mem = () => ({ canvas: mb(cv), art: mb(im) + mb(bm) }); });
  await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
  for (let i = 0; i < 400 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
  for (let k = 0, ok = false; k < 10 && !ok; k++) { await p.evaluate((s) => window.__play(s, 1), id).catch(() => {}); await sleep(3500); ok = await p.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false); }
  await sleep(5000);
  const W = await p.evaluate(() => { const e = window.__engine(); window.requestAnimationFrame = () => 0; e.isPaused = false; const solid = e.platforms.filter((q) => q.type === 'solid' && q.width > 60); let x = e.player.x, y = e.player.y;
    window.__go = (n) => { for (let i = 0; i < n; i++) { x += 9.5; const f = solid.filter((q) => q.x <= x && q.x + q.width >= x).sort((a, c) => Math.abs(a.y - y) - Math.abs(c.y - y))[0]?.y ?? y; y += Math.max(-30, Math.min(30, f - y)); if (e.lives < 9) e.lives = 9; if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); } Object.assign(e.player, { x, y, vx: 285, vy: 0, grounded: true, climbing: false, hanging: false }); e.update(1 / 30); Object.assign(e.player, { x, y }); e.render(); } return x; };
    return e.currentStage.exitTotemX - 500; });
  const top = { canvas: [0, 0], art: [0, 0], both: [0, 0] }; let n = 0;
  for (let x = 0; x < W; n++) { x = await p.evaluate(() => window.__go(60)); await cdp.send('HeapProfiler.collectGarbage'); const m = await p.evaluate(() => window.__mem()); m.both = m.canvas + m.art; for (const k in top) if (m[k] > top[k][0]) top[k] = [+m[k].toFixed(1), Math.round(x)]; }
  console.log(`${name} ${id} ${how} q0, ${n} readings: peak canvases ${top.canvas[0]} MB at x${top.canvas[1]}, decoded pictures ${top.art[0]} MB at x${top.art[1]}, both ${top.both[0]} MB at x${top.both[1]}`);
}));
await b.close();
