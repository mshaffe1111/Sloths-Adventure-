/**
 * THE THIN SHELVES in the real game (ENG-47B, the lead 12-19: "a floor must read solid"): the dev server's page, each shelf in a list
 * stood on by Pokey (set on its middle, still) and shot once the view has settled, upright 390x844 and sideways 844x390 at 2x.
 *   node tools/inspect/shelfShoot.mjs <list.json> <out dir> [normal|easy]
 * The list: [{ id, x, y, w }] (a stage id and a shelf's top-left and width, from the stage as built). One still a shelf and way up:
 * <out dir>/<id>-x<x>-<way up>.jpg. Prints one line a still, then EXIT n (1: a stage not built or a still not taken).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [listFile, outDir, setting = 'normal'] = process.argv.slice(2);
if (!listFile || !outDir) { console.error('usage: node tools/inspect/shelfShoot.mjs <list.json> <out dir> [normal|easy]'); process.exit(2); }
const list = JSON.parse(fs.readFileSync(listFile, 'utf8'));
const port = Number(process.env.PORT || 5199);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000 && !(await page.evaluate(() => typeof window.__play === 'function').catch(() => false)); ) await sleep(1000);
  await sleep(2500);
  for (const id of [...new Set(list.map((s) => s.id))]) {
    let ok = false;
    for (let tries = 0; tries < 10 && !ok; tries++) {
      await page.evaluate((s) => window.__play(s, 1), id).catch(() => {});
      await sleep(5000);
      ok = await page.evaluate((s) => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === s); }, id).catch(() => false);
    }
    if (!ok) { console.log(id, o.id, 'NOT BUILT'); bad++; continue; }
    await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
    const skip = page.getByText('Skip tips');
    if (await skip.count().catch(() => 0)) await skip.first().click({ timeout: 3000 }).catch(() => {});
    for (const s of list.filter((q) => q.id === id)) {
      // (stood on the shelf's middle, still, his lives kept up; the view settles on him)
      await page.evaluate((s) => {
        const e = window.__engine(), p = e.player;
        if (e.lives < 5) e.lives = 9;
        Object.assign(p, { x: s.x + s.w / 2, y: s.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1 });
        e.clearGuide?.();
      }, s);
      await sleep(1800);
      await page.evaluate(() => window.__engine().clearGuide?.());
      const f = path.join(outDir, `${id}-x${s.x}-${o.id}.jpg`);
      await page.screenshot({ path: f, type: 'jpeg', quality: 72 });
      const at = await page.evaluate(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y) }; });
      console.log('shot', f, JSON.stringify(at));
    }
  }
  await ctx.close();
}
await browser.close();
try { process.kill(-vite.pid, 'SIGTERM'); } catch { vite.kill(); }
console.log(`EXIT ${bad ? 1 : 0}`);
process.exit(bad ? 1 : 0);
