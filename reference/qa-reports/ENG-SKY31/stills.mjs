/**
 * ENG-SKY31: stills of a stage's woken glowworm sky at the draw check's own spots (tools/perf/run.mjs '<stage>-sky': the lip, then the
 * footings under the roof), on the fake clock, so the same build gives the same picture and two builds can be compared pixel by pixel.
 *
 *   node reference/qa-reports/ENG-SKY31/stills.mjs <worktree dir> <port> <out dir> <name> [stage=3-1] [listed layout, none = the gate's]
 *
 * Writes <out>/<name>-<stage>-<WxH>-spot<i>.png at 390x844 and 844x390 (device scale 3, full device pixels) and, with PROBE=1, prints
 * how much of each drawn canvas source is clear (alpha 0) at each spot.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [dir, portStr, out, name, stage = '3-1', layoutArg] = process.argv.slice(2);
const port = Number(portStr);
const LAYOUT = layoutArg === undefined || layoutArg === '' ? null : Number(layoutArg);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d)); vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
fs.mkdirSync(out, { recursive: true });
try {
  { const page = await browser.newPage(); await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 180000 }).catch(() => {});
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
    await sleep(4000); await page.close(); }
  // (VIEW=land: sideways only)
  for (const vp of [{ width: 390, height: 844 }, { width: 844, height: 390 }].filter((v) => process.env.VIEW !== 'land' || v.width > v.height)) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    // (the same picture every run: the page's random numbers from one seed, and each still drawn at a fixed game time, FREEZE below)
    await ctx.addInitScript(() => { let s = 0x9e3779b9; window.__reseed = () => { s = 0x9e3779b9; }; Math.random = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
    const page = await ctx.newPage();
    const T0 = Date.UTC(2026, 9, 30, 12);
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(1000); }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
    // (the list is always fetched first here, so the layout is the list's own, never a lost race's stand-in)
    await page.evaluate(async (id) => (await import('/src/game/gen2/seedList.ts')).loadSeedList(id), stage);
    for (let tries = 0; tries < 3; tries++) {
      await page.evaluate(({ id, layout }) => (layout === null ? window.__play(id) : window.__play(id, layout)), { id: stage, layout: LAYOUT });
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!(typeof window.__engine === 'function' ? window.__engine() : null))) break;
    }
    // (the SAME start every run: the first start waits on the stage's sheets in real time, so its frames fall at another moment of the
    // page's clock each run; with everything now in memory the stage is started once more, from the same seed and a whole clock step)
    await page.evaluate(({ id, layout }) => { window.__reseed(); return layout === null ? window.__play(id) : window.__play(id, layout); }, { id: stage, layout: LAYOUT });
    for (let i = 0; i < 16; i++) { await page.clock.runFor(250); await sleep(300); }
    const info = await page.evaluate(() => {
      const e = window.__engine();
      const S = (window.__pin = { pin: null });
      const R = Object.getPrototypeOf(e).render;
      e.render = function () { const pin = S.pin; if (pin && this.player) { const p = this.player; p.x = pin.x; p.y = pin.y - (p.height || 40); p.vx = 0; p.vy = 0; try { if (this.lives < 5) this.lives = 9; } catch { /* */ } } R.call(this); };
      if (e.gov) { e.gov.takeUp = () => false; e.gov.feed = () => false; }
      const st = e.currentStage;
      const z = (st.zones || []).find((q) => q.kind === 'dark' && q.sky);
      if (!z) {
        // (a stage with no sky, ENG-SKY31's other dark stage: four standing spots along it, as tools/perf/run.mjs picks them)
        const plats = (st.platforms || []).filter((p) => p.type === 'solid' && p.width >= 60 && !p.broken).sort((a, b) => a.x - b.x);
        const spots = [];
        for (let i = 0; i < 4; i++) { const p = plats[Math.min(plats.length - 1, Math.round((i * (plats.length - 1)) / 3))]; if (p) spots.push({ x: Math.round(p.x + p.width / 2), y: p.y }); }
        return { sky: { lip: { x0: 0, x1: 0, y: 0 }, top: 0, bottom: 0 }, spots };
      }
      const k = z.sky, L = k.lip, lv = [];
      for (const q of (e.platforms || []).filter((q) => !q.decorative && !q.soil && q.width >= 60 && q.x < k.x1 && q.x + q.width > k.x0 && q.y > L.y + 100 && q.y < k.bottom).sort((a, c) => a.y - c.y)) if (!lv.length || q.y - lv[lv.length - 1].y > 100) lv.push(q);
      const n = 4, spots = [{ x: Math.round((L.x0 + L.x1) / 2), y: L.y + (e.player.height || 40), lip: true }];
      for (let i = 1; i < n && lv.length; i++) { const q = lv[Math.min(lv.length - 1, Math.round(((i - 1) * (lv.length - 1)) / Math.max(1, n - 2)))]; spots.push({ x: Math.round(q.x + q.width / 2), y: q.y }); }
      return { sky: { lip: L, top: k.top, bottom: k.bottom }, spots };
    });
    if (info.error) throw new Error(info.error);
    console.log(`${name} ${stage} ${vp.width}x${vp.height} layout ${LAYOUT ?? 'gate'} sky lip ${Math.round(info.sky.lip.x0)}..${Math.round(info.sky.lip.x1)} y ${Math.round(info.sky.lip.y)} spots ${info.spots.map((s) => `${s.x},${s.y}`).join(' ')}`);
    for (let si = 0; si < info.spots.length; si++) {
      const spot = info.spots[si];
      await page.evaluate((spot) => { const e = window.__engine(); window.__pin.pin = spot; if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); } }, spot);
      for (let k = 0; k < 3; k++) { await page.clock.runFor(500); await sleep(200); }
      if (spot.lip) for (let k = 0; k < 40; k++) {
        const at = await page.evaluate(() => { const e = window.__engine(); let woke = false; for (const [z, st] of e.skyWoke) if (z.sky && st.at !== undefined) woke = true; return woke && (e.viewCssW > e.viewCssH ? e.skyLookPull >= 0.999 : e.skyZ <= 0.7001); });
        if (at) break;
        await page.clock.runFor(250); await sleep(100);
      }
      await page.clock.runFor(8 * 33.4); await sleep(300);
      if (process.env.PROBE) {
        const rows = await page.evaluate(() => {
          const e = window.__engine(), P = CanvasRenderingContext2D.prototype, o = P.drawImage, seen = new Map();
          P.drawImage = function (img, ...a) {
            if (this.canvas === e.canvas && img instanceof HTMLCanvasElement && img.width > 32 && !seen.has(img)) {
              const d = img.getContext('2d').getImageData(0, 0, img.width, img.height).data; let clear = 0, solid = 0;
              for (let i = 3; i < d.length; i += 4) { if (d[i] === 0) clear++; else if (d[i] === 255) solid++; }
              const n = d.length / 4; seen.set(img, `${img.width}x${img.height} clear ${(100 * clear / n).toFixed(0)}% solid ${(100 * solid / n).toFixed(0)}% args ${a.map((v) => Math.round(v)).join(',')}`);
            }
            return o.call(this, img, ...a);
          };
          e.render(); P.drawImage = o;
          return [...seen.values()];
        });
        console.log(`  spot ${si}:\n    ` + rows.join('\n    '));
      }
      // FREEZE: when the stage's sheets arrive (real time) moves the game's clock against the page's, so every pulse and sway stood at
      // another phase each run; the still is drawn once more at a fixed game time (late: every wake and bloom long finished)
      await page.evaluate((t) => { const e = window.__engine(); e.gameTime = t; e.render(); }, 600 + si * 7);
      console.log(`  spot ${si}: dark ${await page.evaluate(() => window.__engine().darkShow.toFixed(2))}`);
      await page.screenshot({ path: path.join(out, `${name}-${stage}-${vp.width}x${vp.height}-spot${si}.png`) });
    }
    await ctx.close();
  }
} finally { await browser.close(); try { process.kill(-vite.pid); } catch { /* */ } }
