/**
 * THE PAIR TREE (ENG-W6LIGHTS, 12-25): what a frame of 8-8's tree costs beside a stage of the game, stepped by hand IN TURNS as pairwalk.mjs does (its rules hold here: a browser for each side, blocks of
 * 12 frames, the order turned, a 1 px readback closing each frame, quality 0, the same drawn size). The tree is the toy's page, gray, or with paint laid over it (art8.js, pieces.json, paint8.js:
 * reference/art/w8-tree/rooms); the stage is walked on its floor at his run.
 *   node tools/perf/pairtree.mjs <out.json> <upright|sideways> <throttle> <frames> <name=port:stage>|<name=port:tree:middle|doors|crown[:folder with the paint][:raw]> ...
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [out, how, thr, max, ...who] = process.argv.slice(2), BLOCK = 12, N = Number(max), browsers = [];
const sides = await Promise.all(who.map(async (w) => {
  const b = await chromium.launch(); browsers.push(b); const [name, at] = w.split('='), [port, id, room, paint, raw] = at.split(':');
  const ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await ctx.route(/script\.google\.com/, (r) => r.abort());
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p); p.on('pageerror', (e) => { if (!/AudioParam/.test(e.message)) console.log(name, 'PAGEERROR', e.message.slice(0, 160)); });
  if (id === 'tree') {
    await p.goto(`http://127.0.0.1:${port}/`, { timeout: 200000 }); await p.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 90000 }); await sleep(1500);
    if (paint) { await p.evaluate((q) => { window.NOBAKE = q; }, !!raw); await p.evaluate(`${fs.readFileSync(`${paint}/art8.js`, 'utf8')}\nwindow.PIECES = ${fs.readFileSync(`${paint}/pieces.json`, 'utf8')};\n${fs.readFileSync(`${paint}/paint8.js`, 'utf8')}`); await p.waitForFunction(() => window.PAINTED, null, { timeout: 30000 }); }
    await p.evaluate((room) => {
      const e = window.__toy.engine(), P = e.pieces.find((q) => q.kind === 'nightTree'); window.requestAnimationFrame = () => 0; e.isPaused = false; P.plant(P.laid.next); if (room === 'crown') P.plant(P.laid.next);
      if (room === 'doors') { const T = P.tree; T.beasts.forEach((q, i) => { const h = T.hollows[i % 3]; Object.assign(q, { mode: 'bed', hollow: i % 3, x: h.x, y: h.y, up: -1 }); h.full = i; }); T.calm = 5; T.him.bed = 99; T.him.in = 3; T.hollows[3].full = -1; for (let k = 0; k < 400 && !P.doors; k++) e.update(1 / 30); }
      const quiet = () => { if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); } }; let f = 0;
      window.__pair = (_from, k) => { const r = []; for (let i = 0; i < k; i++, f++) {
        // (he runs to and fro at the foot, and somebody is knocked over now and then: shelves in motion, stars, doors alight)
        const q = P.doors, x0 = q ? q.run.row.x0 + 30 : P.tree.r.x + 30, x1 = q ? q.run.row.x1 - 60 : P.tree.r.x + P.tree.r.w - 60, u = (f * 9.5) % (2 * (x1 - x0)), x = x0 + (u < x1 - x0 ? u : 2 * (x1 - x0) - u); if (!q) Object.assign(e.player, { x, y: P.tree.r.floor, vx: u < x1 - x0 ? 285 : -285, vy: 0, grounded: true });
        if (!q && f % 40 === 0) { const s = P.tree.beasts.find((z) => z.mode === 'stroll' && z.up > 0); if (s) P.tree.bump(s.up, s.x, []); } quiet();
        const t = performance.now(); e.update(1 / 30); const v = performance.now(); e.render(); e.ctx.getImageData(0, 0, 1, 1); const z = performance.now(); r.push([+(z - t).toFixed(2), +(z - v).toFixed(2), `${e.ctx.canvas.width}x${e.ctx.canvas.height}@q${e.quality}`]); } return r; };
      for (let i = 0; i < 45; i++) window.__pair(0, 1);
    }, room);
  } else {
    await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 }); for (let i = 0; i < 600 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
    let ok = false; for (let k = 0; k < 10 && !ok; k++) { await p.evaluate((s) => window.__play(s, 1), id).catch(() => {}); await sleep(3500); ok = await p.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false); } if (!ok) { console.log(name, 'NOT BUILT'); process.exit(2); }
    await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 25000 }).catch(() => {}); await sleep(1500);
    await p.evaluate(() => {
      const e = window.__engine(); window.requestAnimationFrame = () => 0; e.isPaused = false; const W = e.currentStage.config.levelWidth, solid = e.platforms.filter((q) => q.type === 'solid' && q.width > 60), floorAt = (x, y) => solid.filter((q) => q.x <= x && q.x + q.width >= x).sort((a, c) => Math.abs(a.y - y) - Math.abs(c.y - y))[0]?.y ?? y;
      const path = []; let y = e.player.y; for (let x = e.player.x; x < Math.min(W - 700, (e.currentStage.exitTotemX ?? W) - 500); x += 9.5) { y += Math.max(-30, Math.min(30, floorAt(x, y) - y)); path.push([x, y]); } const quiet = () => { if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); } };
      window.__pair = (from, k) => { const r = []; for (let n = 0; n < k; n++) { const i = (from + n) % path.length; if (e.lives < 9) e.lives = 9; const [px, py] = path[i]; Object.assign(e.player, { x: px, y: py, vx: 285, vy: 0, grounded: true, climbing: false, hanging: false }); quiet(); const t = performance.now(); e.update(1 / 30); Object.assign(e.player, { x: px, y: py }); const v = performance.now(); e.render(); e.ctx.getImageData(0, 0, 1, 1); const z = performance.now(); r.push([+(z - t).toFixed(2), +(z - v).toFixed(2), `${e.ctx.canvas.width}x${e.ctx.canvas.height}@q${e.quality}`]); } return r; };
      for (let i = 0; i < 45; i++) window.__pair(0, 1);
    });
  }
  if (+thr > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr }); return { name, p, rows: [] };
}));
for (let f = 0, k = 0; f < N; f += BLOCK, k++) for (let i = 0; i < sides.length; i++) { const s = sides[(i + k) % sides.length]; s.rows.push(...await s.p.evaluate(([a, n]) => window.__pair(a, n), [f, BLOCK])); }
const sizes = new Set(sides.flatMap((s) => s.rows.map((r) => r[2]))); if (sizes.size > 1) { console.log('REFUSED: drawn at different sizes', [...sizes]); process.exitCode = 3; }
const at = (a, q) => a[Math.min(a.length - 1, Math.floor(a.length * q))], base = sides[0].rows.map((r) => r[0]).sort((a, b) => a - b); console.log(`${how}, ${N} frames a side, ${[...sizes]}`);
for (const s of sides) { const T = s.rows.map((r) => r[0]).sort((a, b) => a - b), R = s.rows.map((r) => r[1]).sort((a, b) => a - b), avg = T.reduce((a, b) => a + b, 0) / T.length; console.log(`  ${s.name.padEnd(12)} middle ${at(T, .5).toFixed(1)} ms (${(at(T, .5) / at(base, .5)).toFixed(2)}x), mean ${avg.toFixed(1)}, 95% ${at(T, .95).toFixed(1)} (${(at(T, .95) / at(base, .95)).toFixed(2)}x), worst ${T.at(-1).toFixed(1)}; drawing alone, middle ${at(R, .5).toFixed(1)}`); }
fs.writeFileSync(out, JSON.stringify(sides.map((s) => ({ name: s.name, rows: s.rows })))); for (const b of browsers) await b.close();
