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
    window.__pathx = (k) => path[k]?.[0]; window.__pair = (from, k) => { const r = []; for (let i = from; i < Math.min(path.length, from + k); i++) {
      if (e.lives < 9) e.lives = 9; const [px, py] = path[i], vx = i ? (px - path[i - 1][0]) * 30 : 0;
      Object.assign(e.player, { x: px, y: py, vx, vy: 0, grounded: true, climbing: false, hanging: false }); quiet();
      performance.mark('zz' + i); const t = performance.now(); e.update(1 / 30); Object.assign(e.player, { x: px, y: py }); const u = performance.now();
      e.render(); e.ctx.getImageData(0, 0, 1, 1); const z = performance.now(); performance.mark('zzend' + i); r.push([+(z - t).toFixed(2), +(z - u).toFixed(2), Math.round(px), Math.round(py), `${e.ctx.canvas.width}x${e.ctx.canvas.height}@q${e.quality}`]); } return r; };
    // settle: the first pictures of a stage are not the walk's
    for (let i = 0; i < 45; i++) window.__pair(0, 1);
    return { frames: path.length, W, H, tall, canvas: [e.ctx.canvas.width, e.ctx.canvas.height] };
  }, +max);
  if (+thr > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
  return { name, id, p, info, r: [] };
}));
// frametrace.mjs: pairwalk.mjs's own walk in turns, all its pages; Chrome's own trace of the LAST page named, over the x windows given (a-b,c-d): every long frame in them, and what the browser itself did in it (decodes, rasters, collections)
const T = pages.at(-1), W = wins.split(',').map((w) => w.split('-').map(Number)), bs = await b.newBrowserCDPSession(); let ev = []; bs.on('Tracing.dataCollected', (m) => ev.push(...m.value));
const startT = () => bs.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink.user_timing', 'cc', 'cc.debug', 'skia', 'blink', 'v8', 'disabled-by-default-cc.debug'], excludedCategories: ['*'] } });
const stopT = async () => { const d = new Promise((r) => bs.once('Tracing.tracingComplete', r)); await bs.send('Tracing.end'); await d; };
const n = Math.max(...pages.map((q) => q.info.frames)); let on = false; const xs = []; const seen = [];
const report = (rows, from) => { const M = {}; for (const e of ev) if (e.name?.startsWith?.('zz') && e.cat?.includes('user_timing')) M[e.name] = e; const pid = Object.values(M)[0]?.pid;
  rows.forEach((r, k) => { const a = M['zz' + (from + k)], z = M['zzend' + (from + k)]; if (r[0] < +lim || !a || !z) return; const inn = ev.filter((e) => e.ph === 'X' && e.pid === a.pid && e.ts >= a.ts - 200 && e.ts + e.dur <= z.ts + 200 && e.dur > 1500).sort((p, q) => q.dur - p.dur);
    console.log(`\n== frame ${from + k} x ${r[2]} y ${r[3]}: ${r[0]} ms (render ${r[1]})`); const sum = {}; for (const e of ev.filter((e) => e.ph === 'X' && e.pid === a.pid && e.ts >= a.ts && e.ts <= z.ts)) { sum[e.name] ??= [0, 0]; sum[e.name][0] += e.dur / 1000; sum[e.name][1]++; }
    console.log('   sums:', Object.entries(sum).sort((p, q) => q[1][0] - p[1][0]).slice(0, 14).map(([nm, [ms, c]]) => `${nm} ${ms.toFixed(1)}/${c}`).join(' | '));
    for (const e of inn.slice(0, 14)) console.log(`   ${(e.dur / 1000).toFixed(1).padStart(6)} ms ${e.name} [${e.tid === a.tid ? 'main' : e.tid}] ${JSON.stringify(e.args).slice(0, 260)}`); }); };
for (let i = 0, t = 0; i < n; i += BLOCK, t++) {
  const row0 = T.r.length; const px = i < T.info.frames ? await T.p.evaluate((k) => window.__pathx?.(k) ?? 0, i) : 0; const inW = W.some(([a, c]) => px >= a && px <= c);
  for (let k = 0; k < pages.length; k++) { const q = pages[(k + t) % pages.length]; if (i >= q.info.frames) continue; const tr = q === T && inW; if (tr) { ev = []; await startT(); } const rows = await q.p.evaluate(([a, c]) => window.__pair(a, c), [i, BLOCK]); q.r.push(...rows); if (tr) { await stopT(); report(rows, i); } } }
const at = (a, f) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * f))];
for (const q of pages) { const m = q.r.map((x) => x[0]); console.log(`${how} ${q.name} ${q.id} x${thr}: middle ${at(m, 0.5)} p95 ${at(m, 0.95)} worst ${Math.max(...m)} | over ${lim}: ` + q.r.filter((x) => x[0] > +lim).map((x) => `x${x[2]} ${x[0]}`).join('; ')); }
fs.writeFileSync(out, JSON.stringify(pages.map((q) => ({ name: q.name, id: q.id, r: q.r })))); await b.close();
