/**
 * THE GROUND'S RING, LOOKED AT FRAME BY FRAME (ENG-STEPFOOT, 12-22): the engine's own frames stepped by hand at his full run or a roll, each
 * one kept as the player sees it, on one contact sheet, the frames that painted new ground framed in gold and any square on screen that was
 * not painted before the frame outlined in red (it is drawn live, never bare: a bare one would show the backdrop where the soil should be).
 *   node tools/perf/ringfilm.mjs <port> <out.png> <stage> <upright|sideways> <run|roll> <from x> [frames 60]
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out, id, how, leg, from, count = '60'] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 160)));
await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
for (let i = 0; i < 400 && !(await page.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
let ok = false;
for (let k = 0; k < 8 && !ok; k++) {
  await page.evaluate((s) => window.__play(s, 1), id).catch(() => {});
  await sleep(3500);
  ok = await page.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false);
}
if (!ok) throw new Error(`${id} not built`);
await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 20000 }).catch(() => {});
const res = await page.evaluate(async ([from, n, v]) => {
  const A = await import('/src/game/protoArt.ts'), e = window.__engine();
  window.requestAnimationFrame = () => 0;
  await new Promise((q) => setTimeout(q, 150));
  e.isPaused = false;
  const solid = e.platforms.filter((q) => q.type === 'solid' && q.width > 60);
  const floorAt = (x, y) => solid.filter((q) => q.x <= x && q.x + q.width >= x).sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y))[0]?.y ?? y;
  let x = from, y = floorAt(from, e.player.y);
  const step = (vx) => { e.lives = 9; Object.assign(e.player, { x, y, vx, vy: 0, grounded: true, climbing: false, hanging: false }); e.update(1 / 30); Object.assign(e.player, { x, y }); };
  for (let i = 0; i < 60; i++) { step(0); e.render(); }
  const view = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], cols = v.w > v.h ? 6 : 15, W = v.w > v.h ? 420 : 170, H = Math.round((W * view.height) / view.width);
  const sheet = document.createElement('canvas'); sheet.width = cols * (W + 6); sheet.height = Math.ceil(n / cols) * (H + 6);
  const c = sheet.getContext('2d'), known = new Set(A.groundSquaresInk().map((q) => q.cv)); let painting = 0, missing = 0, most = 0;
  for (let i = 0; i < n; i++) {
    x += v.vx / 30; const f = floorAt(x, y); y = Math.abs(f - y) <= 90 ? f : y + Math.sign(f - y) * 30;
    step(v.vx);
    const had = new Set(A.groundSquaresInk().map((q) => q.k)); e.render();
    const now = A.groundSquaresInk(), cam = e.camera, px = (i % cols) * (W + 6) + 3, py = Math.floor(i / cols) * (H + 6) + 3, k = W / cam.viewportWidth;
    let made = 0; for (const q of now) if (!known.has(q.cv)) { known.add(q.cv); made++; }
    most = Math.max(most, made);
    if (made) { painting++; c.fillStyle = '#ffc400'; c.fillRect(px - 3, py - 3, W + 6, H + 6); }
    c.drawImage(view, px, py, W, H);
    for (const q of now) { const [cx, cy] = q.k.split(',').map(Number); if (had.has(q.k) || (cx + 1) * 256 <= cam.x || cx * 256 >= cam.x + cam.viewportWidth || (cy + 1) * 256 <= cam.y || cy * 256 >= cam.y + cam.viewportHeight) continue; missing++; c.strokeStyle = '#f00'; c.lineWidth = 3; c.strokeRect(px + (cx * 256 - cam.x) * k, py + (cy * 256 - cam.y) * k, 256 * k, 256 * k); }
  }
  return { url: sheet.toDataURL('image/jpeg', 0.85), painting, missing, most, to: Math.round(x) };
}, [+from, +count, { vx: leg === 'roll' ? 600 : 285, w: how === 'upright' ? 390 : 844, h: how === 'upright' ? 844 : 390 }]);
fs.writeFileSync(out, Buffer.from(res.url.split(',')[1], 'base64'));
console.log(`${id} ${how} ${leg} from ${from} to ${res.to}: ${count} frames, ${res.painting} painted new ground (at most ${res.most} squares), ${res.missing} squares on screen not painted before their frame`);
await browser.close();
