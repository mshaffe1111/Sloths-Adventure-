/**
 * ENG-43A's stills of the four 4-3 toys (4-30 bud and great bud, 4-31 shade, 4-32 the bots' row, 4-33 Meeca's leaf) in the real game:
 * the dev server of the tree it is run in, window.__play(toy), upright 390x844 and sideways 844x390 at 2x. He is set down where each still
 * wants him and the game runs on with no thumb, so a spot fills as it does for a still player.
 *   node reference/qa-reports/ENG-43A/shoot43.mjs <out dir> [normal|easy]     (run from the tree's root; ONLY=4-30,4-33 picks toys)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, setting = 'normal'] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.env.PORT || 5243);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 240 && !/Local:|ready in/.test(vout); i++) await sleep(500);

// each still: where he is set down (x; on the floor under it, or `y`), then how long the game runs with no thumb first
const SHOTS = {
  '4-30': [['bud-closed', 760, 1.5], ['bud-opening', 1035, 2.4], ['bud-lifting', null, 2.6], ['bud-top', null, 3.5], ['great-shut', 2478, 2.4], ['great-open', 2400, 4.2]],
  '4-31': [['frond-unrolled', 1240, 4.2], ['bud-in-shade', 580, 3.0]],
  '4-32': [['frond-bridge', 840, 4.2], ['mist-settled', 2860, 3.6], ['mist-ledges', 3150, 0.6]],
  '4-33': [['leaf-shut', 560, 1.2], ['leaf-open-note', 760, 5.0]],
};
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  for (const [toy, shots] of Object.entries(SHOTS).filter(([k]) => !process.env.ONLY || process.env.ONLY.split(',').includes(k))) {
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
    await sleep(2000);
    let ok = false;
    for (let tries = 0; tries < 6 && !ok; tries++) {
      await page.evaluate((s) => window.__play(s, 1), toy).catch(() => {});
      await sleep(4000);
      ok = await page.evaluate((s) => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === s); }, toy).catch(() => false);
    }
    if (!ok) { console.log(toy, o.id, 'NOT BUILT'); bad++; await ctx.close(); continue; }
    await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
    // (Dot's tips are left on: the great bud's words and the leaf's note are hers, and a still must show them)
    for (const [name, x, secs] of shots) {
      if (x !== null) {
        await page.evaluate((x) => {
          const e = window.__engine(), p = e.player;
          const under = e.platforms.filter((q) => !q.broken && x >= q.x && x <= q.x + q.width && q.y > p.y - 400).sort((a, c) => a.y - c.y)[0];
          Object.assign(p, { x, y: under ? under.y : p.y, vx: 0, vy: 0, grounded: true, hanging: false, climbing: false, facing: 1 });
          if (e.lives < 5) e.lives = 9;
        }, x);
      }
      await sleep(secs * 1000);
      const at = await page.evaluate(() => {
        const e = window.__engine(), p = e.player;
        const w4 = e.w4;
        const n = (e.currentStage.proto?.w4?.patience ?? []).length;
        return { x: Math.round(p.x), y: Math.round(p.y), spots: Array.from({ length: n }, (_, i) => { const s = w4.spot(i); return `${s.level.toFixed(2)}/${Math.round(s.lift)}${w4.shaded(i) ? ' shade' : ''}`; }), line: e.stageHint?.text ?? null };
      });
      const f = `${outDir}/${toy}-${setting}-${name}-${o.id}.jpg`;
      await page.screenshot({ path: f, type: 'jpeg', quality: 72 });
      console.log('shot', f, JSON.stringify(at));
    }
    await ctx.close();
  }
}
await browser.close();
vite.kill();
process.exit(bad ? 1 : 0);
