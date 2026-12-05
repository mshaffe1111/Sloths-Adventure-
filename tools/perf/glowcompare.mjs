/**
 * glowcompare — THE SAME PICTURE? One frozen frame of a stage, drawn twice on the same canvas: once as the game draws it now (each
 * glow from the baked copy nearest its size on the screen: src/game/glow.ts glowCopies / pickGlow) and once the OLD way (every glow
 * from its largest copy, shrunk by the browser). Saved side by side at phone size, with the difference counted over the glow areas.
 *
 *   node tools/perf/glowcompare.mjs <out dir> [port] [case,case...]   (cases by name, e.g. 6-1-land; none: all)
 *
 * How the old way is drawn with no switch in the game: the page notes every canvas glow.ts bakes; for the OLD frame each one's
 * `width` reads 0 to script, so pickGlow never steps down from the largest copy (drawImage itself reads the real bitmap). The game
 * runs on Playwright's fake clock, paused: both frames are the same game state, and a third (the new way again) proves it by
 * differing from the first in no pixel.
 *
 * Cases: a World 1 stage and 3-1, upright and sideways (400x880 and 880x400 at deviceScaleFactor 3, the draw check's phone), each at
 * the spot of four with the most glows; two more worlds the drawers reach; and the two spots of 3-1's listed layouts where the draw
 * check failed sideways.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const outDir = process.argv[2];
const port = Number(process.argv[3] || 5397);
if (!outDir) { console.error('usage: node tools/perf/glowcompare.mjs <out dir> [port]'); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });
const ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PORT = { id: 'port', viewport: { width: 400, height: 880 } }, LAND = { id: 'land', viewport: { width: 880, height: 400 } };
const CASES = [
  { id: '1-1', stage: '1-1', orient: PORT }, { id: '1-1', stage: '1-1', orient: LAND },
  { id: '3-1', stage: '3-1', orient: PORT }, { id: '3-1', stage: '3-1', orient: LAND },
  // (the other worlds these drawers reach: a fireflies world, and the lava world's glowing plants and embers)
  { id: '6-1', stage: '6-1', orient: LAND }, { id: '9-1', stage: '9-1', orient: LAND },
  // (3-1's listed layouts where the draw check failed sideways: the spore cloud's glitter at layout 4's third spot, and the first
  //  footing under the sky on layout 6; `layout`: the stage's n-th proven layout, `at`: where he is put)
  //  (`until`: time is stepped on until this many glows are on the screen, the cloud awake and glittering)
  { id: '3-1-layout4-cloud', stage: '3-1', orient: LAND, layout: 4, at: { x: 50, y: 4764 }, until: 30 },
  { id: '3-1-layout6-sky-footing', stage: '3-1', orient: LAND, layout: 6, at: { x: 490, y: 10548 } },
];

async function startVite() {
  const p = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  for (let i = 0; i < 120; i++) { await sleep(500); if (/Local:|ready in/.test(out)) return p; }
  throw new Error('vite did not start: ' + out);
}

async function one(browser, c) {
  const ctx = await browser.newContext({ viewport: c.orient.viewport, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript({ path: path.join(here, 'instrument.js') });
  // (every canvas glow.ts makes, noted as it is made)
  await ctx.addInitScript(() => {
    const made = (window.__glowCanvases = new Set());
    const create = Document.prototype.createElement;
    Document.prototype.createElement = function (tag, ...rest) {
      const el = create.call(this, tag, ...rest);
      if (String(tag).toLowerCase() === 'canvas' && /\/glow\.ts/.test(new Error().stack || '')) made.add(el);
      return el;
    };
  });
  if (c.boot) {
    await ctx.addInitScript((gl) => Object.assign(globalThis, gl), c.globals || {});
    await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => {
      const resp = await r.fetch();
      r.fulfill({ response: resp, body: `import "${c.boot}";\n${await resp.text()}` });
    });
  }
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  const T0 = Date.UTC(2026, 9, 30, 12);
  await page.clock.install({ time: T0 });
  await page.clock.pauseAt(T0 + 1000);
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
    await page.clock.runFor(200);
    if (await page.evaluate(() => typeof window.__play === 'function')) break;
    await sleep(1000);
  }
  for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
  if (c.layout !== undefined) await page.evaluate(async (id) => (await import('/src/game/gen2/seedList.ts')).loadSeedList(id), c.stage);
  for (let tries = 0; tries < 3; tries++) {
    await page.evaluate(({ id, layout }) => (layout === undefined ? window.__play(id) : window.__play(id, layout)), { id: c.stage, layout: c.layout });
    for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
    if (await page.evaluate(() => !!window.__perf.engine())) break;
  }
  // (the draw check's own pin and its own four spots: tools/perf/run.mjs)
  const spots = await page.evaluate(() => {
    const e = window.__perf.engine();
    if (!e) return null;
    const S = window.__perf, R = Object.getPrototypeOf(e).render;
    S.R = R;
    e.render = function () {
      const pin = S.pin;
      if (pin && this.player) { const p = this.player; p.x = pin.x; p.y = pin.y - (p.height || 40); p.vx = 0; p.vy = 0; try { if (this.lives < 5) this.lives = 9; } catch { /* */ } }
      R.call(this);
    };
    if (e.gov) { e.gov.takeUp = () => false; e.gov.feed = () => false; }
    const plats = (e.currentStage.platforms || []).filter((p) => p.type === 'solid' && p.width >= 60 && !p.broken).sort((a, b) => a.x - b.x);
    const out = [];
    for (let i = 0; i < 4; i++) { const p = plats[Math.min(plats.length - 1, Math.round((i * (plats.length - 1)) / 3))]; if (p) out.push({ x: Math.round(p.x + p.width / 2), y: p.y }); }
    return out;
  });
  if (spots && c.at) spots.splice(0, spots.length, c.at);
  if (!spots) { await ctx.close(); return { ...c, error: 'no engine', errors }; }

  let best = null;
  for (let si = 0; si < spots.length; si++) {
    if (c.only !== undefined && si !== c.only) continue;
    await page.evaluate(({ spot }) => { const S = window.__perf, e = S.engine(); S.pin = spot; if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); } }, { spot: spots[si] });
    // (a settle: the camera comes to him, the sheets arrive on the real clock, a giant's view eases out)
    //  (the draw check's own 1.5 s; longer at the last spot of a stage would walk him out of its exit)
    for (let k = 0; k < (c.only !== undefined || c.at ? 10 : 6); k++) { await page.clock.runFor(250); await sleep(200); }
    for (let k = 0; c.until && k < 80; k++) {
      const n = await page.evaluate(() => {
        const e = window.__perf.engine(), ctx = e.ctx, glow = window.__glowCanvases, real = ctx.drawImage;
        let seen = 0;
        ctx.drawImage = function (src, ...a) { if (glow.has(src)) seen++; return real.call(this, src, ...a); };
        try { e.render(); } finally { delete ctx.drawImage; }
        return seen;
      });
      if (n >= c.until) break;
      await page.clock.runFor(200);
    }
    const r = await page.evaluate(() => {
      const S = window.__perf, e = S.engine();
      if (!e) return null;
      const cv = e.canvas, ctx = e.ctx, glow = window.__glowCanvases;
      const W = cv.width, H = cv.height;
      const draw = (old) => {
        const rects = [];
        const own = Object.prototype.hasOwnProperty.call(ctx, 'drawImage') ? ctx.drawImage : null;
        const real = ctx.drawImage;
        ctx.drawImage = function (src, ...a) {
          if (glow.has(src) && a.length === 4) { const m = this.getTransform(); rects.push([m.a * a[0] + m.e, m.d * a[1] + m.f, m.a * a[2], m.d * a[3], Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width').get.call(src)]); }
          return real.call(this, src, ...a);
        };
        if (old) for (const g of glow) Object.defineProperty(g, 'width', { get: () => 0, configurable: true });
        try { e.render(); } finally {
          if (old) for (const g of glow) delete g.width;
          if (own) ctx.drawImage = own; else delete ctx.drawImage;
        }
        return { px: ctx.getImageData(0, 0, W, H).data, rects, url: cv.toDataURL('image/png') };
      };
      const A = draw(false), B = draw(true), A2 = draw(false);
      // the glow areas: every device pixel a glow was drawn over, this frame
      const mask = new Uint8Array(W * H);
      for (const [x, y, w, h] of A.rects) {
        const x0 = Math.max(0, Math.floor(x)), y0 = Math.max(0, Math.floor(y)), x1 = Math.min(W, Math.ceil(x + w)), y1 = Math.min(H, Math.ceil(y + h));
        for (let yy = y0; yy < y1; yy++) mask.fill(1, yy * W + x0, yy * W + Math.max(x0, x1));
      }
      const stat = (P, Q, masked) => {
        let n = 0, sum = 0, max = 0, differ = 0;
        for (let i = 0; i < W * H; i++) {
          if (masked && !mask[i]) continue;
          n++;
          let d = 0;
          for (let ch = 0; ch < 3; ch++) { const v = Math.abs(P[i * 4 + ch] - Q[i * 4 + ch]); sum += v; if (v > d) d = v; }
          if (d > max) max = d;
          if (d) differ++;
        }
        return { pixels: n, mean: n ? sum / (3 * n) : 0, max, differ };
      };
      const smaller = A.rects.filter((q, i) => B.rects[i] && q[4] < B.rects[i][4]).length;
      const shrunk = (rs) => rs.filter((q) => q[4] / Math.max(1e-6, Math.abs(q[2])) > 2.5).length;
      // the largest glow in the view, for a crop at one picture pixel to one device pixel
      let big = null;
      for (const q of A.rects) if (q[0] >= 0 && q[1] >= 0 && q[0] + q[2] <= W && q[1] + q[3] <= H && (!big || q[2] > big[2])) big = q;
      return {
        W, H, glows: A.rects.length, sameDraws: A.rects.length === B.rects.length, smaller, shrunkNew: shrunk(A.rects), shrunkOld: shrunk(B.rects),
        area: stat(A.px, B.px, true), frame: stat(A.px, B.px, false), control: stat(A.px, A2.px, false), big,
        after: A.url, before: B.url, zoom: e.zoom, wide: e.frameWide, cam: [Math.round(e.camera.x), Math.round(e.camera.y)],
      };
    });
    if (!r) break;
    r.spot = si;
    r.at = spots[si];
    if (!best || r.glows > best.glows) best = r;
  }
  if (!best) { await ctx.close(); return { ...c, error: 'the stage ended before a spot could be drawn', errors }; }
  // side by side at phone size (CSS pixels), OLD on the left, NEW on the right; and the largest glow 1:1, 3x enlarged, the same way
  const tag = `${c.id}-${c.orient.id}`;
  const pics = await page.evaluate(async ({ before, after, big, cssW, cssH }) => {
    const load = (u) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = u; });
    const [b, a] = [await load(before), await load(after)];
    const side = document.createElement('canvas');
    side.width = cssW * 2 + 8; side.height = cssH;
    const g = side.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, side.width, side.height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(b, 0, 0, cssW, cssH);
    g.drawImage(a, cssW + 8, 0, cssW, cssH);
    let crop = null;
    if (big) {
      const s = Math.max(48, Math.min(160, Math.ceil(Math.max(big[2], big[3])) + 16)), cx = Math.round(big[0] + big[2] / 2 - s / 2), cy = Math.round(big[1] + big[3] / 2 - s / 2), k = 3;
      const cc = document.createElement('canvas');
      cc.width = s * k * 2 + 8; cc.height = s * k;
      const h = cc.getContext('2d');
      h.fillStyle = '#fff'; h.fillRect(0, 0, cc.width, cc.height);
      h.imageSmoothingEnabled = false;
      h.drawImage(b, cx, cy, s, s, 0, 0, s * k, s * k);
      h.drawImage(a, cx, cy, s, s, s * k + 8, 0, s * k, s * k);
      crop = cc.toDataURL('image/png');
    }
    return { side: side.toDataURL('image/jpeg', 0.92), crop };
  }, { before: best.before, after: best.after, big: best.big, cssW: c.orient.viewport.width, cssH: c.orient.viewport.height });
  const save = (name, url) => fs.writeFileSync(path.join(outDir, name), Buffer.from(url.split(',')[1], 'base64'));
  save(`glow-${tag}-old-left-new-right.jpg`, pics.side);
  if (pics.crop) save(`glow-${tag}-largest-glow-3x-old-left-new-right.png`, pics.crop);
  await ctx.close();
  const { before, after, big, ...line } = best;
  void before; void after; void big;
  return { case: tag, ...line, errors };
}

