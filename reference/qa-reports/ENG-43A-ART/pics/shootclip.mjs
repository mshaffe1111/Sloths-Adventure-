/**
 * ENG-43A-art's clips of 4-3's buds opening in the real game (toy 4-30), from a still Pokey's eyes: set down on the bud's pad, he waits;
 * it opens (closed -> open cross-fade) and lifts him one storey on its painted stalk; then set down on the great bud's stand before the
 * shrine, he waits; it opens over the shrine's door, the shrine opens with it, and the bloom gives way to the shrine's light. (Each
 * set-down is a cut: he is placed, not walked.) Upright 390x844 and sideways 844x390: the page's own screenshots taken back to back
 * through the action (Playwright's recordVideo drew the page a quarter size in one corner under phone emulation), stitched to mp4 by
 * ffmpeg at the rate they were taken.
 *   node shootclip.mjs <out dir> [normal|easy]     (run from the tree's root; PORT picks the dev server's port)
 */
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, setting = 'normal'] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.env.PORT || 5246);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 240 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const vdir = path.join(outDir, `tmp-${o.id}`);
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  fs.rmSync(vdir, { recursive: true, force: true });
  fs.mkdirSync(vdir, { recursive: true });
  let nf = 0, shooting = false, f0 = 0;
  const grab = async () => { await page.screenshot({ path: path.join(vdir, `f${String(nf++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 80 }); };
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
    await page.evaluate(() => window.__play('4-30', 1)).catch(() => {});
    await sleep(4000);
    ok = await page.evaluate(() => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === '4-30'); }).catch(() => false);
  }
  if (!ok) { console.log(o.id, 'NOT BUILT'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  const built = await page.evaluate(() => ({ stage: window.__engine().currentStage.config.id, difficulty: localStorage.getItem('sloth_difficulty') }));
  const t0 = Date.now();
  f0 = Date.now();
  const mark = (what) => console.log(o.id, `${((Date.now() - t0) / 1000).toFixed(1)}s`, what);
  const spots = await page.evaluate(() => (window.__engine().currentStage.proto?.w4?.patience ?? []).map((q, i) => ({ i, look: q.look ?? 'bud', x0: q.x0, x1: q.x1, y: q.y, rise: q.rise ?? 0, exit: !!q.exit })));
  for (const sp of spots) {
    await page.evaluate((sp) => {
      const e = window.__engine(), p = e.player;
      Object.assign(p, { x: (sp.x0 + sp.x1) / 2 - (sp.exit ? 0 : 20), y: sp.y, vx: 0, vy: 0, grounded: true, hanging: false, climbing: false, facing: 1 });
      if (e.lives < 5) e.lives = 9;
    }, sp);
    mark(`set down on the ${sp.exit ? 'great bud' : 'bud'}'s ${sp.exit ? 'stand' : 'pad'} (a cut)`);
    await grab();
    let opened = 0;
    for (let k = 0; k < 400; k++) {
      const s = await page.evaluate((i) => { const s = window.__engine().w4.spot(i); return { level: s.level, lift: s.lift }; }, sp.i);
      if (!opened && s.level >= 1) { opened = Date.now(); mark(`open (level 1)`); }
      if (opened && (sp.exit ? Date.now() - opened > 2200 : s.lift >= sp.rise - 1 && Date.now() - opened > 600)) { mark(sp.exit ? "given way to the shrine's light" : `lifted ${Math.round(s.lift)} px, at the top`); break; }
      await grab();
    }
    for (const tEnd = Date.now() + 1200; Date.now() < tEnd; ) await grab();
  }
  const secs = (Date.now() - f0) / 1000;
  await ctx.close();
  const fps = nf / secs;
  const mp4 = path.join(outDir, `clip-4-30-buds-${built.difficulty}-${o.id}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', fps.toFixed(3), '-i', path.join(vdir, 'f%05d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'veryfast', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-movflags', '+faststart', mp4]);
  fs.rmSync(vdir, { recursive: true, force: true });
  console.log('clip', path.basename(mp4), JSON.stringify(built), `${nf} frames over ${secs.toFixed(1)} s (${fps.toFixed(1)} fps, the real rate), ${fs.statSync(mp4).size} B`);
}
await browser.close();
vite.kill();
process.exit(bad ? 1 : 0);
