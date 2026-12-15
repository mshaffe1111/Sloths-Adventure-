/**
 * ENG-43A-settle's stills of the bud's pad settling back in the real game (toy 4-30): CLOSED (he is set down on the pad), RISEN (at the
 * top), SETTLING (he is set down on the low floor before it: left empty, it is half way back down) and SETTLED (on its floor, its bloom
 * open), then RISEN AGAIN (set down on it again, a second wait). Upright 390x844 and sideways 844x390 at 2x.
 *   node shootsettle.mjs <out dir> [normal|easy]     (run from the tree's root; PORT picks the dev server's port)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, setting = 'normal'] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.env.PORT || 5247);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 240 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2000);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate(() => window.__play('4-30', 1)).catch(() => {});
    await sleep(4000);
    ok = await page.evaluate(() => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === '4-30'); }).catch(() => false);
  }
  if (!ok) { console.log(o.id, 'NOT BUILT'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  const sp = await page.evaluate(() => { const q = window.__engine().currentStage.proto.w4.patience.find((s) => s.kind === 'bud' && s.rise); return { i: window.__engine().currentStage.proto.w4.patience.indexOf(q), x0: q.x0, x1: q.x1, y: q.y, rise: q.rise }; });
  const put = (x, y) => page.evaluate(([x, y]) => { const e = window.__engine(), p = e.player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, hanging: false, climbing: false, facing: 1 }); if (e.lives < 5) e.lives = 9; }, [x, y]);
  const state = () => page.evaluate((i) => { const s = window.__engine().w4.spot(i); return { level: +s.level.toFixed(2), lift: Math.round(s.lift) }; }, sp.i);
  const until = async (f, ms = 20000) => { const t0 = Date.now(); let s; for (; Date.now() - t0 < ms; await sleep(40)) { s = await state(); if (f(s)) break; } return s; };
  const shoot = async (name) => { const s = await state(); const f = `${outDir}/4-30-settle-${name}-${o.id}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 74 }); console.log('shot', f.split('/').pop(), JSON.stringify(s)); };
  await put((sp.x0 + sp.x1) / 2, sp.y); await sleep(400); await shoot('closed');
  await until((s) => s.lift >= sp.rise); await sleep(300); await shoot('risen');
  await put(sp.x0 - 140, sp.y); await until((s) => s.lift <= sp.rise / 2); await shoot('settling');
  await until((s) => s.lift === 0); await sleep(300); await shoot('settled');
  await put((sp.x0 + sp.x1) / 2, sp.y); await until((s) => s.lift >= sp.rise); await sleep(300); await shoot('risen-again');
  await ctx.close();
}
await browser.close();
vite.kill();
process.exit(bad ? 1 : 0);
