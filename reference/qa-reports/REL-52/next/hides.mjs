// hides.mjs <port> <stage> <upright|sideways>: is the picture the same to the pixel with and without "no sky behind solid stone" (StagePiece.hides)? He is set down all over the level, the view settles, the frame is held and drawn three ways
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, id, how, step = '330'] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch(), ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 200)));
await p.addInitScript(() => { addEventListener('sloth-stage-live', () => { window.__live = 1; }); });
await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
await p.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 200000 }); await sleep(1500);
await p.evaluate((s) => window.__play(s, 1), id); await p.waitForFunction(() => window.__live, null, { timeout: 90000 }); await sleep(2500);
const spots = await p.evaluate((step) => { const e = window.__engine(), out = [], seen = new Set(); for (const q of e.platforms) { if (q.broken || q.width < 60) continue; for (let x = q.x + 40; x < q.x + q.width - 20; x += step) { const k = `${Math.round(x / 260)},${Math.round(q.y / 200)}`; if (!seen.has(k)) { seen.add(k); out.push([x, q.y]); } } } return out; }, +step);
let asked = 0, hid = 0, bad = 0, wob = 0; const worst = [];
for (const [x, y] of spots) {
  await p.evaluate(([x, y]) => { const e = window.__engine(); e.resume?.(); e.lives = 9; e.player.hp = 5; e.player.x = x; e.player.y = y - e.player.height / 2 - 1; e.player.vx = e.player.vy = 0; }, [x, y]);
  await sleep(650);
  const r = await p.evaluate(() => {
    const e = window.__engine(), c = e.canvas ?? document.querySelector('canvas'); e.pause?.();
    const q = e.pieces.filter((z) => typeof z.hides === 'function'), v = { x0: e.camera.x, x1: e.camera.x + e.camera.viewportWidth, y0: e.camera.y, y1: e.camera.y + e.camera.viewportHeight }, box = q.map((z) => z.hides(v)).find(Boolean) ?? null;
    const read = () => { const o = window.__o ??= new OffscreenCanvas(c.width, c.height); o.width = c.width; o.height = c.height; const g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
    const diff = (a, b) => { let n = 0, m = 0, x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d > 2) { n++; m = Math.max(m, d); const px = (i / 4) % c.width, py = Math.floor(i / 4 / c.width); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); } } return { n, m, at: n ? [x0, y0, x1, y1] : null }; };
    e.render(); e.render(); const A = read(); e.render(); const A2 = read();
    const old = q.map((z) => z.hides); q.forEach((z) => { z.hides = () => null; }); e.render(); const B = read(); q.forEach((z) => { delete z.hides; }); void old;
    return { box, self: diff(A, A2), un: diff(A, B), cam: [Math.round(v.x0), Math.round(v.y0)], him: [Math.round(e.player.x), Math.round(e.player.y)], pieces: q.map((z) => z.kind) };
  });
  asked++; if (r.box) hid++; if (r.self.n) wob++;
  if (r.un.n > r.self.n + 20) { bad++; worst.push([r.un.n, r.un.m, r.un.at, r.self.n, r.cam, r.him, r.box]); if (bad <= 3) await p.screenshot({ path: `${process.env.OUT ?? '.'}/hid-${id}-${how}-${bad}.png` }); }
}
console.log(`${id} ${how}: ${asked} places, something hidden in ${hid}, two like draws differed in ${wob}, with and without differed in ${bad}`); worst.sort((a, b) => b[0] - a[0]).slice(0, 8).forEach((w) => console.log('  ', JSON.stringify(w)));
await b.close();