const vite = await startVite();
const browser = await chromium.launch();
let bad = 0;
try {
  for (const c of CASES) {
    if (ONLY && !ONLY.includes(`${c.id}-${c.orient.id}`)) continue;
    const r = await one(browser, c);
    if (r.error) { bad++; console.log(`${r.id}-${r.orient.id}: ERROR ${r.error}`); continue; }
    const f = (v) => v.toFixed(3);
    console.log(`${r.case}: spot ${r.spot} (x ${r.at.x}), canvas ${r.W}x${r.H}, zoom ${f(r.zoom)}, wide ${f(r.wide ?? 1)}; glows drawn ${r.glows}, from a smaller copy ${r.smaller}; drawn shrunk over 2.5x OLD ${r.shrunkOld}, NEW ${r.shrunkNew}; over the glow areas (${r.area.pixels} px): mean channel difference ${f(r.area.mean)} of 255, max ${r.area.max}, pixels that differ ${r.area.differ}; whole frame: mean ${f(r.frame.mean)}, max ${r.frame.max}; control (the new frame drawn twice): max ${r.control.max}, pixels that differ ${r.control.differ}${r.errors.length ? `; page errors ${r.errors.length}` : ''}`);
    if (!r.sameDraws || r.control.differ) bad++;
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* gone */ }
}
console.log(bad ? `FAIL: ${bad} case(s) could not be compared` : `DONE: ${CASES.filter((c) => !ONLY || ONLY.includes(`${c.id}-${c.orient.id}`)).length} cases compared`);
process.exit(bad ? 1 : 0);
