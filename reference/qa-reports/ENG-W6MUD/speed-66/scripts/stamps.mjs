/**
 * THE ROAD WALK (ENG-W6MUD, 12-23): the pair walk (pairwalk.mjs, REL-52: read its header first) for a level with GRAY WATER or drops, on the road a player really takes.
 * Why: the pair walk goes along the floor, and there into the gray. On 6-6 he lost a heart about every 24 frames, was put back, and the picture jumped to the last flag, up to
 * 7,000 px off, and back: a large part of its frames were the flag's picture. What is different here:
 *   the road          tools/perf/roads/<stage>.json when there is one: a bot's own play, every frame with the buttons it pressed (roadof.mts writes it). They are pressed again on the
 *                     page, on an engine of its own at its first frame, so the sea comes in, the wheels turn and the scenes play as they do for a player; where he strays more than
 *                     4 px from the road he is set back on it, and how often is printed. None: along the floor, as before
 *   nobody put back   gray water has no price and no heart is lost; how often one would have been is printed
 *   what he set off   the sea, the wheels, the leaves, by name out of the level's own list (walklist.mjs); one missing, or no list: no number
 *   the jumps         how often the picture jumped is counted and printed (walkjumps.mjs); over 3, and that side gets no number: REFUSED, exit 4
 *   without a piece   name=port:stage:theV leaves that kind of piece undrawn (theV+clawRoot: two): what it costs, side by side
 *     npx tsx tools/perf/roadof.mts 6-6
 *     node tools/perf/roadwalk.mjs out.json upright 1 9999 base=5366:4-3 lv=5366:6-6 noV=5366:6-6:theV
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { readWalk } from './walkjumps.mjs';
import { padOf } from './walkpad.mjs';
import { readList } from './walklist.mjs';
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

const q = pages[0]; const o = await q.p.evaluate((n) => { for (let i = 0; i < n; i++) window.__pair(i, 1); const e = window.__engine(), g = e.ctx, P = CanvasRenderingContext2D.prototype, was = P.drawImage, o = [], W = g.canvas.width, H = g.canvas.height;
  P.drawImage = function (im, ...a) { if (this === g) { const m = this.getTransform(), [sx, sy, sw, sh, dx, dy, dw, dh] = a.length === 8 ? a : a.length === 4 ? [0, 0, im.width, im.height, ...a] : [0, 0, im.width, im.height, a[0], a[1], im.width, im.height], X0 = dx * m.a + m.e, Y0 = dy * m.d + m.f, X1 = X0 + dw * m.a, Y1 = Y0 + dh * m.d, cx = Math.max(0, Math.min(W, X1) - Math.max(0, X0)), cy = Math.max(0, Math.min(H, Y1) - Math.max(0, Y0));
    const st = new Error().stack.split('\n').slice(2, 7).map((l) => (l.match(/at (\S+) .*\/([\w.]+)\?/) || l.match(/at (\S+) .*\/([\w.]+):/) || []).slice(1).join('@')).join(' < ');
    const t = performance.now(); was.call(this, im, ...a); this.getImageData(0, 0, 1, 1); o.push([+(performance.now() - t).toFixed(1), +((cx * cy) / W / H).toFixed(2), `${im.width}x${im.height}`, `${Math.round(sw)}x${Math.round(sh)}->${Math.round(X1 - X0)}x${Math.round(Y1 - Y0)}`, this.imageSmoothingQuality, this.globalAlpha, st.slice(0, 150)]); return; } return was.call(this, im, ...a); };
  e.render(); P.drawImage = was; return o; }, +process.env.AT);
console.log(o.length, 'draws, screens', o.reduce((a, z) => a + z[1], 0).toFixed(2), 'ms', o.reduce((a, z) => a + z[0], 0).toFixed(1)); for (const z of o.sort((a, b) => b[0] - a[0]).slice(0, 32)) console.log(z.join(' | '));
for (const b of browsers) await b.close(); process.exit(0);
