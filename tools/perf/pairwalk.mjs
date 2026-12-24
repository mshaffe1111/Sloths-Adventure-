/**
 * THE PAIR WALK (REL-52, 12-22): what a frame costs, several builds and stages side by side, stepped by hand IN TURNS (blocks of 12 frames,
 * the order turned each block), so the machine's drift falls on all of them alike.
 *   node tools/perf/pairwalk.mjs <out.json> <upright|sideways> <throttle> <max frames> <name=port:stage> ...
 * REL-52's own runs, a dev server for each build (5302 live main, 5301 the candidate), nothing else on the machine but the other way up:
 *   node tools/perf/pairwalk.mjs out/4-9-upright.json upright 1 9999 live=5302:4-9 m2=5301:4-9 m2of43=5301:4-3
 * THE ROAD: layout 1 (__play(id, 1)) on a fresh save, from where he starts to 500 px short of the exit, 9.5 px a frame (285 a second, his run), on the floor nearest the
 * height he is at; where the floor steps he is taken up or down 30 px a frame. (A stage longer than max frames is walked faster: give 9999. A
 * stage taller than 0.6 of its width is walked ledge to ledge, upward: along the floors 5-9, 7,030 x 5,076, was left after 646 frames.) On a turning tower he moves along the ledges, so it turns nearly all the time.
 * A FRAME: the engine's own update and render, closed by a 1 px readback so the drawing it queued is paid for inside it. Quality is held at 0 on
 * every side before every frame, the drawn size is kept with every frame, and sides drawn at different sizes are REFUSED (exit 3).
 * EACH SIDE HAS ITS OWN BROWSER (REL-51, 12-22). In one browser the sides share one store of unpacked pictures (512 MB in all): three games
 * overfilled it, Chrome dropped sheets and unpacked them again in the frame that drew them, and 5-1 showed 100 to 206 ms frames at the same
 * places every walk (Flicker's sheet at x 24,526) that no walk with one page open has. A phone plays one page.
 * A SHORTER WALK GOES ROUND AGAIN until the longest is done (REL-51, 12-23): left standing, it gave the longest one's last part the machine to
 * itself, and 5-7 (10,001 frames beside 4-3's 2,106) read 1.23x where the part they shared read 1.38x.
 * PUT BACK (ENG-W6LEAF, 12-23): he is set down by hand, so in deep or gray water, on thorns, he may lose a heart and be put back at a flag. The view cuts there, all of that place is
 * painted in one frame, and the next frames look at the wrong place: 6-7 showed 85 to 168 ms frames that no player meets on his way. Such frames, from the cut till a second after he is in
 * the view again, are counted and left out, with where it was; a stage with many of them is not measured there: walk that stretch another way.
 * A software renderer: read one side against another, never the ms alone. Compare a stage twice with itself to tell its own slow frames (the
 * same place both times) from the machine's.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, how, thr, max, ...who] = process.argv.slice(2), BLOCK = 12, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browsers = [];
const pages = await Promise.all(who.map(async (w) => {
  const b = await chromium.launch(); browsers.push(b);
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
    const path = []; let x = e.player.x, y = e.player.y; const tall = H > W * 0.6, end = Math.min(W - 700, (e.currentStage.exitTotemX ?? W) - 500);
    if (tall) { // up it, ledge by ledge
      const l = e.platforms.filter((q) => q.width > 40 && q.y < e.player.y + 60).sort((a, c) => c.y - a.y).map((q) => [q.x + q.width / 2, q.y]);
      let len = 0; { let a = x, c = y; for (const [u, v] of l) { len += Math.hypot(u - a, v - c); a = u; c = v; } }
      const sp = Math.max(9.5, len / n);
      for (const [u, v] of l) { const d = Math.hypot(u - x, v - y), k = Math.max(1, Math.round(d / sp)); for (let i = 1; i <= k; i++) path.push([x + (u - x) * i / k, y + (v - y) * i / k]); x = u; y = v; }
    } else { const sp = Math.max(9.5, (end - x) / n); for (; x < end; x += sp) { const f = floorAt(x, y); y += Math.max(-30, Math.min(30, f - y)); path.push([x, y]); } }
    const quiet = () => { if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); } };
    window.__pair = (from, k) => { const r = []; for (let i = from; i < Math.min(path.length, from + k); i++) {
      if (e.lives < 9) e.lives = 9; const [px, py] = path[i], vx = i ? (px - path[i - 1][0]) * 30 : 0;
      Object.assign(e.player, { x: px, y: py, vx, vy: 0, grounded: true, climbing: false, hanging: false }); quiet();
      const t = performance.now(); e.update(1 / 30); const back = Math.hypot(e.player.x - px, e.player.y - py) > 160; Object.assign(e.player, { x: px, y: py }); const u = performance.now();
      e.render(); e.ctx.getImageData(0, 0, 1, 1); const z = performance.now(); r.push([+(z - t).toFixed(2), +(z - u).toFixed(2), Math.round(px), Math.round(py), `${e.ctx.canvas.width}x${e.ctx.canvas.height}@q${e.quality}`, back ? 2 : px < e.camera.x - 40 || px > e.camera.x + e.camera.viewportWidth + 40 ? 1 : 0]); } return r; };
    // settle: the first pictures of a stage are not the walk's
    for (let i = 0; i < 45; i++) window.__pair(0, 1);
    return { frames: path.length, W, H, tall, canvas: [e.ctx.canvas.width, e.ctx.canvas.height] };
  }, +max);
  if (+thr > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
  return { name, id, p, info, r: [] };
}));
for (const q of pages) console.log(q.name, q.id, how, JSON.stringify(q.info));
const n = Math.max(...pages.map((q) => q.info.frames));
for (let i = 0, t = 0; i < n; i += BLOCK, t++) for (let k = 0; k < pages.length; k++) { const q = pages[(k + t) % pages.length]; const lap = Math.floor(q.info.frames / BLOCK) * BLOCK || q.info.frames, j = i % lap; if (i && !j) await q.p.evaluate(() => { for (let g = 0; g < 45; g++) window.__pair(0, 1); }); q.r.push(...await q.p.evaluate(([a, c]) => window.__pair(a, c), [j, BLOCK])); }
const at = (a, f) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * f))];
const sizes = pages.map((q) => [...new Set(q.r.map((x) => x[4]))]);
if (new Set(sizes.flat()).size !== 1) { console.log(`${how} REFUSED: drawn at different sizes: ${pages.map((q, i) => `${q.name} ${sizes[i].join(' ')}`).join('; ')}`); process.exitCode = 3; }
// (the second after it too: that place is painted column by column as the view comes back)
for (const q of pages) { let last = -99; q.r.forEach((x, i) => { if (x[5]) last = i; else if (i - last <= 30) x[5] = 1; }); }
const S = pages.map((q) => { const m = q.r.filter((x) => !x[5]).map((x) => x[0]); return { name: q.name, id: q.id, n: m.length, p50: at(m, 0.5), p95: at(m, 0.95), max: Math.max(...m), over33: m.filter((v) => v > 33.4).length, over50: m.filter((v) => v > 50).length, over85: q.r.map((x, i) => [i, ...x]).filter((x) => x[1] > 85 && !x[6]), back: q.r.filter((x) => x[5] === 2), away: q.r.filter((x) => x[5]).length }; });
for (const s of S) console.log(`${how} ${s.name} ${s.id} x${thr}: middle ${s.p50} p95 ${s.p95} worst ${s.max} ms (${s.n} frames, every one drawn at ${sizes[0].join(' ')}) | over 33.4: ${s.over33} | over 50: ${s.over50} | over 85: ${s.over85.length}${s.over85.length ? ' at ' + s.over85.slice(0, 8).map((x) => `x${x[3]},y${x[4]} ${x[1]}`).join('; ') : ''} | to ${S[0].name}: ${(s.p50 / S[0].p50).toFixed(3)}x middle, ${(s.p95 / S[0].p95).toFixed(3)}x p95`);
for (const s of S) if (s.away) console.log(`${how} ${s.name} ${s.id}: PUT BACK ${s.back.length} times (at ${[...new Set(s.back.map((x) => `x${x[2]},y${x[3]}`))].slice(0, 6).join('; ')}); ${s.away} frames that looked elsewhere are left out`);
fs.writeFileSync(out, JSON.stringify(pages.map((q) => ({ name: q.name, id: q.id, how, thr, info: q.info, r: q.r }))));
for (const b of browsers) await b.close();
