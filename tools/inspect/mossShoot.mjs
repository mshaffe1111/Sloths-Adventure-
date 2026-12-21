/**
 * THE MOSS SLIDE in the real game (ENG-47A piece 1): the dev server's page, the toy row played by the real engine, upright 390x844 and
 * sideways 844x390 at 2x. He is set at the top of the toy and LEFT TO SLIDE (no input on the slopes; Right held only on the level rest
 * pool, to walk on; Jump pressed and held at the lip for the leaf). A still is taken at each moment the stills list names. Over the
 * slide, as tools/perf/frameprof.cjs does: every frame's gap (requestAnimationFrame to requestAnimationFrame) and a CPU profile (0.5 ms
 * samples, a 4 ms busy marker __MARK_LIVE at the slide's start), written to <out dir>/frameprof-<setting>-<way up>.json in frameprof's
 * own shape ({ profile, live, g }), so `cp` it to /tmp/frameprof.json and tools/perf/frameprof.py ranks the functions:
 *   node tools/inspect/mossShoot.mjs <stage> <out dir> <normal|easy>
 * The moments come from the stage's own run (GeneratedStage.moss), not from this file: mid-slide (the first slope, half way down),
 * the rise (climbing out of the first dip), at rest (stopped on the moss), at the lip (riding up its last 140 px), off the lip (in the air
 * past the run's end).
 * Prints one line a still and the frame gaps (count, median, p95, max; gaps over 50 ms), then EXIT n.
 * WALK=1: the baseline on any stage (no moss needed): Right held for 9 s from the spawn, the same frame times, no stills.
 * ONLY=upright|sideways: one way up.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [stage, outDir, setting] = process.argv.slice(2);
if (!stage || !outDir || !['normal', 'easy'].includes(setting)) { console.error('usage: node tools/inspect/mossShoot.mjs <stage> <out dir> <normal|easy>'); process.exit(2); }
const port = Number(process.env.PORT || 5198);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// (its own process group, so the server under npx is stopped with it at the end)
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
const stopVite = () => { try { process.kill(-vite.pid, 'SIGTERM'); } catch { vite.kill(); } };
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);

const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((o) => !process.env.ONLY || o.id === process.env.ONLY)) {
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
  const walk = !!process.env.WALK;
  for (let tries = 0; tries < 10 && !ok; tries++) {
    await page.evaluate((s) => typeof window.__play === 'function' && window.__play(s, 1), stage).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate(([s, walk]) => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!(e && e.currentStage?.config?.id === s && (walk || e.currentStage.moss?.length)); }, [stage, walk]).catch(() => false);
  }
  if (!ok) { console.log(stage, setting, o.id, 'NOT BUILT with a moss run'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  const skip = page.getByText('Skip tips');
  if (await skip.count().catch(() => 0)) await skip.first().click({ timeout: 3000 }).catch(() => {});
  await sleep(1500);
  // (the timing hook: the engine's own update and render, each frame; and the moments, read off the stage's first run)
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  await page.evaluate(() => {
    const e = window.__engine();
    // (the frame gaps, as frameprof.cjs keeps them: [ms since the slide began, the gap])
    window.__g = [];
    window.__ftOn = false;
    window.__MARK_LIVE = function __MARK_LIVE() { const t = performance.now() + 4; while (performance.now() < t); };
    let last = -1;
    const f = (t) => { if (window.__ftOn) { if (last >= 0) window.__g.push([Math.round(last - window.__live), Math.round(t - last)]); last = t; } requestAnimationFrame(f); };
    requestAnimationFrame(f);
    if (e.lives < 5) e.lives = 9;
    e.clearGuide?.();
    if (!e.currentStage.moss?.length) return;
    const run = e.currentStage.moss[0], P = run.pts, p = e.player;
    // (set just short of where the first floor tips into the moss, and let go)
    const floor = e.platforms.filter((q) => !q.broken && P[0].x - 60 >= q.x && P[0].x - 60 <= q.x + q.width).sort((a, c) => a.y - c.y)[0];
    Object.assign(p, { x: P[0].x - 60, y: floor ? floor.y : P[0].y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1 });
  });
  const begin = async () => { await cdp.send('Profiler.start'); await page.evaluate(() => { window.__MARK_LIVE(); window.__live = performance.now(); window.__ftOn = true; }); };
  if (walk) {
    await begin();
    await page.keyboard.down('ArrowRight');
    await sleep(9000);
    await page.keyboard.up('ArrowRight');
  }
  const moments = walk ? [] : [
    { name: 'mid-slide', test: 'onMoss && x > (P[0].x + P[1].x) / 2 && x < P[1].x' },
    { name: 'rise', test: 'onMoss && x > P[1].x + 120 && vy < -10' },
    { name: 'rest', test: 'onMoss && ride && ride.v === 0' },
    { name: 'at-lip', test: 'onMoss && x > P[P.length - 1].x - 140' },
    { name: 'off-lip', test: '!onMoss && !p.grounded && x > P[P.length - 1].x + 40' },
  ];
  // (Right held until he steps off the top onto the moss)
  if (!walk) await page.keyboard.down('ArrowRight');
  for (let t = Date.now(); Date.now() - t < 10000; await sleep(16)) if (await page.evaluate(() => !!window.__engine().mossRide)) break;
  if (!walk) await page.keyboard.up('ArrowRight');
  if (!walk) await begin();
  const t0 = Date.now();
  let pressed = false, restSince = 0;
  for (const m of moments) {
    let hit = null;
    while (Date.now() - t0 < 60000 && !hit) {
      const s = await page.evaluate((test) => {
        const e = window.__engine(), p = e.player, x = p.x, vy = p.vy, ride = e.mossRide, onMoss = !!ride;
        const P = e.currentStage.moss[0].pts;
        return { hit: eval(test), x: Math.round(x), y: Math.round(p.y), vx: Math.round(p.vx), vy: Math.round(vy), onMoss, v: ride ? Math.round(ride.v) : null, lipX: P[P.length - 1].x, restX: P[3].x };
      }, m.test);
      // (the player's hands: Right on the level rest pool once stopped there a moment, to walk on; Jump pressed at the lip and held)
      if (s.onMoss && s.v === 0) { if (!restSince) restSince = Date.now(); } else restSince = 0;
      if (m.name !== 'rest' && restSince && Date.now() - restSince > 300) await page.keyboard.down('ArrowRight');
      if (s.x > s.restX + 30) await page.keyboard.up('ArrowRight');
      if (!pressed && s.x >= s.lipX - 4 && s.x < s.lipX + 200) { await page.keyboard.down('Space'); pressed = true; }
      if (s.hit) hit = s;
      else await sleep(16);
    }
    if (!hit) { console.log(m.name, 'NOT REACHED in 60 s'); bad++; continue; }
    // (Dot's lesson card is the toy's own; the still shows the slide: her card is put away as a player may, "Skip tips")
    await page.evaluate(() => window.__engine().clearGuide?.());
    const skipNow = page.getByText('Skip tips');
    if (await skipNow.count().catch(() => 0)) { await skipNow.first().click({ timeout: 2000 }).catch(() => {}); await sleep(350); }
    const f = path.join(outDir, `${stage}-${setting}-${m.name}-${o.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 75 });
    console.log('shot', f, JSON.stringify(hit));
  }
  if (!walk) await sleep(2500);
  await page.keyboard.up('Space');
  const { profile } = await cdp.send('Profiler.stop');
  const g = await page.evaluate(() => { window.__ftOn = false; return window.__g; });
  const live = await page.evaluate(() => window.__live);
  fs.writeFileSync(path.join(outDir, `frameprof-${stage}-${setting}-${o.id}.json`), JSON.stringify({ profile, live, g }));
  const s = g.map((x) => x[1]).sort((a, b) => a - b);
  const q = (k) => s[Math.min(s.length - 1, Math.floor(k * s.length))];
  console.log(`frame gaps ${o.id} ${setting}: n ${s.length} over ${Math.round((g[g.length - 1]?.[0] ?? 0) / 100) / 10} s, median ${q(0.5)} ms p95 ${q(0.95)} ms max ${s[s.length - 1]} ms, over 50 ms ${s.filter((x) => x > 50).length}`);
  await ctx.close();
}
await browser.close();
stopVite();
console.log(`EXIT ${bad ? 1 : 0}`);
process.exit(bad ? 1 : 0);
