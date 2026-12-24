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
  const [name, at] = w.split('='), [port, file, off = ''] = at.split(':'), id = file.split('-').slice(0, 2).join('-');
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
  const road = roadOf(file), pads = road && road[0].length > 3 ? road.map((q) => (typeof q[3] === 'object' ? q[3] : padOf(q[3]))) : null;
  if (road && !pads) { console.log(name, `roads/${id}.json has no buttons in it: record it again (roadof.mts)`); process.exit(2); }
  await p.evaluate(([a, n]) => { window.__layAt = a; window.__layName = n; }, { '7-54': ['/src/game/direct/level74.ts', 'level74Layout'], '7-53': ['/src/game/direct/level73.ts', 'layout73'], '7-55': ['/src/game/direct/hall75Harness.ts', 'hall75Layout'], '7-76': ['/src/game/direct/golemRingHarness.ts', 'golemRingLayout'] }[id] ?? ['', '']);
  await p.evaluate(async ([road, pads, id]) => { window.__road = road; if (!road) return;
    // the bot's harness on the page's own picture (realPlay.ts): the same engine, its camera and its sparks left on
    const mine = window.__engine(), { RealPlay } = await import('/src/game/realPlay.ts'); mine.stop?.(); globalThis.__headlessCtx = mine.ctx;
    const { threadFixtureFor } = await import('/src/game/threadFixtureStage.ts'), lvl = threadFixtureFor(id), rp = await import('/src/game/realPlay.ts');
    // (a level that is not in the game's list yet: its toy id)
    if (lvl) { const { DIRECT_LEVELS } = await import('/src/game/direct/registry.ts'), lay = (await import(window.__layAt))[window.__layName]; DIRECT_LEVELS[id] ??= { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] }; }
    const sim = lvl ? rp.withFixtureConfig(lvl, () => new RealPlay(id, 1)) : new RealPlay(id, 1), e = sim.e;
    if (lvl) { sim.input.source = 'keys'; const f = sim.frame.bind(sim); sim.frame = (pad, ...a) => { const G = e.pieces.find((z) => z.kind === 'copyHand' && z.fight); if (pad.op) { if (pad.op === 'broken') G.fight.awake = true; if (pad.op === 'after') G.holes.done = true; G.fight.part = pad.op; } return f(pad, ...a); }; }
    sim.safe = false; // (kept from harm he would blink)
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
  return { name, id: file, p, info, r: [] };
}));
for (const q of pages) console.log(q.name, q.id, how, JSON.stringify(q.info));
// (a road that is played cannot go round again: it ends the walk, and only the others go round)
const played = pages.filter((q) => q.info.played).map((q) => q.info.frames), n = Math.min(+max, played.length ? Math.floor(Math.min(...played) / BLOCK) * BLOCK : Math.max(...pages.map((q) => q.info.frames)));
for (let i = 0, t = 0; i < n; i += BLOCK, t++) for (let k = 0; k < pages.length; k++) { const q = pages[(k + t) % pages.length]; const lap = Math.floor(q.info.frames / BLOCK) * BLOCK || q.info.frames, j = i % lap; if (i && !j) await q.p.evaluate(() => { const was = window.__cams; window.__cams = []; for (let g = 0; g < 45; g++) window.__pair(0, 1); window.__cams = [...was, null]; }); q.r.push(...await q.p.evaluate(([a, c]) => window.__pair(a, c), [j, BLOCK])); }
const seen = readWalk(await Promise.all(pages.map(async (q) => ({ name: q.name, id: q.id, ...(await q.p.evaluate(() => ({ at: window.__cams, lost: window.__lost ?? 0, set: window.__set, gone: window.__gone, played: !!window.__sim }))) }))));
for (const q of pages) if (q.info.played) q.list = readList(q.id, new Set(await q.p.evaluate(() => [...window.__seen])));
for (const q of pages) if (q.list) { console.log(how, `${q.name} ${q.id}: ${q.list.line}`); if (!q.list.missing || q.list.missing.length) { seen.lines.push(`${q.name} ${q.id} REFUSED: ${q.list.missing ? 'not all of the level was set off' : 'its list is not written yet'}`); if (!seen.refused.includes(q.name)) seen.refused.push(q.name); } }
for (const l of seen.lines) console.log(how, l);
if (seen.refused.length) process.exitCode = 4;
const at = (a, f) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * f))];
const sizes = pages.map((q) => [...new Set(q.r.map((x) => x[4]))]);
if (new Set(sizes.flat()).size !== 1) { console.log(`${how} REFUSED: drawn at different sizes: ${pages.map((q, i) => `${q.name} ${sizes[i].join(' ')}`).join('; ')}`); process.exitCode = 3; }
const S = pages.map((q) => { const m = q.r.map((x) => x[0]); return { name: q.name, id: q.id, n: m.length, p50: at(m, 0.5), p95: at(m, 0.95), max: Math.max(...m), over33: m.filter((v) => v > 33.4).length, over50: m.filter((v) => v > 50).length, over85: q.r.map((x, i) => [i, ...x]).filter((x) => x[1] > 85) }; });
for (const s of S) if (seen.refused.includes(s.name) || seen.refused.includes(S[0].name)) console.log(`${how} ${s.name} ${s.id}: no number${seen.refused.includes(s.name) ? '' : `, ${S[0].name} was refused`}`); else console.log(`${how} ${s.name} ${s.id} x${thr}: middle ${s.p50} p95 ${s.p95} worst ${s.max} ms (${s.n} frames, every one drawn at ${sizes[0].join(' ')}) | over 33.4: ${s.over33} | over 50: ${s.over50} | over 85: ${s.over85.length}${s.over85.length ? ' at ' + s.over85.slice(0, 8).map((x) => `x${x[3]},y${x[4]} ${x[1]}`).join('; ') : ''} | to ${S[0].name}: ${(s.p50 / S[0].p50).toFixed(3)}x middle, ${(s.p95 / S[0].p95).toFixed(3)}x p95`);
fs.writeFileSync(out, JSON.stringify(pages.map((q) => ({ name: q.name, id: q.id, how, thr, refused: seen.refused.includes(q.name), info: q.info, r: q.r }))));
for (const b of browsers) await b.close();
