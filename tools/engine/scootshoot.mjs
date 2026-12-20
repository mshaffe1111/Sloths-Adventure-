/**
 * ENG-48F's stills: a horn lookout's SEND-BACK mid-move (capuchin.ts SCOOT, w4Play.ts sendBack), the real game on the dev server, upright
 * 390x844 and sideways 844x390 at 2x. He is set in the open on its stretch `back` px past the middle of its veil number `veil` (its cover
 * noted there), its watch started and its bristle at its end; the frame the scoot has gone `at` of the way back, the game's step is held and
 * the still taken (the drawing goes on).
 *   node tools/engine/scootshoot.mjs <stage id> <out dir> <normal|easy> <veil> <back> [at=0.4]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [stage, outDir, setting, veilS, backS, atS = '0.4'] = process.argv.slice(2);
if (!stage || !outDir || !['normal', 'easy'].includes(setting)) { console.error('usage: node tools/engine/scootshoot.mjs <stage> <out dir> <normal|easy> <veil> <back> [at]'); process.exit(2); }
const port = Number(process.env.PORT || 5198);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// (its own process group: killing npx alone left vite serving after the stills, ENG-48F)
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
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate((s) => window.__play(s), stage).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate((s) => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === s && e.w4); }, stage).catch(() => false);
  }
  if (!ok) { console.log(stage, o.id, 'NOT BUILT'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  const skip = page.getByText('Skip tips');
  if (await skip.count().catch(() => 0)) await skip.first().click({ timeout: 3000 }).catch(() => {});
  await sleep(1500);
  const set = await page.evaluate(([veil, back]) => {
    const e = window.__engine(), w = e.w4, p = e.player;
    const i = w.w4.monkeys.findIndex((m) => m.horn), m = w.w4.monkeys[i], st = w.monkeys[i];
    const vs = w.hornVeils(m).sort((a, b) => a.x - b.x), v = vs[veil];
    const cover = v.x + v.width / 2, x = cover + back;
    Object.assign(p, { x, y: m.horn.ground, vx: 0, vy: 0, grounded: true, hanging: false, climbing: false, facing: 1 });
    e.lives = Math.max(e.lives, 5);
    w.lastCover.set(i, cover);
    Object.assign(st, { mode: 'stare', t: (m.stare ?? 0.9) - 0.1, cool: 0, lookFrom: e.gameTime, hid: 0 });
    // (the camera cut to him: no long pan in the still)
    e.camera.x = Math.max(0, x - e.camera.viewportWidth * 0.4);
    e.camera.targetX = e.camera.x;
    window.__hold = false;
    const U = Object.getPrototypeOf(e).update;
    e.update = function (dt) { if (!window.__hold) U.call(this, dt); };
    return { i, cover, x, veils: vs.map((q) => q.x) };
  }, [Number(veilS), Number(backS)]);
  // (the game's step is held the frame the scoot has gone `at` of the way back)
  const got = await page.evaluate(([at, from]) => new Promise((res) => {
    const e = window.__engine(), w = e.w4;
    const tick = () => {
      const s = w.scoot;
      if (s && (from - e.player.x) / (from - s.to) >= at) { window.__hold = true; return res({ x: Math.round(e.player.x), vx: Math.round(e.player.vx), facing: e.player.facing, to: Math.round(s.to), monkey: w.monkeys.find((q, k) => w.w4.monkeys[k].horn).mode, rocks: w.hornRocks.length }); }
      if (performance.now() - t0 > 8000) return res({ error: 'no scoot', blows: w.hornBlows });
      requestAnimationFrame(tick);
    };
    const t0 = performance.now();
    tick();
  }), [Number(atS), set.x]);
  await sleep(400);
  const f = path.join(outDir, `${stage}-${setting}-scoot-${o.id}.jpg`);
  await page.screenshot({ path: f, type: 'jpeg', quality: 78 });
  console.log('shot', f, JSON.stringify(set), JSON.stringify(got));
  if (got.error) bad++;
  await ctx.close();
}
await browser.close();
try { process.kill(-vite.pid); } catch { vite.kill(); }
process.exit(bad ? 1 : 0);
