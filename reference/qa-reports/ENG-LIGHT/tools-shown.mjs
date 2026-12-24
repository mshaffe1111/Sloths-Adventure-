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
    await page.evaluate(() => { window.__drawn.clear(); window.__onMain.clear(); });
    const w = await page.evaluate(() => window.__engine().currentStage.config.levelWidth);
    const at = [], here = new Map();
    let peak = 0, held = 0, heldAt = 0, heldList = [];
    const AT = (process.env.PAGES_AT || '').split(',').filter(Boolean).map((q) => q.split('@').map(Number));
    for (const f of AT.length ? AT : PLACES) {
      if (Array.isArray(f)) at.push(await page.evaluate(([x, y]) => { const e = window.__engine(); Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; return y; }, f));
      else at.push(await page.evaluate((x) => {
        const e = window.__engine(), solid = e.platforms.filter((q) => q.type === 'solid' && !q.broken && !q.soft && q.width > 60);
        // (the level's own floors; where all its ground is a piece's, as the feast's tablecloth is, those)
        const own = solid.filter((q) => q.art !== 'kit'), hard = own.length ? own : solid;
        const near = hard.map((q) => ({ x: Math.max(q.x + 30, Math.min(q.x + q.width - 30, x)), y: q.y })).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
        Object.assign(e.player, { x: near.x, y: near.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 });
        e.lives = 9;
        return Math.round(near.x);
      }, w * f));
      await step(Number(process.env.PAGES_MS || 1200));
      await page.screenshot({ path: path.join(outDir, `${toy}-${at.length}-${orient}.png`) });
      // (one place's baked canvases: those of places far behind may have been let go, so the stage's sum is the most it could be)
      const now = await page.evaluate(() => { const l = [...window.__drawn]; window.__drawn.clear(); return l; });
      peak = Math.max(peak, mb(now.map((q) => q[1]), 'canvas'));
      for (const [k, v] of now) here.set(k, v);
      // (HELD: every picture ever drawn that is still alive after a full collection, sheets and canvases together: what the game truly keeps)
      const list = await heldNow(), live = list.reduce((a, q) => a + q.mb, 0);
      const back = list.filter((q) => /^w5(twi|night|dusk|gold|-|2|$)|^w5.*-(far|mid|near)/.test(q.name) || (q.name === 'baked' && q.mb > 4)); console.log(`  at ${at[at.length - 1]} (he is at ${JSON.stringify(await page.evaluate(() => { const p = window.__engine().player; return [Math.round(p.x), Math.round(p.y)]; }))}): held ${live.toFixed(1)} MB; backdrop sheets ${back.filter((q) => q.name !== 'baked').map((q) => q.name.split('.')[0]).join(' ')} ${back.filter((q) => q.name !== 'baked').reduce((k, q) => k + q.mb, 0).toFixed(1)} MB, big baked ${back.filter((q) => q.name === 'baked').length} = ${back.filter((q) => q.name === 'baked').reduce((k, q) => k + q.mb, 0).toFixed(1)} MB`, JSON.stringify(await page.evaluate(async () => { const l = window.__engine().w5?.lightView, S = await import('/src/game/scenery.ts'); return l && { s: +l.s.toFixed(2), pair: l.pair, two: l.two, back: S.lightBackdropNow() }; })));
      if (process.env.PAGES_LIST) fs.writeFileSync(path.join(outDir, `list-${toy}-${at.length}.json`), JSON.stringify(list));
      if (live > held) { held = live; heldAt = at[at.length - 1]; heldList = list; }
    }
    // SHOWN: on the game's canvas in this level, itself or through the canvases made from it
    const shown = await page.evaluate(() => { const s = new Set(), go = (i) => { if (s.has(i)) return; s.add(i); for (const j of window.__from.get(i) ?? []) go(j); }; for (const i of window.__onMain) go(i);
      return window.__refs.map((r) => r.deref()).filter(Boolean).map((q) => ({ name: (q.src || '').split('/').pop().split('?')[0].slice(0, 40) || 'baked', w: q.naturalWidth || q.width || 0, h: q.naturalHeight || q.height || 0, shown: s.has(window.__idOf(q)) })); });
    const un = shown.filter((q) => !q.shown).map((q) => ({ ...q, mb: q.w * q.h * 4 / 1048576 })).sort((a, b) => b.mb - a.mb), sum = (l) => l.reduce((k, q) => k + q.mb, 0).toFixed(1);
    console.log(`${toy} NEVER SHOWN but held at the end: ${sum(un)} MB: ${un.filter((q) => q.mb > 0.4).map((q) => `${q.name} ${q.w}x${q.h} ${q.mb.toFixed(1)}`).join(', ')}`);
    const drawn = [...here];
    for (const [k, v] of drawn) all.set(k, v);
    const l = drawn.map((q) => q[1]);
    const errs = errors.slice(e0);
    if (errs.length) bad++;
    console.log(`${toy} held at its most: ${kinds(heldList)}; the largest: ${heldList.sort((a, b) => b.mb - a.mb).slice(0, 26).map((q) => `${q.name} ${q.w}x${q.h}`).join(', ')}`);
    console.log(`${toy} ${orient} opened, stood at ${at.join(' ')}; sheets ${mb(l, 'sheet')} MB, baked ${mb(l, 'canvas')} MB (one place at most ${peak}); HELD at most ${held.toFixed(1)} MB, at x ${heldAt}; errors ${errs.length}${errs.length ? ' ' + JSON.stringify(errs.slice(0, 3)) : ''}`);
  }
  const l = [...all.values()];
  console.log(`ALL TOYS TOGETHER ${orient}: sheets ${mb(l, 'sheet')} MB (${l.filter((q) => q.kind === 'sheet').length}), baked ${mb(l, 'canvas')} MB`);
  console.log('largest: ' + l.sort((a, b) => b.w * b.h - a.w * a.h).slice(0, 14).map((q) => `${q.name || q.kind} ${q.w}x${q.h}`).join(', '));
} catch (e) { bad++; console.log('FAILED', String(e).slice(0, 500)); }
finally { await browser.close().catch(() => {}); try { process.kill(-vite.pid); } catch {} }
console.log(`COUNTS toys ${toyArg.split(',').length} bad ${bad} errors ${errors.length}`);
process.exit(bad || errors.length ? 1 : 0);
