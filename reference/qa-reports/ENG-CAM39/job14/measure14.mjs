// job 14: the three rough spots measured on the real page of 4-1 (read from the game canvas itself), and a still of each.
// node measure14.mjs <upright|sideways> <port> <outdir>
//  box:   the pit shade's box beside cap 3: mean luminance over the ledge, world x 7970..8090 x y 3350..3394 (in the box) and x 7800..7880
//         (left of it, the same rows): the box darkens the first; its top edge = mean |step| across y 3340 over the same columns
//  lip:   the lip's bottom edge under cap 2 (the lip at x 6448, bottom y 3222): mean |luminance step| across the edge, 3 px above vs 3 below,
//         over x 6500..7100; and the share of columns whose step is over 40 (a ruler line: most)
//  strip: band 2's left end (x 6656): the rows' mean luminance over x 6536..6596 (60..120 out of the end), from the foot row -40 to the
//         band's bottom +20: the largest bump of a row over the mean of the rows 12 above and 12 below (a light strip: a bump)
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [orient, port, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const vp = orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(() => {
  try { localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_story_w4', '1'); } catch {}
  (async () => { for (let k = 0; k < 600 && !window.__E41h; k++) { try { const em = await import('/src/game/engine.ts'); const U = em.GameEngine.prototype.update; em.GameEngine.prototype.update = function (dt) { if (this.currentStage?.config?.id === '4-1') window.__E41 = this; return U.call(this, dt); }; window.__E41h = true; } catch { await new Promise((r) => setTimeout(r, 25)); } } })();
});
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=4-1&layout=1`, { timeout: 300000 });
await page.waitForFunction(() => window.__E41 && (window.__E41.inputGrace ?? 0) <= 0 && document.documentElement.dataset.hudCard !== '1', null, { timeout: 120000 });
await page.waitForFunction(() => !/Out of the Gorge/i.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const put = async (fx, floor) => { await page.evaluate(([fx, floor]) => { Object.assign(window.__E41.player, { x: fx, y: floor, vx: 0, vy: 0, grounded: true }); }, [fx, floor]); await sleep(2400); };
// the canvas's luminance at world (x, y): read in the page, the view's camera and zoom
const lumFn = () => {
  window.__lum = () => {
    const e = window.__E41, cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    const r = cv.getBoundingClientRect(), s = cv.width / r.width;
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    const cam = [e.camera.x, e.camera.y, e.zoom];
    return { at: (wx, wy) => { const px = Math.round((wx - cam[0]) * cam[2] * s), py = Math.round((wy - cam[1]) * cam[2] * s); if (px < 0 || py < 0 || px >= cv.width || py >= cv.height) return NaN; const i = (py * cv.width + px) * 4; return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; }, cam };
  };
};
await page.evaluate(lumFn);
const res = { orient, errs };
// box
await put(7794, 3400);
res.box = await page.evaluate(() => {
  const L = window.__lum(), mean = (x0, x1, y0, y1) => { let s = 0, n = 0; for (let x = x0; x <= x1; x += 2) for (let y = y0; y <= y1; y += 2) { const v = L.at(x, y); if (!isNaN(v)) { s += v; n++; } } return n ? +(s / n).toFixed(1) : null; };
  let st = 0, n = 0; for (let x = 7970; x <= 8090; x += 2) { const a = L.at(x, 3334), b = L.at(x, 3348); if (!isNaN(a) && !isNaN(b)) { st += Math.abs(a - b); n++; } }
  return { inBox: mean(7970, 8090, 3350, 3394), leftOfIt: mean(7800, 7880, 3350, 3394), topStep: n ? +(st / n).toFixed(1) : null, cam: L.cam };
});
await page.screenshot({ path: `${out}/box-cap3-x7794.jpg`, type: 'jpeg', quality: 85 });
// lip
await put(6318, 3400);
res.lip = await page.evaluate(() => {
  const L = window.__lum(); const steps = [];
  for (let x = 6500; x <= 7100; x += 2) { const a = L.at(x, 3219), b = L.at(x, 3225); if (!isNaN(a) && !isNaN(b)) steps.push(Math.abs(a - b)); }
  return { meanStep: +(steps.reduce((s, v) => s + v, 0) / Math.max(1, steps.length)).toFixed(1), over40: +(steps.filter((v) => v > 40).length / Math.max(1, steps.length)).toFixed(2), cols: steps.length, cam: L.cam };
});
await page.screenshot({ path: `${out}/lip-cap2-x6318.jpg`, type: 'jpeg', quality: 85 });
// strip
const s = await page.evaluate(() => { const e = window.__E41, m = e.currentStage.gorge.mists.find((q) => q.x0 > 0); const fx = m.x0 - 90; const f = e.platforms.filter((p) => !p.broken && p.x <= fx && p.x + p.width >= fx && p.y <= m.top + 20).sort((a, b) => b.y - a.y)[0]; return { x0: m.x0, top: m.top, fx, floor: f?.y }; });
await put(s.fx, s.floor);
res.strip = await page.evaluate(async (s) => {
  const g = await import('/src/game/gorgeArt.ts'); const foot = g.gorgeMistFoot(), M = g.GORGE_ART.mist;
  const L = window.__lum(); const rows = [];
  for (let y = Math.round(s.top + (foot?.y ?? 280) - 40); y <= s.top + M.h + 20; y++) { let v = 0, n = 0; for (let x = s.x0 - 120; x <= s.x0 - 60; x += 2) { const q = L.at(x, y); if (!isNaN(q)) { v += q; n++; } } rows.push([y, n ? v / n : NaN]); }
  let best = [0, null];
  for (let i = 12; i < rows.length - 12; i++) { const bump = rows[i][1] - (rows[i - 12][1] + rows[i + 12][1]) / 2; if (bump > best[0]) best = [bump, rows[i][0]]; }
  return { footY: foot ? +(s.top + foot.y).toFixed(1) : null, maxBump: +best[0].toFixed(1), atY: best[1], cam: L.cam };
}, s);
await page.screenshot({ path: `${out}/strip-band1-left-x${s.x0}.jpg`, type: 'jpeg', quality: 85 });
console.log(JSON.stringify(res));
await b.close();
