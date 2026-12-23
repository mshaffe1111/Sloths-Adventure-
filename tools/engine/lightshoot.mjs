/**
 * Stills of THE LIGHT OF WORLD 5 BY HIS X (ENG-LIGHT) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node tools/engine/lightshoot.mjs <out dir> <toy id>=<mode>[;<toy id>=<mode>...] [port]
 *   (LIGHTSHOOT_SERVED=1: a dev server is already up on that port; two shooters may share it)
 *   steps:<x>:<pair>   one place (he stands at x), the light set by hand to six steps of the passage from stop <pair> to the next
 *   at:<x>,<x>@<y>,... he is set down at each x (on the highest floor there, or at y) and the light is the one that x has
 *   contrast:<x>,...  how clearly he, a spider, the bark's top, the soft bed and the cup stand off the picture there: each is drawn and not
 *                      drawn in the same frame, and the colour step (CIELAB delta E, median) across its edge is read, with its own lightness
 *                      A reading under FLOOR fails the run (exit 1)
 *   gap:<x>@<x2>,...   the same colour step for him alone over a gap: from standing at x he is put at x2, 60 and then 130 px under that lip, the
 *                      gap's mist behind him
 *   walk               he walks the toy from its spawn, a still every 400 px, with the time each frame's draw took
 * LIGHTSHOOT_MIST=off: the mist in the gaps left out, for a before.
 * A line a shot: his place, the light, the backdrops held. Both shapes run at once.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, jobsArg, portArg] = process.argv.slice(2);
const jobs = jobsArg.split(';').map((j) => j.split('='));
const port = Number(portArg || 5490);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const served = !!process.env.LIGHTSHOOT_SERVED;
// (its own cache folder: two runs over one node_modules, a worktree's link to it included, spoiled each other's and a page never opened)
const { createServer } = await import('vite');
const vite = served ? null : await (await createServer({ root, cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'lightshoot-')), logLevel: 'error', server: { port, host: '127.0.0.1', strictPort: true } })).listen();
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
/** the least colour step (delta E, median) each may have against the picture behind it, in every mood and both shapes: set from the 12-22
 *  readings (reference/qa-reports/ENG-LIGHT/logs), under the lowest of them; before the sun went behind him he read 16.9 upright in the gold */
const FLOOR = { pokey: 18, spider: 21, soft: 22, pad: 23, bark: 17 };
let shots = 0;

