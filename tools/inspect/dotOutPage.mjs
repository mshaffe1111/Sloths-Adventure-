/**
 * ONE DOT AT A KNOT, ON THE REAL PAGE (ENG-45A B, the lead 12-17): while Dot is out in the stage at a knot (GuideView.dotOut: asking,
 * flying up, picking), the guide draws no Dot of its own (.dg-dot or .dg-perch "on"), card or not. Before, a knot's teach card begun the
 * frame he reached the spot stayed placed with her by him: two Dots while she flew up and picked it (4-51 on Easy; on Normal once it teaches).
 * For each stage: the page is opened (`?autostart=1&level=<id>`, the dev page's toy ids too), Pokey is held still on the first knot's spot
 * (on its net when it is on the mesh), and every 100 ms for 4 s the page is read: Dot out (the engine's guide view), the guide's own Dot
 * shown, the card's words. A frame with both is a FAIL. One upright still while she is out.
 *   node tools/inspect/dotOutPage.mjs <outdir> [--stages 4-51,4-8] [--setting easy|normal]
 * Run from a worktree root (it starts that worktree's vite); it stops its own vite when done.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const outDir = process.argv[2];
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const stages = (arg('--stages') ?? '4-51,4-8').split(',');
const setting = arg('--setting') ?? 'easy';
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.env.PORT || 5199);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', () => {});
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const id of stages) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/?autostart=1&level=${id}`, { timeout: 300000 });
  let ok = false;
  for (let t = Date.now(); Date.now() - t < 300000 && !ok; ) {
    ok = await page.evaluate((s) => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === s, id).catch(() => false);
    if (!ok) await sleep(1000);
    // (a toy id the autostart link does not open: the dev page's own way in)
    if (!ok && Date.now() - t > 20000) await page.evaluate((s) => window.__play?.(s, 1), id).catch(() => {});
  }
  if (!ok) { console.log(id, 'NOT PLAYED'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await sleep(8000);
  const at = await page.evaluate(() => {
    const e = window.__engine();
    const k = e.w4?.w4?.knots?.[0];
    if (!k) return null;
    const x = (k.x0 + k.x1) / 2, y = k.ground;
    const net = k.mesh ? (e.nets ?? []).find((n) => x >= n.x0 && x <= n.x1 && y >= n.top && y <= n.bottom) : undefined;
    const R = Object.getPrototypeOf(e).render;
    window.__pin = { x, y, net: net?.id };
    e.render = function () {
      const pin = window.__pin;
      if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: !pin.net, climbing: !!pin.net, netId: pin.net, hanging: false, facing: 1 });
      R.call(this);
    };
    Object.assign(e.player, { x, y });
    return { x, y, net: net?.id ?? null, mesh: !!k.mesh };
  });
  if (!at) { console.log(id, 'NO KNOT'); bad++; await ctx.close(); continue; }
  let both = 0, out = 0, shot = false;
  const words = new Set();
  for (let i = 0; i < 40; i++) {
    const s = await page.evaluate(() => {
      const v = {}; window.__engine().guideView(v);
      const on = (sel) => !!document.querySelector(sel)?.classList.contains('on');
      const body = document.querySelector('.dg-bub:not(.dg-toast) .dg-bub-body')?.textContent ?? '';
      return { out: !!v.dotOut, dot: on('.dg-dot') || on('.dg-perch'), body, phase: window.__engine().w4?.knots?.[0]?.phase };
    });
    if (s.out) out++;
    if (s.out && s.dot) both++;
    if (s.body) words.add(s.body.slice(0, 60));
    if (s.out && s.body && !shot && i > 8) { await page.screenshot({ path: path.join(outDir, `${id}-${setting}-upright-dot-out.png`) }); shot = true; }
    await sleep(100);
  }
  const pass = out > 0 && both === 0;
  if (!pass) bad++;
  console.log(JSON.stringify({ stage: id, setting, at, framesOut: out, framesTwoDots: both, card: [...words], verdict: pass ? 'PASS' : 'FAIL' }));
  await ctx.close();
}
await browser.close();
try { process.kill(-vite.pid, 'SIGTERM'); } catch { /* gone */ }
console.log(bad ? `${bad} FAIL` : 'all PASS');
process.exit(bad ? 1 : 0);
