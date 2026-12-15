/**
 * Stills of 4-2's DRIFTING FEATHER from the real game (ENG-W4 job 2): the dev server plays the feather toy (direct/featherHarness.ts,
 * 4-84) upright 390x844 and sideways 844x390 at 2x, Pokey held where each still wants him, each shot timed from the feather's own
 * let-go (the piece's `at`, game time): it letting go, mid-drift turned one way and the other, lying on the far ledge, and the narrator's
 * card at the panel beside it. Prints the feather's place and turn at each shot.
 *   node tools/inspect/feathershoot.mjs <out dir> [toy id] [setting]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const outDir = process.argv[2], toy = process.argv[3] ?? '4-84', setting = process.argv[4] ?? 'normal';
if (!outDir) { console.error('usage: node tools/inspect/feathershoot.mjs <out dir> [toy id] [setting]'); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.env.PORT || 5195);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', () => {});
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate((s) => window.__play(s, 1), toy).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate((s) => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === s && e.currentStage.feathers?.length); }, toy).catch(() => false);
  }
  if (!ok) { console.log(toy, o.id, 'NOT PLAYED'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  // (he is held where each still wants him, the game running on)
  await page.evaluate(() => {
    const e = window.__engine(), R = Object.getPrototypeOf(e).render;
    e.render = function () { const pin = window.__pin; if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: true, hanging: false, facing: 1 }); R.call(this); };
  });
  const pinAt = (x) => page.evaluate((x) => {
    const e = window.__engine(), under = e.platforms.filter((q) => x >= q.x && x <= q.x + q.width).sort((a, c) => a.y - c.y)[0];
    window.__pin = { x, y: under.y };
    Object.assign(e.player, { x, y: under.y });
  }, x);
  const row = await page.evaluate(() => window.__engine().currentStage.feathers[0]);
  // (the feather lets go as he passes its x: he is set just short of the gap's near edge)
  await pinAt(Math.round(row.from.x - 50));
  await page.evaluate(() => window.__engine().clearGuide?.());
  const since = () => page.evaluate(() => { const e = window.__engine(), p = e.pieces.find((q) => q.kind === 'feather'); return { s: e.pieceHost.t - p.at[0], w: p.where(0) }; });
  const shot = async (name, until, x) => {
    if (x !== undefined) await pinAt(x);
    for (let t = Date.now(); Date.now() - t < 20000; ) { const s = await since(); if (s.s >= until) break; await sleep(15); }
    const s = await since();
    const f = path.join(outDir, `${toy}-feather-${name}-${o.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 80 });
    console.log('shot', f, `at ${s.s.toFixed(2)} s after it let go:`, JSON.stringify(s.w && { x: Math.round(s.w.x), y: Math.round(s.w.y), turn: +s.w.rot.toFixed(2), lying: s.w.lying }));
  };
  await shot('1-letting-go', 0.12);
  await shot('2-mid-drift-turned-down', 0.62);
  await shot('3-mid-drift-turned-up', 1.25);
  await shot('4-mid-drift-lower', 2.4);
  // (lying on the far ledge: he stands short of it there)
  await shot('5-lying-on-the-far-ledge', 6.5, Math.round(row.to.x - 90));
  // (the narrator's card: the panel beside where it lies)
  const panel = await page.evaluate(() => (window.__engine().currentStage.panels ?? [])[0]?.x ?? null);
  if (panel !== null) {
    await pinAt(Math.round(panel + 2));
    await sleep(2500);
    const f = path.join(outDir, `${toy}-feather-6-narrator-card-${o.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 80 });
    console.log('shot', f, 'the panel at x', panel);
  } else { console.log('no panel on the stage'); bad++; }
  await ctx.close();
}
await browser.close();
vite.kill();
process.exit(bad ? 1 : 0);
