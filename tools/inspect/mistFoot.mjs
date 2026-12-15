/**
 * THE MIST'S FOOT, judged on what the real game DREW (ENG-W4 job 1b; gates.md: a look rule reads what was drawn). The dev server plays the
 * mist toy (src/game/direct/mistHarness.ts: a tall world, the camera over the white) upright 390x844 and sideways 844x390, Pokey held on
 * his ledge, and reads the screenshot's pixels down columns of the screen from just inside the band's last DENSE row (above it the
 * band is opaque: its own painting, cloud outlines and all, and nothing can show through) to the foot of the view:
 *   - every pixel there is the mist's white as the game draws it (the world's grade tints it): no darker than its own column's band body
 *     by more than DIP, its channels within SPREAD (a dark or green pixel is the bare gorge face showing between the band and the fill);
 *   - no hard edge: no step between two screen rows larger than STEP in brightness (the band's own fade over the fill is smooth);
 *   - the view reaches at least FILL_SEEN screen px under the band's last DENSE row, read here from the band's own picture (its rows'
 *     mean alpha at least 0.98, as gorgeArt.ts reads it; never passes on nothing).
 * Prints a line per column and setting, a verdict, and saves the stills. Exit 0 PASS, 1 FAIL, 2 could not play.
 *   node tools/inspect/mistFoot.mjs <out dir> [toy id]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const outDir = process.argv[2], toy = process.argv[3] ?? '4-88';
if (!outDir) { console.error('usage: node tools/inspect/mistFoot.mjs <out dir> [toy id]'); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.env.PORT || 5196);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** the judged run starts this far (CSS px) above the band's last dense row, inside its opaque body */
const INSIDE = 6;
/** a pixel is the mist's white when it is no more than DIP darker than its column's band body (the first judged row, inside the dense
 *  foot) and its channels within SPREAD of each other (the gorge face's rock reads 60-100 darker, and green-grey) */
const DIP = 20, SPREAD = 30;
/** the largest brightness step allowed between two screen rows (device px) */
const STEP = 8;
/** the fill must be seen this many screen px (CSS) under the band's foot */
const FILL_SEEN = 24;

