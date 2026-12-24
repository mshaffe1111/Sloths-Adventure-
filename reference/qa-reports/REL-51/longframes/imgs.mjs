/**
 * THE PAIR WALK (REL-52, 12-22): what a frame costs, several builds and stages in one browser, stepped by hand IN TURNS (blocks of 12 frames,
 * the order turned each block), so the machine's drift falls on all of them alike.
 *   node tools/perf/pairwalk.mjs <out.json> <upright|sideways> <throttle> <max frames> <name=port:stage> ...
 * REL-52's own runs, a dev server for each build (5302 live main, 5301 the candidate), nothing else on the machine but the other way up:
 *   node tools/perf/pairwalk.mjs out/4-9-upright.json upright 1 9999 live=5302:4-9 m2=5301:4-9 m2of43=5301:4-3
 * THE ROAD: layout 1 (__play(id, 1)) on a fresh save, from where he starts to 500 px short of the exit, 9.5 px a frame (285 a second, his run), on the floor nearest the
 * height he is at; where the floor steps he is taken up or down 30 px a frame. (A stage longer than max frames is walked faster: give 9999. A
 * stage taller than it is wide is walked ledge to ledge, upward.) On a turning tower he moves along the ledges, so it turns nearly all the time.
 * A FRAME: the engine's own update and render, closed by a 1 px readback so the drawing it queued is paid for inside it. Quality is held at 0 on
 * every side before every frame, the drawn size is kept with every frame, and sides drawn at different sizes are REFUSED (exit 3).
 * A software renderer: read one side against another, never the ms alone. Compare a stage twice with itself to tell its own slow frames (the
 * same place both times) from the machine's.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, how, thr, lim, wins, ...who] = process.argv.slice(2), max = 9999, BLOCK = 12, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch();
const pages = await Promise.all(who.map(async (w) => {
  const [name, at] = w.split('='), [port, id] = at.split(':');
  const ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
  p.on('pageerror', (e) => { if (!/AudioParam/.test(e.message)) console.log(name, 'PAGEERROR', e.message.slice(0, 160)); });
  await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
  for (let i = 0; i < 600 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
  let ok = false;
  for (let k = 0; k < 10 && !ok; k++) { await p.evaluate((s) => window.__play(s, 1), id).catch(() => {}); await sleep(3500); ok = await p.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false); }
  if (!ok) { console.log(name, 'NOT BUILT'); process.exit(2); }
  await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 25000 }).catch(() => {});
  await sleep(1500);
  const info = await p.evaluate((n) => {
    const e = window.__engine(); window.requestAnimationFrame = () => 0; e.isPaused = false;
    const W = e.currentStage.config.levelWidth, H = e.currentStage.config.levelHeight, solid = e.platforms.filter((q) => q.type === 'solid' && q.width > 60);
    const floorAt = (x, y) => solid.filter((q) => q.x <= x && q.x + q.width >= x).sort((a, c) => Math.abs(a.y - y) - Math.abs(c.y - y))[0]?.y ?? y;
    const path = []; let x = e.player.x, y = e.player.y; const tall = H > W, end = Math.min(W - 700, (e.currentStage.exitTotemX ?? W) - 500);
    if (tall) { // up it, ledge by ledge
      const l = e.platforms.filter((q) => q.width > 40 && q.y < e.player.y + 60).sort((a, c) => c.y - a.y).map((q) => [q.x + q.width / 2, q.y]);
      let len = 0; { let a = x, c = y; for (const [u, v] of l) { len += Math.hypot(u - a, v - c); a = u; c = v; } }
      const sp = Math.max(9.5, len / n);
      for (const [u, v] of l) { const d = Math.hypot(u - x, v - y), k = Math.max(1, Math.round(d / sp)); for (let i = 1; i <= k; i++) path.push([x + (u - x) * i / k, y + (v - y) * i / k]); x = u; y = v; }
    } else { const sp = Math.max(9.5, (end - x) / n); for (; x < end; x += sp) { const f = floorAt(x, y); y += Math.max(-30, Math.min(30, f - y)); path.push([x, y]); } }
    const quiet = () => { if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); } };
    const last = new Map(), D0 = CanvasRenderingContext2D.prototype.drawImage; window.__back = {};
    CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) { if (im instanceof HTMLImageElement) { const f = window.__fr ?? -1, l = last.get(im); if (l === undefined || f - l > 60) (window.__back[f] ??= []).push([im.src.split('/').pop().split('?')[0], im.naturalWidth, im.naturalHeight, l === undefined ? 'never drawn before in the walk' : `last drawn ${f - l} frames before`]); last.set(im, f); } return D0.call(this, im, ...a); };
    const use = new Map(), D1 = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) { let u = use.get(im); const f = window.__fr ?? -1; if (!u) use.set(im, (u = { f: 0, a: f, z: -9999, g: 0 })); if (u.z !== f) { u.f++; if (u.z > -9999 && f - u.z > u.g) u.g = f - u.z; u.z = f; } return D1.call(this, im, ...a); };
    window.__use = () => [...use].map(([im, u]) => { const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; return { k: im instanceof HTMLImageElement ? 'img' : im instanceof ImageBitmap ? 'bitmap' : 'canvas', n: im instanceof HTMLImageElement ? im.src.split('/').pop().split('?')[0] : '', w, h, mb: w * h * 4 / 1e6, ...u }; });
    window.__pathx = (k) => path[k]?.[0]; window.__pair = (from, k) => { const r = []; for (let i = from; i < Math.min(path.length, from + k); i++) {
      if (e.lives < 9) e.lives = 9; const [px, py] = path[i], vx = i ? (px - path[i - 1][0]) * 30 : 0;
      Object.assign(e.player, { x: px, y: py, vx, vy: 0, grounded: true, climbing: false, hanging: false }); quiet();
      window.__fr = i; performance.mark('zz' + i); const t = performance.now(); e.update(1 / 30); Object.assign(e.player, { x: px, y: py }); const u = performance.now();
      e.render(); e.ctx.getImageData(0, 0, 1, 1); const z = performance.now(); performance.mark('zzend' + i); r.push([+(z - t).toFixed(2), +(z - u).toFixed(2), Math.round(px), Math.round(py), `${e.ctx.canvas.width}x${e.ctx.canvas.height}@q${e.quality}`]); } return r; };
    // settle: the first pictures of a stage are not the walk's
    for (let i = 0; i < 45; i++) window.__pair(0, 1);
    return { frames: path.length, W, H, tall, canvas: [e.ctx.canvas.width, e.ctx.canvas.height] };
  }, +max);
  if (+thr > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
  return { name, id, p, info, r: [] };
}));
// imgs.mjs: every plain <img> the walk draws, its unpacked MB, how many frames it is drawn in, the first and the last; and every ImageBitmap and canvas drawn, the same (pairwalk.mjs's walk, one page, no trace)
const q = pages[0]; for (let i = 0; i < q.info.frames; i += 120) await q.p.evaluate(([a, c]) => { window.__pair(a, c); }, [i, 120]);
const r = await q.p.evaluate(() => window.__use()); await b.close(); fs.writeFileSync(out, JSON.stringify(r));
for (const k of ['img', 'bitmap', 'canvas']) { const l = r.filter((x) => x.k === k).sort((a, c) => c.mb - a.mb); console.log(`${q.id} ${how} ${k}: ${l.length} drawn, ${l.reduce((a, x) => a + x.mb, 0).toFixed(0)} MB`); if (k !== 'canvas') for (const x of l.slice(0, 40)) console.log(`   ${x.mb.toFixed(1).padStart(5)} MB ${x.n} ${x.w}x${x.h} in ${x.f} of ${q.info.frames} frames, ${x.a} to ${x.z}, longest gap ${x.g}`); }
