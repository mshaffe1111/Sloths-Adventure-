// job 14b: the crop line at the lips' root ends, measured on the real page of 4-1 (read from the game canvas itself), and a still of each.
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
// the crop line at each joint's root end (caps 2 and 3): mean |luminance step| across the root x (3 px each side), over the underside's
// rows under the cap's rock (y 3182..3218), and the same at a control x 40 px off it (the rock painting's own steps)
for (const [name, fx, rx] of [['cap2', 6318, 6448], ['cap3', 7794, 7924]]) {
  await put(fx, 3400);
  res[name] = await page.evaluate((rx) => {
    const L = window.__lum(); const step = (x) => { let s = 0, n = 0; for (let y = 3182; y <= 3218; y += 1) { const a = L.at(x - 3, y), b = L.at(x + 3, y); if (!isNaN(a) && !isNaN(b)) { s += Math.abs(a - b); n++; } } return n ? +(s / n).toFixed(1) : null; };
    return { atRoot: step(rx), control: step(rx + 40), cam: L.cam };
  }, rx);
  await page.screenshot({ path: `${out}/root-${name}-x${rx}.jpg`, type: 'jpeg', quality: 85 });
}
console.log(JSON.stringify(res));
await b.close();
