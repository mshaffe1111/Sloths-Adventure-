/**
 * OLD BESIDE NEW on one stretch of a road (roadwalk.mjs's road and page; ENG-W6MUD, 12-23), in turns of 12 frames, for a change that is still being tried: a minute, not six.
 *   STEPS=1740-2060,3060-3300 node tools/perf/roadab.mjs - upright 1 9999 old=<port>:6-8 new=<other port>:6-8
 * Up to a stretch he is played without drawing, but for the last 45 steps. PNG=<path>: each side's last picture, to lay over each other. The whole walk still decides.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { padOf } from './walkpad.mjs';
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
  const road = roadOf(id), pads = road && road[0].length > 3 ? road.map((q) => padOf(q[3])) : null;
  if (road && !pads) { console.log(name, `roads/${id}.json has no buttons in it: record it again (roadof.mts)`); process.exit(2); }
  await p.evaluate(async ([road, pads, id]) => { window.__road = road; if (!road) return;
    // the bot's harness on the page's own picture (realPlay.ts): the same engine, its camera and its sparks left on
    const mine = window.__engine(), { RealPlay } = await import('/src/game/realPlay.ts'); mine.stop?.(); globalThis.__headlessCtx = mine.ctx;
    const sim = new RealPlay(id, 1), e = sim.e; sim.safe = false; // (kept from harm he would blink)
    for (const k of Object.getOwnPropertyNames(e)) if (typeof Object.getPrototypeOf(e)[k] === 'function' && !['guide', 'loseLife', 'helpAsk'].includes(k)) delete e[k];
    e.canvas = mine.ctx.canvas; e.ctx = mine.ctx; window.__sim = sim; window.__pads = pads; window.__setOff = (await import('/tools/perf/walklist.mjs')).setOff; window.__seen = new Set(); window.__engine = () => e; e.resizeCanvas(); }, [road, pads, id]);
  await p.evaluate(() => { const e = window.__engine(); if (e.openW) e.openW.costs = () => undefined; e.loseLife = () => { window.__lost = (window.__lost || 0) + 1; }; });
  await p.evaluate(() => { const e = window.__engine(); for (const q of e.pieces) if (window.__off?.[q.kind]) { q.draw = () => {}; console.log('off', q.kind); } if (window.__off?.kinds) console.log('KINDS', e.pieces.map((q) => q.kind).join(' ')); });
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
    window.__cams = []; window.__set = window.__gone = 0; const sim = window.__sim, pads = window.__pads;
    const quiet = () => { if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); } };
    window.__pair = (from, k) => { const r = []; for (let i = from; i < Math.min(path.length, from + k); i++) {
      if (sim) {
        if (e.lives < 9) e.lives = 9; quiet(); const [px, py] = path[i], t = performance.now(), p = e.player; p.invincibleTimer = 0; if (p.maxHp) p.hp = p.maxHp; sim.frame(pads[i]);
        if (Math.abs(p.x - px) > 4 || Math.abs(p.y - py) > 4) { p.x = px; p.y = py; window.__set++; }
        if (i % 5 === 0 || i === path.length - 1) for (const m of window.__setOff(e)) window.__seen.add(m);
        const c = e.camera; window.__cams.push([Math.round(c.x), Math.round(c.y), Math.round(px)]); if (px < c.x || px > c.x + c.viewportWidth || py < c.y || py - 90 > c.y + c.viewportHeight) window.__gone++;
        const u = performance.now(); e.render(); e.ctx.getImageData(0, 0, 1, 1); const z = performance.now(); r.push([+(z - t).toFixed(2), +(z - u).toFixed(2), Math.round(px), Math.round(py), `${e.ctx.canvas.width}x${e.ctx.canvas.height}@q${e.quality}`]); continue;
      }
      if (e.lives < 9) e.lives = 9; const [px, py] = path[i], vx = i ? (px - path[i - 1][0]) * 30 : 0;
      Object.assign(e.player, { x: px, y: py, vx, vy: 0, grounded: path[i][2] !== 0, climbing: false, hanging: false }); quiet();
      const t = performance.now(); e.update(1 / 30); window.__cams.push([Math.round(e.camera.x), Math.round(e.camera.y), Math.round(px)]); Object.assign(e.player, { x: px, y: py }); const u = performance.now();
      e.render(); e.ctx.getImageData(0, 0, 1, 1); const z = performance.now(); r.push([+(z - t).toFixed(2), +(z - u).toFixed(2), Math.round(px), Math.round(py), `${e.ctx.canvas.width}x${e.ctx.canvas.height}@q${e.quality}`]); } return r; };
    // settle: the first pictures of a stage are not the walk's
    for (let i = 0; i < 45; i++) if (sim) { quiet(); e.render(); } else window.__pair(0, 1);
    window.__cams = []; window.__lost = 0;
    return { frames: path.length, played: !!sim, W, H, tall, canvas: [e.ctx.canvas.width, e.ctx.canvas.height] };
  }, +max);
  if (+thr > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
  return { name, id, p, info, r: [] };
}));
for (const q of pages) console.log(q.name, q.id, how, JSON.stringify(q.info));

// the same stretch of the road on every side, in turns: STEPS=from-to,from-to. Up to it he is played without drawing (the last 45 steps drawn)
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1]; let at0 = 0;
for (const st of process.env.STEPS.split(',')) { const [A, B] = st.split('-').map(Number);
  await Promise.all(pages.map((q) => q.p.evaluate(([a, b]) => { const e = window.__engine(), r = e.render; e.render = () => {}; for (let i = a; i < b - 45; i++) window.__pair(i, 1); delete e.render; for (let i = Math.max(a, b - 45); i < b; i++) window.__pair(i, 1); }, [at0, A])));
  const r = pages.map(() => []); for (let i = A, t = 0; i < B; i += 12, t++) for (let k = 0; k < pages.length; k++) { const n = (k + t) % pages.length; r[n].push(...await pages[n].p.evaluate((a) => window.__pair(a, 12), i)); } at0 = B;
  console.log(how, `steps ${A} to ${B}:`, pages.map((q, n) => `${q.name} ${med(r[n].map((x) => x[0]))} ms (step ${med(r[n].map((x) => +(x[0] - x[1]).toFixed(2)))})`).join('; '), '| to the first', pages.map((_, n) => (med(r[n].map((x) => x[0])) / med(r[0].map((x) => x[0]))).toFixed(2)).join(' ')); }
if (process.env.PNG) for (const q of pages) fs.writeFileSync(`${process.env.PNG}-${q.name}.png`, Buffer.from((await q.p.evaluate(() => window.__engine().ctx.canvas.toDataURL('image/png'))).split(',')[1], 'base64'));
for (const b of browsers) await b.close(); process.exit(0);
