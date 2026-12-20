/**
 * ENG-SLITCUE's stills and first-timer trace of 4-5 step 6 (HOLD IT OPEN) on the real page (the dev server of the tree given), a fresh save:
 *   a-matt   Pokey held where Matt stood (the slit's net's top right, x 8500, beside the far bundle n8), the game running 3.2 s: the mark
 *            at the hold place, Dot at the tear, and the card (the line, on the head)
 *   b-place  then held in the hold place (w4Net.ts slitSpot: middle 8348, feet 2682) until the far net has unrolled (or 6 s)
 * upright 412x915 and sideways 915x412 at 2x. The trace: the game time from his still at Matt's place to the line on Dot's card
 * (window.__dotGuide().queue.cur), and from the hold place to the far net unrolled. Frame numbers are a software renderer's.
 *   c-move   (the trace only) the pin let go after a-matt; he hangs on 1 s, then the left arrow is held 1 s, then let go 2 s: his x and the
 *            view's box every 0.1 s (the view eases back to him as he moves; he is on screen in every sample)
 * The card on Dot at each still is recorded (b-place: none once n8 is free). `stories off`: "Story lines in stages" off (sloth_wayside_off).
 *   node reference/qa-reports/ENG-SLITCUE/slitshoot.mjs <tree root> <out dir> <label> [normal|easy] [port] [stories-on|stories-off]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const [root, outDir, label0, setting = 'normal', portArg, storiesArg = 'stories-on'] = process.argv.slice(2);
const storiesOff = storiesArg === 'stories-off';
const label = storiesOff ? `${label0}-storiesoff` : label0;
if (!root || !outDir || !label0) { console.error('usage: slitshoot.mjs <tree root> <out dir> <label> [setting] [port]'); process.exit(2); }
const port = Number(portArg || 5199);
const LEDGE = { x: 7700, y: 2600 }, MATT = { x: 8500, y: 2570 }, PLACE = { x: 8348, y: 2682 }, SLIT = { x: 8412, y: 2612 };
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', () => {});
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
const lines = [];
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 412, height: 915 } }, { id: 'sideways', viewport: { width: 915, height: 412 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(([d, off]) => { try { localStorage.setItem('sloth_difficulty', d); if (off) localStorage.setItem('sloth_wayside_off', '1'); } catch { /* none */ } }, [setting, storiesOff]);
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate(() => window.__play('4-5', 1)).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate(() => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === '4-5'); }).catch(() => false);
  }
  if (!ok) { console.log(o.id, 'NOT PLAYED'); bad++; await ctx.close(); continue; }
  // (past the stage's opening cards: the goal card and any first line)
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await sleep(4000);
  const net = await page.evaluate((s) => window.__engine().nets.find((n) => !n.off && s.x >= n.x0 && s.x <= n.x1 && s.y >= n.top && s.y <= n.bottom)?.id, SLIT);
  await page.evaluate(() => {
    const e = window.__engine(), R = Object.getPrototypeOf(e).render;
    e.render = function () {
      const pin = window.__pin;
      if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: !pin.net, climbing: !!pin.net, netId: pin.net, hanging: false, facing: 1 });
      R.call(this);
    };
    window.__card = () => window.__dotGuide?.()?.queue?.cur?.line?.text ?? null;
  });
  // (first on the ledge before the net, past the level's own line there (x 7400): it is said and read, as on his way)
  await page.evaluate((p) => { window.__pin = p; Object.assign(window.__engine().player, { x: p.x, y: p.y }); }, LEDGE);
  const seen = [];
  for (let i = 0; i < 120; i++) {
    await sleep(100);
    const c = await page.evaluate(() => window.__card());
    if (c && seen.at(-1) !== c) seen.push(c);
    if (i > 30 && !c) break;
  }
  // a: where Matt stood
  await page.evaluate((p) => { window.__pin = p; Object.assign(window.__engine().player, { x: p.x, y: p.y }); }, { ...MATT, net });
  const g0 = await page.evaluate(() => window.__engine().gameTime);
  let lineAt = null, lineText = null;
  for (let i = 0; i < 160; i++) {
    await sleep(100);
    const r = await page.evaluate(() => ({ g: window.__engine().gameTime, card: window.__card() }));
    if (r.card && seen.at(-1) !== r.card) seen.push(r.card);
    if (r.card && /^Not there/.test(r.card) && lineAt === null) { lineAt = +(r.g - g0).toFixed(2); lineText = r.card; }
    if (r.g - g0 >= 3.2 && (lineAt !== null || r.g - g0 >= 8)) break;
  }
  const dotOut = await page.evaluate(() => window.__engine().w4?.dotOut?.());
  const cardAtA = await page.evaluate(() => window.__card());
  await page.screenshot({ path: path.join(outDir, `4-5-${label}-${setting}-${o.id}-a-matt.png`) });
  // c: let go of the pin; he hangs 1 s, then the left arrow 1 s, then 2 s: his x and the view's box
  const move = [];
  const sample = (phase) => page.evaluate((ph) => {
    const e = window.__engine(), p = e.player, c = e.camera;
    const vw = c.viewportWidth, vh = c.viewportHeight;
    return { ph, g: +e.gameTime.toFixed(2), px: Math.round(p.x), py: Math.round(p.y), camX: Math.round(c.x), camY: Math.round(c.y), off: Math.round(p.x - c.x), onScreen: p.x - 19 >= c.x && p.x + 19 <= c.x + vw && p.y - 90 >= c.y && p.y <= c.y + vh };
  }, phase);
  await page.evaluate(() => { window.__pin = null; });
  for (let i = 0; i < 10; i++) { await sleep(100); move.push(await sample('still')); }
  await page.keyboard.down('ArrowLeft');
  for (let i = 0; i < 10; i++) { await sleep(100); move.push(await sample('left')); }
  await page.keyboard.up('ArrowLeft');
  for (let i = 0; i < 20; i++) { await sleep(100); move.push(await sample('after')); }
  // b: the hold place
  await page.evaluate((p) => { window.__pin = p; Object.assign(window.__engine().player, { x: p.x, y: p.y }); }, { ...PLACE, net });
  const h0 = await page.evaluate(() => window.__engine().gameTime);
  let freeAt = null;
  for (let i = 0; i < 80; i++) {
    await sleep(100);
    const r = await page.evaluate(() => { const e = window.__engine(); return { g: e.gameTime, free: e.w4.knots.some((k, i) => e.w4.w4.knots[i].from && k.phase === 'free'), slit: e.w4.slits[0]?.phase }; });
    if (r.free && freeAt === null) freeAt = +(r.g - h0).toFixed(2);
    if (freeAt !== null && r.g - h0 >= freeAt + 1.2) break;
  }
  const slit = await page.evaluate(() => window.__engine().w4.slits[0]?.phase);
  const cardAtB = await page.evaluate(() => window.__card());
  await page.screenshot({ path: path.join(outDir, `4-5-${label}-${setting}-${o.id}-b-place.png`) });
  const row = { label, setting, shape: o.id, net, storiesOff, cardAtA, cardAtB, offScreenSamples: move.filter((m) => !m.onScreen).length, move, cards: seen, lineOnCardAfter: lineAt, lineText, dotOutAtMatt: dotOut, farKnotFreeAfter: freeAt, slit };
  lines.push(row);
  console.log(JSON.stringify({ ...row, move: undefined }));
  await ctx.close();
}
await browser.close();
vite.kill('SIGTERM');
fs.writeFileSync(path.join(outDir, `trace-${label}-${setting}.json`), JSON.stringify(lines, null, 1) + '\n');
console.log(bad ? `${bad} NOT PLAYED` : 'all played');
process.exit(bad ? 1 : 0);
