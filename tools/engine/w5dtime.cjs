// 5-3 beside 4-3, the frame time (ENG-W5D): node tools/engine/w5dtime.cjs <vite port> <up|side> <rounds>: median ms of render + a one-pixel readback, 8 spots each, turn about (playwright on NODE_PATH)
const { chromium } = require('playwright');
const [port, way, rounds, vs] = process.argv.slice(2); const V = JSON.parse(vs || '[[]]');
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
(async () => {
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); const [w, h] = way === 'up' ? [390, 844] : [844, 390];
  const pages = {};
  for (const id of (process.env.IDS || '4-3,5-3').split(',')) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    const p = await ctx.newPage(); await p.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${id}&layout=1&lessons=off`, { timeout: 120000 });
    await p.waitForFunction((q) => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === q, id, { timeout: 90000 }); await p.waitForTimeout(2500);
    pages[id] = p;
    const g = await p.evaluate(() => { const e = window.__engine(), W = e.currentStage.config.levelWidth; window.__spots = Array.from({ length: 8 }, (_, i) => W * (0.08 + i * 0.115)).map((x) => { const q = e.platforms.filter((r) => r.type === 'solid' && !r.broken && r.width > 90).map((r) => ({ r, d: Math.abs(Math.max(r.x + 30, Math.min(r.x + r.width - 30, x)) - x) })).sort((a, b) => a.d - b.d || a.r.y - b.r.y)[0].r; return { x: Math.max(q.x + 30, Math.min(q.x + q.width - 30, x)), y: q.y }; }); window.__raf = window.requestAnimationFrame; return JSON.stringify(window.__spots.map((s) => [Math.round(s.x), s.y])) + ' q' + e.quality; });
    console.log(id, g);
  }
  const all = {};
  for (let s = 0; s < 8; s++) {
    for (const [id, p] of Object.entries(pages)) await p.evaluate(async (s) => { const e = window.__engine(), q = window.__spots[s]; window.requestAnimationFrame = window.__raf; if (window.__kick) window.__kick(); for (let k = 0; k < 3; k++) { Object.assign(e.player, { x: q.x, y: q.y, vx: 0, vy: 0, grounded: true, hp: e.player.maxHp }); await new Promise((r) => setTimeout(r, 450)); }
      e.quality = 0; e.resizeDue = true; await new Promise((r) => setTimeout(r, 150));
      window.requestAnimationFrame = (f) => { window.__kick = () => { window.__kick = null; window.__raf.call(window, f); }; return 0; }; await new Promise((r) => setTimeout(r, 200)); }, s);
    for (let r = 0; r < +rounds; r++) for (const [id, p] of Object.entries(pages)) for (const [vi, v] of (id === '4-3' ? [[0, []]] : V.entries())) {
      const t = await p.evaluate((v) => { window.__off = new Set(v); const e = window.__engine(), c = e.canvas, g = c.getContext('2d'); const go = () => { const t0 = performance.now(); e.render(); g.getImageData(0, 0, 1, 1); return performance.now() - t0; }; go(); return [go(), go(), go()]; }, v);
      (all[`${id}|${v.join('+') || 'all'}`] ??= Array.from({ length: 8 }, () => []))[s].push(...t);
    }
  }
  const base = all['4-3|all'] ? all['4-3|all'].map(med).reduce((a, c) => a + c) / 8 : NaN;
  for (const [k, a] of Object.entries(all)) { const m = a.map(med), mean = m.reduce((x, y) => x + y) / 8; console.log(way, k.padEnd(18), mean.toFixed(1), 'ms  x', (mean / base).toFixed(2), ' ', m.map((x) => x.toFixed(0)).join(' ')); }
  await b.close();
})();
