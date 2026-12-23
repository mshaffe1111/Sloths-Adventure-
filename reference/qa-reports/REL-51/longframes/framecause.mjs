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
const [out, how, thr, lim, ...who] = process.argv.slice(2), max = 9999, BLOCK = 12, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
    window.__marks = []; const dI = CanvasRenderingContext2D.prototype.drawImage; const seen = new WeakSet();
    // (the first time a picture is drawn: it is decoded in that very call)
    CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) { if (typeof im !== 'object' || seen.has(im)) return dI.call(this, im, ...a); seen.add(im); const t = performance.now(); dI.call(this, im, ...a); const ms = performance.now() - t; if (window.__f !== undefined) window.__marks.push([window.__f, im instanceof HTMLImageElement ? im.src.slice(-60) : `canvas ${im.width}x${im.height}`, +ms.toFixed(1), im.naturalWidth || im.width, im.naturalHeight || im.height]); };
    window.__pair = (from, k) => { const r = []; for (let i = from; i < Math.min(path.length, from + k); i++) {
      if (e.lives < 9) e.lives = 9; window.__f = i; const [px, py] = path[i], vx = i ? (px - path[i - 1][0]) * 30 : 0;
      Object.assign(e.player, { x: px, y: py, vx, vy: 0, grounded: true, climbing: false, hanging: false }); quiet();
      const t = performance.now(); e.update(1 / 30); Object.assign(e.player, { x: px, y: py }); const u = performance.now();
      const zzFrame = () => { e.render(); e.ctx.getImageData(0, 0, 1, 1); }; zzFrame(); const z = performance.now(); r.push([+(z - t).toFixed(2), +(z - u).toFixed(2), Math.round(px), Math.round(py), `${e.ctx.canvas.width}x${e.ctx.canvas.height}@q${e.quality}`]); } return r; };
    // settle: the first pictures of a stage are not the walk's
    for (let i = 0; i < 45; i++) window.__pair(0, 1);
    return { frames: path.length, W, H, tall, canvas: [e.ctx.canvas.width, e.ctx.canvas.height] };
  }, +max);
  if (+thr > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
  return { name, id, p, cdp, info, r: [] };
}));
// framecause.mjs: the walk of pairwalk.mjs, the CPU profile on, cut frame by frame by zzFrame; for each frame over <lim> ms: its place, its time by function (inclusive, a tree), and every picture drawn for the first time in it
const q = pages[0]; console.log(q.name, q.id, how, JSON.stringify(q.info)); const cdp = q.cdp;
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
const at = (a, f) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * f))];
const long = []; let done = 0;
for (let i = 0; i < q.info.frames; i += 60) {
  await cdp.send('Profiler.start'); const rows = await q.p.evaluate(([a, c]) => window.__pair(a, c), [i, 60]); const { profile } = await cdp.send('Profiler.stop'); q.r.push(...rows);
  if (!rows.some((r) => r[0] > +lim)) continue;
  const by = new Map(profile.nodes.map((n) => [n.id, n])), up = new Map(); for (const n of profile.nodes) for (const c of n.children || []) up.set(c, n.id);
  const name = (id) => { const f = by.get(id).callFrame; return `${f.functionName || '(anon)'} ${(f.url || '').replace(/^.*\/src\//, '').replace(/\?.*$/, '')}${f.url ? ':' + (f.lineNumber + 1) : ''}`; };
  const chain = (id) => { const c = []; for (let k = id; k !== undefined; k = up.get(k)) c.unshift(name(k)); return c; };
  const segs = []; let cur = null; const cc = new Map();
  for (let k = 0; k < profile.samples.length; k++) { const id = profile.samples[k], dt = (profile.timeDeltas[k + 1] || 0) / 1000; let c = cc.get(id); if (!c) cc.set(id, (c = chain(id))); const z = c.findIndex((x) => x.startsWith('zzFrame'));
    if (z >= 0) { if (!cur) segs.push((cur = { ms: 0, t: {} })); cur.ms += dt; let p = ''; for (const x of c.slice(z + 1, z + 14)) { p += '>' + x; cur.t[p] = (cur.t[p] || 0) + dt; } } else if (cur && /garbage|program/.test(c.at(-1))) { cur.ms += dt; const g = '>' + c.at(-1); cur.t[g] = (cur.t[g] || 0) + dt; } else cur = null; }
  const slow = rows.map((r, k) => ({ i: i + k, r })).filter((x) => x.r[0] > +lim).sort((a, b) => b.r[1] - a.r[1]), sg = [...segs].sort((a, b) => b.ms - a.ms);
  slow.forEach((x, k) => { x.seg = sg[k]; long.push(x); });
}
const marks = await q.p.evaluate(() => window.__marks), m = q.r.map((r) => r[0]);
console.log(`${how} ${q.id} x${thr}: middle ${at(m, 0.5)} p95 ${at(m, 0.95)} worst ${Math.max(...m)} over ${lim}: ${long.length}`);
for (const x of long.sort((a, b) => a.i - b.i)) { console.log(`\n== frame ${x.i} x ${x.r[2]} y ${x.r[3]}: ${x.r[0]} ms (render ${x.r[1]}; the profile's ${x.seg?.ms.toFixed(1)})`);
  console.log('   first drawn in it:', marks.filter((k) => k[0] === x.i).sort((a, b) => b[2] - a[2]).slice(0, 8).map((k) => `${k[1]} (${k[3]}x${k[4]}) ${k[2]} ms`).join(' | ') || 'nothing');
  if (x.seg) for (const [p, v] of Object.entries(x.seg.t).filter(([, v]) => v > Math.max(3, x.seg.ms * 0.06)).sort((a, b) => (a[0] < b[0] ? -1 : 1))) { const d = p.split('>').length - 2; console.log('  ' + v.toFixed(1).padStart(6) + ' ' + '  '.repeat(d) + p.split('>').at(-1)); } }
fs.writeFileSync(out, JSON.stringify({ r: q.r, marks, long })); await b.close();
