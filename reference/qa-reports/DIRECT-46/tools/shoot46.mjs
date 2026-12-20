/**
 * Stills of 4-6 Mid-Dive from the real game (DIRECT-46; ENG-46A's tools/inspect/diveshoot.mjs, pointed at the level instead of the toys):
 * the dev server plays 4-6 upright 390x844 and sideways 844x390 at 2x, Pokey held where each still wants him (on the floor under x, or in
 * the air at y with the leaf open), each shot timed by the dive piece's own clock (dive `row`'s phase and how far into it). Hurts are off for
 * the shoot (never invincible: that is drawn blinking). Prints each shot's dive phase.
 *   node reference/qa-reports/DIRECT-46/tools/shoot46.mjs <out dir> [setting] [shot,shot]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const outDir = process.argv[2], setting = process.argv[3] ?? 'normal', only = process.argv[4]?.split(',');
if (!outDir) { console.error('usage: node shoot46.mjs <out dir> [setting] [shot,shot]'); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.env.PORT || 5246);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** the dives in the order the level lays them: 0 the first ride, 1 her line, 2 the wall's first ride, 3 her line again, 4-7 the wall,
 *  8-9 the crosswind twice, 10 her line a third time, 11-12 the twist, 13 her great dive */
const SHOTS = [
  { name: '01-feather', x: 1900, row: 0, phase: 'wake', u: 0.45 },
  { name: '02-first-ride', x: 2140, y: 5760, leaf: true, row: 0, phase: 'wake', u: 0.5 },
  { name: '03-line-told', x: 3150, row: 1, phase: 'tell', u: 0.7 },
  { name: '04-line-dive-out', x: 3150, row: 1, phase: 'dive', u: 0.5 },
  { name: '05-under-lip', x: 4110, row: 1, phase: 'dive', u: 0.8 },
  { name: '06-wall-wait', x: 5040, row: 2, phase: 'tell', u: 0.6 },
  { name: '07-wall-ride', x: 5240, y: 5400, leaf: true, row: 2, phase: 'wake', u: 0.5 },
  { name: '08-line-again-lip', x: 6490, row: 3, phase: 'dive', u: 0.8 },
  { name: '09-wall-top', x: 9260, row: 7, phase: 'wake', u: 0.4 },
  { name: '10-halfway', x: 10200, row: 7, phase: 'quiet', u: 0 },
  { name: '11-rest-panel', x: 11260, row: 7, phase: 'any', u: 0, wait: 2500, after: 9000 },
  { name: '12-cross-lean', x: 11880, y: 3850, leaf: true, row: 8, phase: 'wake', u: 0.35 },
  { name: '13-cross2-lean', x: 13400, y: 3450, leaf: true, row: 9, phase: 'wake', u: 0.35 },
  { name: '14-line-third-lip', x: 15490, row: 10, phase: 'dive', u: 0.8 },
  { name: '15-drop-teach', x: 16320, row: 11, phase: 'quiet', u: 0 },
  // (the twist's second line as a rider sees it: told while he rises from the basin (her first wake from 5.6 s, the line told 6.0-7.6 s,
  //  her dive 7.6-8.6 s, Normal), pinned where the rise has him then: about 100 px up early in the tell, 380 late in it, 480 as she dives)
  { name: '16a-twist-told-early', x: 16830, y: 3240, leaf: true, row: 12, phase: 'tell', u: 0.25 },
  { name: '16b-twist-told-late', x: 16830, y: 2960, leaf: true, row: 12, phase: 'tell', u: 0.85 },
  { name: '16c-twist-second-dive', x: 16830, y: 2860, leaf: true, row: 12, phase: 'dive', u: 0.3 },
  { name: '16-twist-second-told', x: 16830, y: 2900, leaf: true, row: 12, phase: 'tell', u: 0.8 },
  { name: '17-twist-dropped', x: 16830, row: 12, phase: 'dive', u: 0.6 },
  { name: '18-great-spray', x: 18000, row: 13, phase: 'dive', u: 0.8 },
  { name: '19-great-ride', x: 18380, y: 1950, leaf: true, row: 13, phase: 'wake', u: 0.3 },
  { name: '20-above-mist', x: 18900, row: 13, phase: 'any', u: 0, wait: 2500 },
  { name: '21-exit', x: 19950, row: 13, phase: 'any', u: 0 },
];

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
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_story_w3', '1'); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate(() => window.__play('4-6', 1)).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate(() => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === '4-6' && e.pieces?.some((q) => q.kind === 'dive')); }).catch(() => false);
  }
  if (!ok) { console.log('4-6', o.id, 'NOT PLAYED'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await page.evaluate(() => {
    const e = window.__engine(), R = Object.getPrototypeOf(e).render;
    e.damagePlayer = () => {};
    e.render = function () {
      const pin = window.__pin;
      if (pin) {
        Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: !pin.leaf, hanging: false, facing: 1, invincibleTimer: 0 });
        if (pin.leaf) this.glide.on = true;
      }
      R.call(this);
    };
  });
  for (const s of SHOTS) {
    if (only && !only.includes(s.name)) continue;
    await page.evaluate((s) => {
      const e = window.__engine(), under = e.platforms.filter((q) => !q.broken && s.x >= q.x && s.x <= q.x + q.width).sort((a, c) => a.y - c.y);
      // (on the floor under him: off a thin lip or roof over the floor, the floor; in the air, at y)
      const floor = under.length > 1 && under[0].height < 60 ? under[1] : under[0];
      const y = s.y ?? floor.y;
      window.__pin = { x: s.x, y, leaf: !!s.leaf };
      Object.assign(e.player, { x: s.x, y });
    }, s);
    const t0 = Date.now();
    let st = null;
    while (Date.now() - t0 < 60000) {
      st = await page.evaluate((s) => { const p = window.__engine().pieces.find((q) => q.kind === 'dive'); const ph = p.phase(s.row); return { phase: ph.phase, u: ph.u }; }, s);
      if (s.phase === 'any' || (st.phase === s.phase && st.u >= s.u)) break;
      await sleep(30);
    }
    if (s.wait) await sleep(s.wait);
    const file = path.join(outDir, `4-6-${setting}-${o.id}-${s.name}.png`);
    await page.screenshot({ path: file });
    console.log(o.id, s.name, JSON.stringify(st));
    if (!st || (s.phase !== 'any' && st.phase !== s.phase)) bad++;
    // (a panel holds play while its lines show: let it finish before the next shot)
    if (s.after) await sleep(s.after);
  }
  await ctx.close();
}
await browser.close();
vite.kill();
process.exit(bad ? 1 : 0);