const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', () => {});
vite.on('exit', (c) => console.log(`(the dev server stopped: ${c})`));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let fail = 0, unplayed = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate((s) => window.__play(s, 1), toy).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate((s) => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === s && e.currentStage.gorge?.mists?.length); }, toy).catch(() => false);
  }
  if (!ok) { console.log(toy, o.id, 'NOT PLAYED'); unplayed++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  // (he is held on his ledge, the game running on; the band's picture is loaded and read before a still is judged)
  await page.evaluate(() => {
    const e = window.__engine(), R = Object.getPrototypeOf(e).render, p = e.player;
    const x = 600, under = e.platforms.filter((q) => x >= q.x && x <= q.x + q.width).sort((a, c) => a.y - c.y)[0];
    window.__pin = { x, y: under.y };
    e.render = function () { const pin = window.__pin; Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: true, hanging: false }); R.call(this); };
    Object.assign(p, { x, y: under.y });
  });
  await sleep(4000);
  await page.evaluate(() => window.__engine().clearGuide?.());
  await sleep(600);
  const geo = await page.evaluate(() => {
    const e = window.__engine(), m = e.currentStage.gorge.mists[0], c = document.querySelector('canvas').getBoundingClientRect();
    return { camX: e.camera.x, camY: e.camera.y, zoom: e.zoom, top: m.top, x0: m.x0, x1: m.x1, px: e.player.x, cx: c.x, cy: c.y, cw: c.width, ch: c.height };
  });
  const file = path.join(outDir, `${toy}-mist-${o.id}.png`);
  const png = await page.screenshot({ path: file });
  // (the pixels: decoded in the page from the still itself)
  const px = await page.evaluate(async (b64) => {
    const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const cx = c.getContext('2d'); cx.drawImage(img, 0, 0);
    return { w: img.width, h: img.height, d: Array.from(cx.getImageData(0, 0, img.width, img.height).data) };
  }, png.toString('base64'));
  const dpr = px.w / o.viewport.width;
  const sy = (wy) => (geo.cy + (wy - geo.camY) * geo.zoom) * dpr;
  const y1 = px.h - 1;
  const lum = (i) => 0.299 * px.d[i] + 0.587 * px.d[i + 1] + 0.114 * px.d[i + 2];
  // (the band's last dense row, from its own picture, drawn 320 world px tall)
  const dense = await page.evaluate(async () => {
    const img = new Image(); img.src = '/src/assets/w4-41/mist-band.webp'; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const cx = c.getContext('2d'); cx.drawImage(img, 0, 0);
    const d = cx.getImageData(0, 0, img.width, img.height).data;
    let last = -1;
    for (let y = 0; y < img.height; y++) { let a = 0; for (let x = 0; x < img.width; x++) a += d[(y * img.width + x) * 4 + 3]; if (a / img.width >= 0.98 * 255) last = y; }
    return ((last + 1) * 320) / img.height;
  });
  const footY = sy(geo.top + dense), y0 = Math.max(0, Math.round(footY - INSIDE * dpr));
  console.log(`${o.id}: camera y ${Math.round(geo.camY)} zoom ${geo.zoom.toFixed(3)}; the band's body from screen y ${y0} (device px), its last dense row (${dense.toFixed(1)} world px down it) at ${Math.round(footY)}, view foot ${y1}`);
  if (y1 - Math.max(y0, footY) < FILL_SEEN * dpr) { console.log(`  ${o.id}: the view does not reach ${FILL_SEEN} px under the band's dense foot: NOTHING TO JUDGE`); fail++; await ctx.close(); continue; }
  // (columns across the view, clear of Pokey: every 40 CSS px)
  const heroX = ((geo.px - geo.camX) * geo.zoom + geo.cx) * dpr;
  let bad = 0, cols = 0;
  for (let xc = 20 * dpr; xc < px.w - 20 * dpr; xc += 40 * dpr) {
    if (Math.abs(xc - heroX) < 80 * dpr) continue;
    cols++;
    let dark = null, step = null, prev = null, minL = 255;
    const ref = lum((y0 * px.w + Math.round(xc)) * 4);
    for (let y = y0; y <= y1; y++) {
      const i = (y * px.w + Math.round(xc)) * 4, L = lum(i), spread = Math.max(px.d[i], px.d[i + 1], px.d[i + 2]) - Math.min(px.d[i], px.d[i + 1], px.d[i + 2]);
      minL = Math.min(minL, L);
      if (!dark && (L < ref - DIP || spread > SPREAD)) dark = { y, rgb: [px.d[i], px.d[i + 1], px.d[i + 2]] };
      if (prev !== null && !step && Math.abs(L - prev) > STEP) step = { y, from: Math.round(prev), to: Math.round(L) };
      prev = L;
    }
    if (dark || step) bad++;
    if (dark || step || cols <= 2) console.log(`  x ${Math.round(xc)}: body ${Math.round(ref)}, darkest ${Math.round(minL)}${dark ? `; NOT WHITE at y ${dark.y} rgb ${dark.rgb.join(',')}` : ''}${step ? `; EDGE at y ${step.y} ${step.from} -> ${step.to}` : ''}`);
  }
  console.log(`  ${o.id}: ${cols - bad}/${cols} columns white with no edge from the band's body to the view's foot`);
  if (bad || !cols) fail++;
  await ctx.close();
}
await browser.close();
vite.kill();
console.log(`mistFoot ${toy}: ${unplayed ? 'COULD NOT PLAY' : fail ? 'FAIL' : 'PASS'}`);
process.exit(unplayed ? 2 : fail ? 1 : 0);
