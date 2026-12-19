/**
 * Stills of 4-6's DIVE PASS from the real game (ENG-46A): the dev server plays each dive toy (direct/diveHarness.ts, 4-90..4-94) upright
 * 390x844 and sideways 844x390 at 2x, Pokey held where each still wants him, each shot timed by the dive piece's own clock (its phase and
 * how far into it): her line told (the mist parting), her dive, him under the rock lip as she passes, the wake with a feather riding it,
 * her second line told over a rising wake, the column leaning in a gust, her great dive's spray and her pull-up to her spire. The page's
 * own matchMedia is kept (only the pointer is coarse, as a phone's). Prints each shot's dive phase.
 *   node tools/inspect/diveshoot.mjs <out dir> [toy,toy] [setting]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const outDir = process.argv[2], only = process.argv[3]?.split(','), setting = process.argv[4] ?? 'normal';
if (!outDir) { console.error('usage: node tools/inspect/diveshoot.mjs <out dir> [toy,toy] [setting]'); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.env.PORT || 5243);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** each toy's shots: where he is held (x; on the floor under it, or the highest at or under `y`), which dive, its phase and how far in */
const SHOTS = {
  '4-90': [
    { name: 'tell', x: 1700, row: 0, phase: 'tell', u: 0.7 },
    { name: 'dive', x: 1700, row: 0, phase: 'dive', u: 0.3 },
    { name: 'underlip', x: 2110, row: 0, phase: 'dive', u: 0.8 },
  ],
  '4-91': [
    { name: 'feather', x: 1420, row: 0, phase: 'wake', u: 0.45 },
    { name: 'dive', x: 1420, row: 0, phase: 'dive', u: 0.6 },
  ],
  '4-92': [
    { name: 'secondtold', x: 1330, row: 1, phase: 'tell', u: 0.8 },
    { name: 'seconddive', x: 1330, row: 1, phase: 'dive', u: 0.7 },
  ],
  '4-93': [
    { name: 'lean', x: 1420, row: 0, phase: 'wake', u: 0.35 },
  ],
  '4-94': [
    { name: 'greattell', x: 1300, row: 0, phase: 'tell', u: 0.8, arm: true },
    { name: 'greatspray', x: 1300, row: 0, phase: 'dive', u: 0.8 },
    { name: 'pullup', x: 1300, row: 0, phase: 'wake', u: 0.08 },
  ],
};

const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', () => {});
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  for (const [toy, shots] of Object.entries(SHOTS)) {
    if (only && !only.includes(toy)) continue;
    const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_story_w3', '1'); } catch { /* none */ } }, setting);
    const page = await ctx.newPage();
    await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
    for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
    await sleep(2500);
    let ok = false;
    for (let tries = 0; tries < 6 && !ok; tries++) {
      await page.evaluate((s) => window.__play(s, 1), toy).catch(() => {});
      await sleep(5000);
      ok = await page.evaluate((s) => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === s && e.pieces?.some((q) => q.kind === 'dive')); }, toy).catch(() => false);
    }
    if (!ok) { console.log(toy, o.id, 'NOT PLAYED'); bad++; await ctx.close(); continue; }
    await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
    // (he is held where each still wants him, the game running on; never hurt while held, and never invincible either: an invincible
    //  Pokey is drawn blinking, see-through (heroBlink.ts heroBlinkAlpha), so the hurt itself is turned off for the shoot instead)
    await page.evaluate(() => {
      const e = window.__engine(), R = Object.getPrototypeOf(e).render;
      e.damagePlayer = () => {};
      e.render = function () { const pin = window.__pin; if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: true, hanging: false, facing: pin.face ?? 1, invincibleTimer: 0 }); R.call(this); };
    });
    for (const s of shots) {
      await page.evaluate((s) => {
        const e = window.__engine(), under = e.platforms.filter((q) => !q.broken && s.x >= q.x && s.x <= q.x + q.width).sort((a, c) => a.y - c.y);
        // (on the floor under him: the lowest platform top he can stand on under the lip is the floor, so take the floor, the highest only off a lip)
        const floor = under.length > 1 && under[0].height < 60 ? under[1] : under[0];
        window.__pin = { x: s.x, y: floor.y };
        Object.assign(e.player, { x: s.x, y: floor.y });
        e.clearGuide?.();
      }, s);
      const t0 = Date.now();
      let st = null;
      while (Date.now() - t0 < 60000) {
        st = await page.evaluate((s) => { const p = window.__engine().pieces.find((q) => q.kind === 'dive'); const ph = p.phase(s.row); return { phase: ph.phase, u: ph.u }; }, s);
        if (st.phase === s.phase && st.u >= s.u) break;
        await sleep(30);
      }
      const file = path.join(outDir, `${toy}-${s.name}-${o.id}.png`);
      await page.screenshot({ path: file });
      console.log(toy, o.id, s.name, JSON.stringify(st));
      if (!st || st.phase !== s.phase) bad++;
    }
    await ctx.close();
  }
}
await browser.close();
vite.kill();
process.exit(bad ? 1 : 0);
