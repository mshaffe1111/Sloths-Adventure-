/**
 * ENG-43A-art's stills of 4-3's buds opening in the real game: each bud spot on toys 4-30 (the bud and the great bud) and 4-33 (Meeca's
 * leaf), shot CLOSED (just set down), MID-FADE (as its opening passes a half) and OPEN (full), and the bud LIFTING (its painted stalk), with
 * Pokey standing on it. The dev server of the tree it is run in, window.__play(toy), upright 390x844 and sideways 844x390 at 2x.
 *   node shootopen.mjs <out dir> [normal|easy]     (run from the tree's root; PORT picks the dev server's port)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, setting = 'normal'] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.env.PORT || 5245);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 240 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  for (const toy of ['4-30', '4-33'].filter((k) => !process.env.ONLY || process.env.ONLY.split(',').includes(k))) {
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
    const spots = await page.evaluate(() => (window.__engine().currentStage.proto?.w4?.patience ?? []).map((q, i) => ({ i, kind: q.kind, look: q.look ?? 'bud', x0: q.x0, x1: q.x1, y: q.y })));
    for (const sp of spots.filter((q) => q.kind === 'bud')) {
      // set him down on the spot's middle, still
      await page.evaluate((sp) => {
        const e = window.__engine(), p = e.player;
        Object.assign(p, { x: (sp.x0 + sp.x1) / 2, y: sp.y, vx: 0, vy: 0, grounded: true, hanging: false, climbing: false, facing: 1 });
        if (e.lives < 5) e.lives = 9;
      }, sp);
      const want = [['closed', (s) => s.level === 0, 400], ['mid', (s) => s.level >= 0.45, 0], ['open', (s) => s.level >= 1, 250]];
      if (sp.look === 'bud') want.push(['lifting', (s) => s.lift >= 110, 0]);
      if (sp.look === 'great') want.push(['settled', (s) => s.level >= 1, 1300]);
      for (const [name, cond, after] of want) {
        const t0 = Date.now();
        let st = null;
        for (; Date.now() - t0 < 15000; await sleep(40)) {
          st = await page.evaluate((i) => { const s = window.__engine().w4.spot(i); return { level: s.level, lift: s.lift }; }, sp.i);
          if (new Function('s', `return (${cond.toString()})(s)`)(st)) break;
        }
        if (after) await sleep(after);
        const f = `${outDir}/${toy}-${sp.look}-${name}-${o.id}.jpg`;
        const at = await page.evaluate((i) => { const e = window.__engine(), p = e.player, s = e.w4.spot(i); return { x: Math.round(p.x), y: Math.round(p.y), level: +s.level.toFixed(2), lift: Math.round(s.lift), line: e.stageHint?.text ?? null }; }, sp.i);
        await page.screenshot({ path: f, type: 'jpeg', quality: 74 });
        console.log('shot', f.split('/').pop(), JSON.stringify(at));
      }
    }
    await ctx.close();
  }
}
await browser.close();
vite.kill();
process.exit(bad ? 1 : 0);