/** (in the page) one frame drawn with and without each thing: its pixels are the ones that changed */
function readContrast(himOnly) {
  const e = window.__engine(), w5 = e.w5.w5, p = e.player;
  const cv = document.querySelector('canvas[data-game]') ?? [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  const W = cv.width, H = cv.height, t2 = document.createElement('canvas');
  t2.width = W; t2.height = H;
  const c2 = t2.getContext('2d', { willReadFrequently: true });
  const grab = () => { e.render(); c2.drawImage(cv, 0, 0); return c2.getImageData(0, 0, W, H).data; };
  const lab = (d, i) => {
    const f = (v) => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; };
    const r = f(d[i]), g = f(d[i + 1]), b = f(d[i + 2]), q = (v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
    const X = q((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), Y = q(0.2126 * r + 0.7152 * g + 0.0722 * b), Z = q((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089);
    return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
  };
  const med = (a) => (a.sort((x, y) => x - y), a.length ? +a[a.length >> 1].toFixed(1) : null);
  const base = grab();
  // (the thing's pixels against the picture that was behind those same pixels, and its own lightness)
  const kk = W / e.camera.viewportWidth;
  const step = (without, b0) => {
    // (only inside the thing's own box, world px: a petal drifting elsewhere is not it)
    const [x0, x1, y0, y1] = [(b0[0] - e.camera.x) * kk, (b0[1] - e.camera.x) * kk, (b0[2] - e.camera.y) * kk, (b0[3] - e.camera.y) * kk];
    const de = [], L = [];
    for (let i = 0; i < base.length; i += 4 * 3) {
      const px = (i / 4) % W, py = Math.floor(i / 4 / W);
      if (px < x0 || px > x1 || py < y0 || py > y1) continue;
      if (Math.abs(base[i] - without[i]) + Math.abs(base[i + 1] - without[i + 1]) + Math.abs(base[i + 2] - without[i + 2]) < 24) continue;
      const a = lab(base, i), b = lab(without, i);
      de.push(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); L.push(a[0]);
    }
    return { dE: med(de), L: med(L), px: de.length * 3 };
  };
  const out = {};
  // (in the air his arms are spread and his soft glow fills most of that box: there, his body alone)
  const y0 = p.y, box = himOnly ? [p.x - 18, p.x + 18, p.y - 72, p.y - 12] : [p.x - 50, p.x + 50, p.y - 95, p.y - 2]; p.y -= 3000; out.pokey = step(grab(), box); p.y = y0;
  if (himOnly) return out;
  for (const k of ['beds', 'props']) if (w5[k]?.length) {
    // (the nearest one)
    w5[k].sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
    const was = w5[k], q = was[0]; w5[k] = []; const r = step(grab(), k === 'beds' ? [q.x - 110, q.x + 110, q.y - q.up, q.y] : [q.x - 35, q.x + 35, q.y - 40, q.y]); w5[k] = was; if (r.px > 200) out[k === 'beds' ? 'soft' : 'pad'] = r; }
  // (the bark's top: the moss line against the picture just over it)
  const k = W / e.camera.viewportWidth, pl = e.platforms.filter((q) => q.type === 'solid' && !q.soft && !q.broken && p.x >= q.x && p.x <= q.x + q.width).sort((a, b) => Math.abs(a.y - p.y) - Math.abs(b.y - p.y))[0];
  const fy = Math.round((pl.y - e.camera.y) * k), de = [];
  for (let x = Math.max(4, Math.round((pl.x - e.camera.x) * k)); x < Math.min(W, (pl.x + pl.width - e.camera.x) * k); x += 5) { const up = (Math.max(0, fy - Math.round(26 * k)) * W + x) * 4, on = (Math.min(H - 1, fy + Math.round(5 * k)) * W + x) * 4; const a = lab(base, on), b = lab(base, up); de.push(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
  out.bark = { dE: med(de) };
  // (a spider set down beside him for this one reading, then taken away)
  const foe = { ...(e.enemies[0] ?? {}), id: 99999, type: 'spider', x: p.x + 150, y: p.y - 12, vx: 0, vy: 0, width: 34, height: 22, hp: 1, maxHp: 1, facing: -1, patrolMinX: p.x, patrolMaxX: p.x + 300, attackCooldown: 1, telegraphTimer: 0, isAttacking: false, animTimer: 0, hitFlashTimer: 0, defeated: false, koTimer: 0, behaviorTimer: 0 };
  e.enemies.push(foe); const withFoe = grab(); e.enemies.pop();
  const foeDe = [], foeL = [];
  for (let i = 0; i < base.length; i += 12) if (Math.abs(base[i] - withFoe[i]) + Math.abs(base[i + 1] - withFoe[i + 1]) + Math.abs(base[i + 2] - withFoe[i + 2]) >= 24) { const a = lab(withFoe, i), b = lab(base, i); foeDe.push(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); foeL.push(a[0]); }
  out.spider = { dE: med(foeDe), L: med(foeL), px: foeDe.length * 3 };
  return out;
}

// (a page that never answers ends the run, named, instead of hanging it)
const LIMIT = Number(process.env.LIGHTSHOOT_LIMIT_S || 240);
setTimeout(() => { console.log(`shots ${shots}`); console.log(`page errors: no answer in ${LIMIT} s`); browser.close().finally(() => process.exit(1)); }, LIMIT * 1000).unref();
async function run(orient) {
  const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${orient.id} console: ${m.text().slice(0, 300)}`); });
  const T0 = Date.UTC(2026, 11, 22, 15);
  await page.clock.install({ time: T0 });
  await page.clock.pauseAt(T0 + 1000);
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
    await page.clock.runFor(200);
    if (await page.evaluate(() => typeof window.__play === 'function')) break;
    await sleep(500);
  }
  for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(100); }
  const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(5); } };
  // (the game runs, undrawn: only the last stretch before a still is drawn, long enough for a backdrop's own passage to finish)
  // (a set that comes in in play is fitted in slices as frames are drawn, about 1.5 s of them, and its passage takes 50 more)
  const DRAWN = 4500;
  const quiet = async (ms) => {
    if (ms > DRAWN) {
      await page.evaluate(() => { window.__engine().render = () => {}; });
      for (let t = 0; t < ms - DRAWN; t += 500) await page.clock.runFor(Math.min(500, ms - DRAWN - t));
      await page.evaluate(() => { delete window.__engine().render; });
    }
    await step(Math.min(ms, DRAWN));
  };
  if (process.env.LIGHTSHOOT_MIST === 'off') await page.evaluate(async () => { (await import('/src/game/w5GapMist.ts')).GAP_MIST.a = 0; });
  let toy = '';
  const floorAt = (x) => page.evaluate((x) => Math.min(...window.__engine().platforms.filter((q) => q.type === 'solid' && !q.broken && x >= q.x && x <= q.x + q.width).map((q) => q.y)), x);
  const stand = async (x, settle, up) => {
    const y = up ?? (await floorAt(x));
    await page.evaluate(([x, y]) => { const e = window.__engine(); Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; }, [x, y]);
    await quiet(settle);
  };
  const shot = async (name) => {
    const file = path.join(outDir, `${name}-${orient.id}.png`);
    await page.screenshot({ path: file });
    shots++;
    const st = await page.evaluate(async () => {
      const e = window.__engine(), l = e.w5.lightView, S = await import('/src/game/scenery.ts'), P = await import('/src/game/paintedBackdrops.ts');
      return { x: Math.round(e.player.x), light: l && l.a && { a: l.a, b: l.b, k: +l.k.toFixed(3) }, back: S.lightBackdropNow(), sets: P.decodedSets(), quality: e.quality };
    });
    console.log('shot', path.basename(file), JSON.stringify(st));
  };
  for (const [id, mode] of jobs) {
    toy = id;
    for (let tries = 0; tries < 3; tries++) {
      await page.evaluate((id) => window.__play(id), toy);
      for (let i = 0; i < 40 && !(await page.evaluate((id) => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return e?.currentStage.config.id === id && e.gameTime > 0.2; }, toy)); i++) { await page.clock.runFor(250); await sleep(150); }
      if (await page.evaluate(() => typeof window.__engine === 'function' && !!window.__engine())) break;
    }
    const got = await page.evaluate(() => window.__engine()?.currentStage.config.id);
    if (got !== toy) throw new Error(`no toy ${toy} (${got})`);
    await quiet(5500);
    const [kind, a, b] = mode.split(':');
    if (kind === 'steps') {
      const x = Number(a), pair = Number(b || 0);
      await stand(x, 1500);
      for (let i = 0; i < 6; i++) {
        await page.evaluate(async ([pair, k]) => {
          const R = await import('/src/game/w5LightRow.ts');
          const e = window.__engine(), row = e.currentStage.proto.w5.light;
          Object.defineProperty(e.w5, 'lightView', { configurable: true, get: () => ({ ...R.lightMix(row, pair + k), s: pair + k, pair }) });
        }, [pair, i / 5]);
        await step(i ? 1500 : 3500);
        await shot(`${toy}-x${x}-step${i}of5`);
      }
    } else if (kind === 'at') {
      for (const [x, y] of a.split(',').map((q) => q.split('@').map(Number))) { await stand(x, 4500, y); await shot(`${toy}-at${String(x).padStart(5, '0')}`); }
    } else if (kind === 'contrast') {
      for (const [x, y] of a.split(',').map((q) => q.split('@').map(Number))) {
        await stand(x, 4500, y);
        const r = await page.evaluate(readContrast);
        console.log('contrast', toy, orient.id, x, JSON.stringify(r));
        for (const [k, v] of Object.entries(r)) if (v.dE !== null && v.dE < FLOOR[k]) errors.push(`${toy} ${orient.id} x ${x}: ${k} reads ${v.dE}, under ${FLOOR[k]}`);
      }
    } else if (kind === 'gap') {
      for (const [x, x2] of a.split(',').map((q) => q.split('@').map(Number))) {
        await stand(x, 4500);
        const lip = await floorAt(x);
        for (const under of [60, 130]) {
          await page.evaluate(([x, y]) => { Object.assign(window.__engine().player, { x, y, grounded: false }); }, [x2, lip + under]);
          const r = await page.evaluate(readContrast, true);
          console.log('contrast', toy, orient.id, `over the gap at ${x2}, ${under} under the lip`, JSON.stringify(r));
          if (!(r.pokey.dE >= FLOOR.pokey)) errors.push(`${toy} ${orient.id} gap ${x2}, ${under} under: pokey reads ${r.pokey.dE}, under ${FLOOR.pokey}`);
          if (process.env.LIGHTSHOOT_GAP_STILLS) { await page.evaluate(() => window.__engine().render()); await page.screenshot({ path: path.join(outDir, `${toy}-gap${x2}-${under}-${orient.id}.png`) }); }
        }
      }
    } else if (kind === 'walk') {
      await page.keyboard.down('ArrowRight');
      let next = 400;
      for (let i = 0; i < 900; i++) {
        await step(100);
        const x = await page.evaluate(() => window.__engine().player.x);
        if (x >= next) { await shot(`${toy}-walk${String(next).padStart(4, '0')}`); next += 400; }
        if (i % 9 === 8) await page.keyboard.press('ArrowUp');
        if (x > (await page.evaluate(() => window.__engine().currentStage.exitTotemX)) - 200) break;
      }
      await page.keyboard.up('ArrowRight');
    }
  }
  await ctx.close();
}
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 180000 }).catch(() => {});
  for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
    if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break;
    await sleep(500);
  }
  await page.close();
  const done = await Promise.allSettled([{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].map(run));
  for (const d of done) if (d.status === 'rejected') errors.push(String(d.reason).slice(0, 400));
} finally {
  await browser.close();
  await vite?.close().catch(() => {});
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
