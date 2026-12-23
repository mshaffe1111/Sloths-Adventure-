/**
 * EVERY TOY OF THE JOIN ON THE REAL PAGE, and the pictures each one holds:
 *   node reference/qa-reports/ENG-W5JOIN/tools/toypages.mjs <out dir> <toy ids, comma> <port> <upright|sideways> [scale]
 * One page plays the toys one after the other (as a player goes from stage to stage). For each: it opens, he stands at five places of it, a still
 * at each, then the page's errors and the MB of every picture DRAWN there (width x height x 4: sheets, and canvases baked from them, apart).
 * (A level's id works as a toy's does.) The last line adds up every picture any of the toys drew: what one stage with every piece on it would hold.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const root = process.cwd();
const { chromium } = createRequire(path.join(process.cwd(), 'x.js'))('playwright');
const [outDir, toyArg, portArg, orient, scale] = process.argv.slice(2);
// (TOYPAGES_N=24: that many places along the stage in place of the five: a real level's measure)
const N = Number(process.env.TOYPAGES_N || 0), PLACES = N ? Array.from({ length: N }, (_, i) => (i + 0.5) / N) : [0.1, 0.3, 0.5, 0.7, 0.88];
const port = Number(portArg), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--js-flags=--expose-gc'] });
const errors = [];
let bad = 0;
try {
  const ctx = await browser.newContext({ viewport: orient === 'sideways' ? { width: 844, height: 390 } : { width: Number(process.env.VW || 390), height: Number(process.env.VH || 844) }, deviceScaleFactor: Number(process.env.DPR || scale || 2), isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 300)));
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errors.push(`console: ${m.text().slice(0, 300)}`); });
  await page.addInitScript(() => {
    const seen = (window.__drawn = new Map()), ids = new WeakMap(), refs = (window.__refs = []);
    let n = 0;
    const d = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (src, ...a) {
      if (!ids.has(src)) { ids.set(src, ++n); refs.push(new WeakRef(src)); }
      const w = src.naturalWidth || src.width || 0, h = src.naturalHeight || src.height || 0;
      seen.set(ids.get(src), { kind: src instanceof HTMLImageElement || (window.ImageBitmap && src instanceof ImageBitmap) ? 'sheet' : 'canvas', name: (src.src || '').split('/').pop().slice(0, 50), w, h });
      return d.call(this, src, ...a);
    };
  });
  const T0 = Date.UTC(2026, 11, 22, 15);
  await page.clock.install({ time: T0 });
  await page.clock.pauseAt(T0 + 1000);
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  for (let t0 = Date.now(); Date.now() - t0 < 200000; ) {
    await page.clock.runFor(200);
    if (await page.evaluate(() => typeof window.__play === 'function')) break;
    await sleep(300);
  }
  const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(5); } };
  const mb = (l, k) => +(l.filter((q) => q.kind === k).reduce((a, q) => a + q.w * q.h * 4, 0) / 1048576).toFixed(1);
  /** every picture ever drawn that is still alive after a full collection */
  const heldNow = () => page.evaluate(async () => {
    for (let i = 0; i < 3; i++) { window.gc(); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); }
    return window.__refs.map((r) => r.deref()).filter(Boolean).map((q) => { const w = q.naturalWidth || q.width || 0, h = q.naturalHeight || q.height || 0; return { name: (q.src || '').split('/').pop().split('?')[0].slice(0, 40) || 'baked', w, h, mb: (w * h * 4) / 1048576 }; });
  });
  const kinds = (l) => { const b = l.filter((q) => q.name === 'baked'), n = l.filter((q) => q.name !== 'baked'), t = (a) => a.reduce((k, q) => k + q.mb, 0).toFixed(1); return `sheets ${t(n)} MB (${n.length}), baked ${t(b)} MB (${b.length})`; };
  console.log(`before any stage: held ${kinds(await heldNow())}`);
  const all = new Map();
  for (const toy of toyArg.split(',')) {
    const e0 = errors.length;
    let id;
    for (let tries = 0; tries < 4 && id !== toy; tries++) {
      await page.evaluate((t) => window.__play(t), toy);
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(150); }
      id = await page.evaluate(() => window.__engine?.()?.currentStage.config.id);
    }
    if (id !== toy) { bad++; console.log(`${toy} DID NOT OPEN (${id})`); continue; }
    await step(3000);
    if (process.env.QUAL) await page.evaluate((q) => { window.__qual = q; }, Number(process.env.QUAL));
    // UP THE LEVEL BY HEIGHT: what light he should stand in (s) and what the backdrop shows; REAL ms of real time a step of 100 ms of the game's
    const real = Number(process.env.REAL || 5), out = [], H0 = await page.evaluate(() => { const e = window.__engine(); return { y: e.player.y, x: e.player.x, rise: 5290 }; });
    for (let k = 0; k <= 150; k++) {
      const W = process.env.WALK ? process.env.WALK.split(',').map(Number) : null, y = W ? null : H0.y - (H0.rise * k) / 150, wx = W ? W[0] + ((W[1] - W[0]) * k) / 150 : null;
      await page.evaluate(([x, yy]) => { const e = window.__engine(); Object.assign(e.player, { x, y: yy ?? e.platforms.filter((q) => q.type === 'solid' && q.x <= x && q.x + q.width >= x).sort((a, c) => a.y - c.y)[0]?.y ?? e.player.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, invincibleTimer: 0 }); e.lives = 9; }, [wx ?? Number(process.env.X || 1900), y]);
      await page.clock.runFor(100); await sleep(real);
      if (k % 5 === 0) out.push(await page.evaluate(async () => { const m = await import('/src/game/scenery.ts'), e = window.__engine(), l = m.lightBackdropNow(); return [Math.round(e.player.y) + 'y ' + Math.round(e.player.x) + 'x', e.w5?.lightSt ? +e.w5.lightSt.s.toFixed(2) : null, l && `${l.a}>${l.b}:${l.k.toFixed(2)} ${(() => { const m2 = m.lightSeen(); return m2 ? m2.a + '>' + m2.b : ''; })()}`]; }));
    }
    console.log(out.map((q) => `${q[0]} s${q[1]} ${q[2]}`).join('\n'));
  }
  const l = [...all.values()];
  console.log(`ALL TOYS TOGETHER ${orient}: sheets ${mb(l, 'sheet')} MB (${l.filter((q) => q.kind === 'sheet').length}), baked ${mb(l, 'canvas')} MB`);
  console.log('largest: ' + l.sort((a, b) => b.w * b.h - a.w * a.h).slice(0, 14).map((q) => `${q.name || q.kind} ${q.w}x${q.h}`).join(', '));
} catch (e) { bad++; console.log('FAILED', String(e).slice(0, 500)); }
finally { await browser.close().catch(() => {}); try { process.kill(-vite.pid); } catch {} }
console.log(`COUNTS toys ${toyArg.split(',').length} bad ${bad} errors ${errors.length}`);
process.exit(bad || errors.length ? 1 : 0);
