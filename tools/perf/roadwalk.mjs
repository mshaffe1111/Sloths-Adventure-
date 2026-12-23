/**
 * THE ROAD WALK (ENG-W6MUD, 12-23): the pair walk (pairwalk.mjs, REL-52: read its header first) for a level with GRAY WATER or drops, on the road a player really takes.
 * Why: the pair walk goes along the floor, and there into the gray. On 6-6 he lost a heart about every 24 frames, was put back, and the picture jumped to the last flag, up to
 * 7,000 px off, and back: a large part of its frames were the flag's picture. What is different here:
 *   the road          tools/perf/roads/<stage>.json when there is one: a bot's own play, [x, y, he stands] a step (roadof.mts writes it). None: along the floor, as before
 *   nobody put back   gray water has no price and no heart is lost; how often one would have been is printed
 *   the jumps         every step in which the picture moved over 90 px is counted and printed: more than a few, and the number means nothing
 *   without a piece   name=port:stage:theV leaves that kind of piece undrawn (theV+clawRoot: two): what it costs, side by side
 *     npx tsx tools/perf/roadof.mts 6-6
 *     node tools/perf/roadwalk.mjs out.json upright 1 9999 base=5366:4-3 lv=5366:6-6 noV=5366:6-6:theV
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, how, thr, max, ...who] = process.argv.slice(2), BLOCK = 12, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browsers = [];
const roadOf = (id) => { const f = new URL(`./roads/${id}.json`, import.meta.url); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
const pages = await Promise.all(who.map(async (w) => {
  const b = await chromium.launch(); browsers.push(b);
  const [name, at] = w.split('='), [port, id, off = ''] = at.split(':');
  const ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
  p.on('console', (m) => { if (/^(off|KINDS) /.test(m.text())) console.log(name, m.text()); });
  await p.addInitScript((k) => { window.__off = Object.fromEntries(k.split('+').filter(Boolean).map((q) => [q, 1])); }, off);
  p.on('pageerror', (e) => { if (!/AudioParam/.test(e.message)) console.log(name, 'PAGEERROR', e.message.slice(0, 160)); });
  await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
  for (let i = 0; i < 600 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
  let ok = false;
  for (let k = 0; k < 10 && !ok; k++) { await p.evaluate((s) => window.__play(s, 1), id).catch(() => {}); await sleep(3500); ok = await p.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false); }
  if (!ok) { console.log(name, 'NOT BUILT'); process.exit(2); }
  await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 25000 }).catch(() => {});
  await sleep(1500);
  await p.evaluate(() => { const e = window.__engine(); for (const q of e.pieces) if (window.__off?.[q.kind]) { q.draw = () => {}; console.log('off', q.kind); } if (window.__off?.kinds) console.log('KINDS', e.pieces.map((q) => q.kind).join(' ')); });
  await p.evaluate((road) => { window.__road = road; const e = window.__engine(); if (e.openW) e.openW.costs = () => undefined; e.loseLife = () => { window.__lost = (window.__lost || 0) + 1; }; }, roadOf(id));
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
    if (window.__road) { path.length = 0; path.push(...window.__road); }
    let cam = e.camera.x; window.__jumps = [];
    const quiet = () => { if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); } };
    window.__pair = (from, k) => { const r = []; for (let i = from; i < Math.min(path.length, from + k); i++) {
      if (e.lives < 9) e.lives = 9; const [px, py] = path[i], vx = i ? (px - path[i - 1][0]) * 30 : 0;
      Object.assign(e.player, { x: px, y: py, vx, vy: 0, grounded: path[i][2] !== 0, climbing: false, hanging: false }); quiet();
      const t = performance.now(); e.update(1 / 30); if (Math.abs(e.camera.x - cam) > 90) window.__jumps.push(Math.round(px)); cam = e.camera.x; Object.assign(e.player, { x: px, y: py }); const u = performance.now();
      e.render(); e.ctx.getImageData(0, 0, 1, 1); const z = performance.now(); r.push([+(z - t).toFixed(2), +(z - u).toFixed(2), Math.round(px), Math.round(py), `${e.ctx.canvas.width}x${e.ctx.canvas.height}@q${e.quality}`]); } return r; };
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
for (const q of pages) console.log(q.name, 'picture jumped at', JSON.stringify(await q.p.evaluate(() => window.__jumps.slice(0, 12))), 'would have lost a heart (steps)', await q.p.evaluate(() => window.__lost ?? 0));
const at = (a, f) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * f))];
const sizes = pages.map((q) => [...new Set(q.r.map((x) => x[4]))]);
if (new Set(sizes.flat()).size !== 1) { console.log(`${how} REFUSED: drawn at different sizes: ${pages.map((q, i) => `${q.name} ${sizes[i].join(' ')}`).join('; ')}`); process.exitCode = 3; }
const S = pages.map((q) => { const m = q.r.map((x) => x[0]); return { name: q.name, id: q.id, n: m.length, p50: at(m, 0.5), p95: at(m, 0.95), max: Math.max(...m), over33: m.filter((v) => v > 33.4).length, over50: m.filter((v) => v > 50).length, over85: q.r.map((x, i) => [i, ...x]).filter((x) => x[1] > 85) }; });
for (const s of S) console.log(`${how} ${s.name} ${s.id} x${thr}: middle ${s.p50} p95 ${s.p95} worst ${s.max} ms (${s.n} frames, every one drawn at ${sizes[0].join(' ')}) | over 33.4: ${s.over33} | over 50: ${s.over50} | over 85: ${s.over85.length}${s.over85.length ? ' at ' + s.over85.slice(0, 8).map((x) => `x${x[3]},y${x[4]} ${x[1]}`).join('; ') : ''} | to ${S[0].name}: ${(s.p50 / S[0].p50).toFixed(3)}x middle, ${(s.p95 / S[0].p95).toFixed(3)}x p95`);
fs.writeFileSync(out, JSON.stringify(pages.map((q) => ({ name: q.name, id: q.id, how, thr, info: q.info, r: q.r }))));
for (const b of browsers) await b.close();
