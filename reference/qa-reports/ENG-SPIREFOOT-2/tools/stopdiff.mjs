// ENG-SPIREFOOT 2 (the lead, 8:19 PM 12-22: "px for px the same place ... if there is a jump of even 1 px when he stops, use one path"): 4-9's own
// frame, the game held still, read back twice at each of many places: once as the frame that turns the tower there (from a step to its side), once
// again standing (the wall from its sheet, spireArt.ts drawWall). And between two builds: every picture of the first saved, to set against.
//   node stopdiff.mjs <url> <WxH> <out dir, or -> [url of the other build]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, size, dir, other] = process.argv.slice(2), [W, H] = size.split('x').map(Number);
const TURNS = [0, 1, 2, 3, 4, 5].map((i) => [30240 + 110 * i, 1050]);
const b = await chromium.launch();
async function open(u) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await ctx.newPage();
  await p.addInitScript(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); (async () => { for (let k = 0; k < 600; k++) { try { const { GameEngine } = await import('/src/game/engine.ts'), P = GameEngine.prototype, U = P.update; P.update = function (d) { window.__E = this; if (window.__hold) return; return U.call(this, d); }; return; } catch { await new Promise((r) => setTimeout(r, 50)); } } })(); });
  await p.goto(`${u}?autostart=1&level=4-9&lessons=off`, { timeout: 120000 });
  await p.waitForFunction(() => window.__E && window.__E.inputGrace <= 0, null, { timeout: 60000 });
  await p.waitForTimeout(3000);
  await p.evaluate(async () => {
    const e = window.__E, P = Object.getPrototypeOf(e), R = P.render;
    window.__hold = true; e.isPaused = true; if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); }
    await new Promise((r) => setTimeout(r, 300)); P.render = () => {};
    // (all that moves by the clock or by chance held, so two frames of one place are one picture; the falls and the flecks go by the clock too)
    const now = performance.now(); performance.now = () => now; Date.now = () => 1766450000000; Math.random = () => 0.5;
    // (the rock's own box: past it is backdrop, the same code in both)
    window.__shot = (x, y, dx) => { const at = (q) => { e.time = e.gameTime = e.elapsed = 100; e.camera.x = q - e.camera.viewportWidth / 2; e.camera.y = y - e.camera.viewportHeight * 0.56; R.call(e); }; if (dx) at(x + dx); at(x); const c = e.canvas; return e.ctx.getImageData(0, 0, c.width, c.height); };
  });
  return p;
}
const p = await open(url);
const stop = await p.evaluate((T) => {
  let most = 0, n = 0, px = 0;
  for (const [x, y] of [...T, [3500, 2130], [12000, 1860], [24200, 1320], [32900, 600], [34000, 500], [500, 2300]]) for (const [sx, sy] of [[0, 0], [3.3, 7.7], [-11.9, 40.4]]) {
    const a = window.__shot(x + sx, y + sy, -7).data, s = window.__shot(x + sx, y + sy, 0).data; n++;
    for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - s[i]); if (d) { px++; if (d > most) most = d; } }
  }
  return { places: n, most, px };
}, TURNS);
console.log(`${size}: he stops: ${stop.places} places, the most a px changes ${stop.most} of 255, ${stop.px} values changed`);
if (other) {
  const q = await open(other), grab = (g, x, y) => g.evaluate(([x, y]) => { window.__shot(x, y, -7); const c = window.__E.canvas; return c.toDataURL('image/png'); }, [x, y]);
  if (dir !== '-') mkdirSync(dir, { recursive: true });
  for (const [i, [x, y]] of TURNS.entries()) {
    const [now, was] = [await grab(p, x, y), await grab(q, x, y)];
    if (dir !== '-') for (const [n, d] of [['new', now], ['old', was]]) writeFileSync(`${dir}/${n}-${size}-${i}.png`, Buffer.from(d.split(',')[1], 'base64'));
    const r = await p.evaluate(async ([A, B, vw]) => {
      const px = async (d) => { const im = new Image(); im.src = d; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
      const a = await px(A), b = await px(B), k = a.width / vw, R = 160 * k, bands = { rock: [0, 0, 0], rim: [0, 0, 0], beside: [0, 0, 0] };
      for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) {
        const u = Math.abs(x + 0.5 - a.width / 2) / R, w = u < 0.9 ? bands.rock : u < 1 ? bands.rim : bands.beside, i = (y * a.width + x) * 4;
        for (let c = 0; c < 3; c++) { const d = Math.abs(a.data[i + c] - b.data[i + c]); w[0] = Math.max(w[0], d); w[1] += d; w[2]++; }
      }
      return Object.entries(bands).map(([n, [m, s, c]]) => `${n}: most ${m}, mean ${(s / c).toFixed(2)}`).join('; ');
    }, [now, was, await p.evaluate(() => window.__E.camera.viewportWidth)]);
    console.log(`${size} turn ${i} (x ${x}): ${r}`);
  }
}
await b.close();
