/**
 * A STILL OF HIM AGAINST A MOSS RUN'S ROCK (ENG-MOSSBODY): the dev server's page, the real game, upright 390x844 and sideways 844x390 at
 * 2x. He is set standing on the floor under the point named, at that x, facing the way named, Left (or Right) held for a moment so he
 * walks into what is there, and the still is taken: against the rock face he stands; with no rock there he walks off and falls.
 *   node tools/inspect/mossBodyShoot.mjs <stage> <out dir> <normal|easy> <x> <y of the floor's top> <left|right> <name>
 * FLAG=1 (ENG-MOSSBODY job 4): instead, a flag is laid at <x> on the run there (its foot on the surface), taken as his flag, and he
 * is put back at it as after a lost life (the engine's respawnAtCheckpoint); stills about 0.1 s (the iris opening), 0.6 s (the iris open, at the flag or just off it) and 1.5 s (riding on) after.
 * Prints one line a still (his x, y and grounded as taken), then EXIT n. No stage, x or seed of its own: all from the command line.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [stage, outDir, setting, xs, ys, way, name] = process.argv.slice(2);
if (!stage || !outDir || !['normal', 'easy'].includes(setting) || !['left', 'right'].includes(way) || !name) {
  console.error('usage: node tools/inspect/mossBodyShoot.mjs <stage> <out dir> <normal|easy> <x> <floor y> <left|right> <name>'); process.exit(2);
}
const port = Number(process.env.PORT || 5199);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
const stopVite = () => { try { process.kill(-vite.pid, 'SIGTERM'); } catch { vite.kill(); } };
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
const key = way === 'left' ? 'ArrowLeft' : 'ArrowRight';
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) {
    if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break;
    await sleep(1000);
  }
  await sleep(2500);
  let ok = false;
  for (let tries = 0; tries < 10 && !ok; tries++) {
    await page.evaluate((s) => typeof window.__play === 'function' && window.__play(s, 1), stage).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate((s) => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!(e && e.currentStage?.config?.id === s); }, stage).catch(() => false);
  }
  if (!ok) { console.log(stage, setting, o.id, 'NOT BUILT'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  const skip = page.getByText('Skip tips');
  if (await skip.count().catch(() => 0)) await skip.first().click({ timeout: 3000 }).catch(() => {});
  await sleep(1000);
  if (process.env.FLAG) {
    const at = await page.evaluate((x) => {
      const e = window.__engine();
      if (e.lives < 5) e.lives = 9;
      e.clearGuide?.();
      const m = e.mossPaths.find((q) => x >= q.x0 && x <= q.x1);
      if (!m) return null;
      // (the run's surface at x: the table row nearest it)
      let j = 0;
      for (let k = 0; k < m.x.length; k++) if (Math.abs(m.x[k] - x) < Math.abs(m.x[j] - x)) j = k;
      const cp = { x: m.x[j], y: m.y[j], reached: true };
      e.currentStage.checkpoints.push(cp);
      e.checkpoint = { x: cp.x, y: cp.y };
      e.respawnAtCheckpoint('pit');
      return cp;
    }, Number(xs));
    if (!at) { console.log(stage, o.id, 'no run at x', xs); bad++; await ctx.close(); continue; }
    for (const [ms, tag] of [[120, '0'], [500, 'a'], [900, 'b']]) {
      await sleep(ms);
      // (the world held still for the capture, the engine's own pause, no menu: at speed he moved ~270 px while the picture was taken)
      const s = await page.evaluate(() => { const e = window.__engine(), p = e.player; e.pause(); return { x: Math.round(p.x), y: Math.round(p.y), grounded: p.grounded, riding: !!e.mossRide, v: e.mossRide ? Math.round(e.mossRide.v) : null }; });
      await sleep(150);
      const f = path.join(outDir, `${stage}-${setting}-${name}-${tag}-${o.id}.jpg`);
      await page.screenshot({ path: f, type: 'jpeg', quality: 80 });
      await page.evaluate(() => window.__engine().resume());
      console.log('shot', f, JSON.stringify({ flag: { x: Math.round(at.x), y: Math.round(at.y) }, ...s }));
    }
    await ctx.close();
    continue;
  }
  await page.evaluate(([x, y, f]) => {
    const e = window.__engine(), p = e.player;
    if (e.lives < 5) e.lives = 9;
    e.clearGuide?.();
    Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: f });
  }, [Number(xs), Number(ys), way === 'left' ? -1 : 1]);
  await sleep(400);
  // (HOLD=<ms>: how long the way is held; HOLD=0 the still as set, before he moves)
  const hold = Number(process.env.HOLD ?? 900);
  if (hold > 0) { await page.keyboard.down(key); await sleep(hold); await page.keyboard.up(key); }
  await sleep(250);
  await page.evaluate(() => window.__engine().clearGuide?.());
  const s = await page.evaluate(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y), grounded: p.grounded }; });
  const f = path.join(outDir, `${stage}-${setting}-${name}-${o.id}.jpg`);
  await page.screenshot({ path: f, type: 'jpeg', quality: 80 });
  console.log('shot', f, JSON.stringify(s));
  await ctx.close();
}
await browser.close();
stopVite();
console.log(`EXIT ${bad}`);
process.exit(bad);
