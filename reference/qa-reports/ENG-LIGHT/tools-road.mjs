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
  const ctx = await browser.newContext({ viewport: orient === 'sideways' ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: Number(scale || 2), isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 300)));
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errors.push(`console: ${m.text().slice(0, 300)}`); });
  await page.addInitScript(() => {
    const D = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); window.__asked = [];
    Object.defineProperty(HTMLImageElement.prototype, 'src', { ...D, set(u) { const q = { u: String(u).split('/').pop().split('?')[0].slice(0, 44), at: performance.now(), in: 0 }; window.__asked.push(q); this.addEventListener('load', () => { q.in = performance.now(); }, { once: true }); D.set.call(this, u); } });
    const seen = (window.__drawn = new Map()), ids = new WeakMap(), refs = (window.__refs = []);
    let n = 0;
    const from = (window.__from = new Map()), onMain = (window.__onMain = new Set()), idOf = (window.__idOf = (q) => ids.get(q));
    const own = (cv) => !!cv && cv.isConnected;
    const d = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (src, ...a) {
      if (!ids.has(src)) { ids.set(src, ++n); refs.push(new WeakRef(src)); }
      const w = src.naturalWidth || src.width || 0, h = src.naturalHeight || src.height || 0;
      seen.set(ids.get(src), { kind: src instanceof HTMLImageElement || (window.ImageBitmap && src instanceof ImageBitmap) ? 'sheet' : 'canvas', name: (src.src || '').split('/').pop().slice(0, 50), w, h });
      const me = ids.get(src), dw = a.length >= 8 ? a[6] : a.length >= 4 ? a[2] : w, dh = a.length >= 8 ? a[7] : a.length >= 4 ? a[3] : h;
      if (own(this.canvas)) { if (Math.abs(dw) > 4.5 || Math.abs(dh) > 4.5) onMain.add(me); }
      else { if (!ids.has(this.canvas)) { ids.set(this.canvas, ++n); refs.push(new WeakRef(this.canvas)); } const c = ids.get(this.canvas); if (!from.has(c)) from.set(c, new Set()); from.get(c).add(me); }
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
    await step(4000);
    const road = JSON.parse(fs.readFileSync(process.env.ROAD, 'utf8')), EV = Number(process.env.EVERY || 3), t0 = Date.now();
    const opening = await page.evaluate(() => { const l = window.__asked.map((q) => q.u); window.__asked.length = 0; return l; });
    console.log(`${toy}: ${opening.length} pictures asked for before he moves (with the title's); of World 5's props: ${opening.filter((u) => /^w5-props/.test(u)).join(' ')}; creatures: ${[...new Set(opening.filter((u) => /-anim|goldsnake|eagle|ocelot|tayra|boa/.test(u)))].join(' ')}`);
    let most = 0, mostAt = 0;
    for (let f = Number(process.env.START || 0); f < road.length; f += EV) {
      if (f % 30 < EV) { const b = page.getByRole('button', { name: 'Close', exact: true }); if (await b.count()) { await b.last().click({ timeout: 5000 }).catch(() => {}); await page.clock.runFor(600); console.log(`  a note closed at ${(f / 30).toFixed(1)} s`); } }
      const [x, y, g, c, face] = road[f];
      await page.evaluate(([x, y, g, c, face]) => { const e = window.__engine(); Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: !!g, climbing: !!c, hanging: false, facing: face, invincibleTimer: 0 }); e.lives = 9; }, [x, y, g, c, face]);
      await page.clock.runFor(33 * EV);
      const late = await page.evaluate(() => { const l = window.__asked.map((q) => q.u); window.__asked.length = 0; return l; });
      if (late.length) console.log(`  asked in play at ${(f / 30).toFixed(1)} s, he is at ${x},${y}: ${late.join(' ')} ${await page.evaluate(() => { const w = window.__engine().w5?.lightSt; return JSON.stringify(w && { s: +w.s.toFixed(2), pair: w.pair, two: w.two }); })}`);
      if (f % (Number(process.env.READ || 150) * EV) < EV) { const l = await heldNow(), live = l.reduce((a, q) => a + q.mb, 0); console.log(`  ${(f / 30).toFixed(0)} s at ${x},${y}: held ${live.toFixed(0)} MB ${await page.evaluate(() => { const w = window.__engine().w5?.lightSt; return JSON.stringify(w && { s: +w.s.toFixed(2), pair: w.pair, two: w.two }); })}`); if (live > most) { most = live; mostAt = f / 30; } }
      if (f % 900 < EV) await page.screenshot({ path: path.join(outDir, `road-${String(Math.round(f / 30)).padStart(3, '0')}.png`) });
    }
    console.log(`${toy} THE ROAD UP ${orient}: ${(road.length / 30).toFixed(0)} s of play, most held ${most.toFixed(0)} MB at ${mostAt.toFixed(0)} s; errors ${errors.length - e0}; took ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  const l = [...all.values()];
  console.log(`ALL TOYS TOGETHER ${orient}: sheets ${mb(l, 'sheet')} MB (${l.filter((q) => q.kind === 'sheet').length}), baked ${mb(l, 'canvas')} MB`);
  console.log('largest: ' + l.sort((a, b) => b.w * b.h - a.w * a.h).slice(0, 14).map((q) => `${q.name || q.kind} ${q.w}x${q.h}`).join(', '));
} catch (e) { bad++; console.log('FAILED', String(e).slice(0, 500)); }
finally { await browser.close().catch(() => {}); try { process.kill(-vite.pid); } catch {} }
console.log(`COUNTS toys ${toyArg.split(',').length} bad ${bad} errors ${errors.length}`);
process.exit(bad || errors.length ? 1 : 0);
