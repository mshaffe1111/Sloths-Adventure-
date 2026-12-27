/**
 * WHAT A FRAME OF 8-6's FLIGHT COSTS (ENG-SWIM). The draw check (tools/perf/drawcheck.mjs) sets Pokey down on fixed spots and cannot fly, so this flies the whole of it with a hand of numbers (swoopPeople.ts), both
 * ways up at twice the screen's sharpness, counts every frame, and judges the worst by the draw check's own limits (tools/perf/limits.json). A frame in which a picture is baked for good is named by itself.
 *   node tools/inspect/swoopCost.mjs [--fixture swoop-painted] [--port 5211]           (needs a running `npx vite --port 5211`; exit 1 on a breach)
 *   node tools/inspect/swoopCost.mjs --time 4-3                                         (and how long a frame takes, beside another level run through: only to compare, on this machine)
 */
import fs from 'node:fs'; import { createRequire } from 'node:module';
const req = createRequire(import.meta.url), { chromium } = req('playwright'), { buildSync } = req('esbuild'), root = new URL('../..', import.meta.url).pathname;
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, fix = arg('fixture', 'swoop-painted'), port = arg('port', '5211'), beside = arg('time', '');
const limits = JSON.parse(fs.readFileSync(root + 'tools/perf/limits.json', 'utf8')), L = limits.limits, MAX = { screens: L.drawImageScreens.max, img: L.drawImageCalls.max, paint: L.fillStrokeCalls.max, grad: L.gradients.max, clip: L.clips.max }, OK = new Set(limits.blends.allowed);
const people = buildSync({ entryPoints: [root + 'tools/inspect/swoopPeople.ts'], bundle: true, write: false, format: 'iife', globalName: 'SWOOP_PEOPLE' }).outputFiles[0].text;
const b = await chromium.launch(); let bad = 0;
for (const [id, width, height] of [['upright', 390, 844], ['sideways', 844, 390]]) {
  const p = await (await b.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(); await p.addInitScript(people + ';window.SWOOP_PEOPLE=SWOOP_PEOPLE;');
  await p.goto(`http://127.0.0.1:${port}/?lessons=off#fixture=${fix}`); await p.waitForFunction(() => (window.__toy?.engine?.() ?? (typeof window.__engine === 'function' ? window.__engine() : null))?.pieces?.length, null, { timeout: 60000 }); await p.waitForTimeout(4500);
  const r = await p.evaluate(() => {
    const e = window.__toy?.engine?.() ?? window.__engine(); e.isPaused = true; const q = e.pieces.find((z) => z.kind === 'swoop'), P = CanvasRenderingContext2D.prototype; let C, W; const zero = () => { C = { screens: 0, off: 0, img: 0, paint: 0, grad: 0, clip: 0 }; W = {}; }; zero(); const modes = new Set(), bakes = [], G = {};
    if (q.part === 'walks') { const c = q.crests[0]; q.part = 'flies'; q.took = true; Object.assign(q.f, { mode: 'perch', x: c.x, y: c.y, stale: false, rested: true }); }
    const site = () => { const l = new Error().stack.split('\n').slice(3, 9).map((s) => (s.match(/at (\S+) \(.*\/(\w+)\.ts/) ?? []).slice(1).reverse().join('.')).filter(Boolean); return l.slice(0, 2).join('<'); };
    const vis = (c, x, y, w, h) => { const m = c.getTransform(), pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, d]) => [m.a * a + m.c * d + m.e, m.b * a + m.d * d + m.f]), xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), cw = c.canvas.width, ch = c.canvas.height; return Math.max(0, Math.min(cw, Math.max(...xs)) - Math.max(0, Math.min(...xs))) * Math.max(0, Math.min(ch, Math.max(...ys)) - Math.max(0, Math.min(...ys))); };
    const scr = document.querySelector('canvas').width * document.querySelector('canvas').height;
    const wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { f(this, a); return o.apply(this, a); }; };
    wrap('drawImage', (c, a) => { const [x, y, w, h] = a.length > 5 ? a.slice(5) : [a[1], a[2], a[3] ?? a[0].width, a[4] ?? a[0].height], v = vis(c, x, y, w, h) / scr; if (c.canvas.isConnected) { C.screens += v; C.img++; const s = site(); W[s] = (W[s] ?? 0) + v; } else C.off += v; if (c.globalCompositeOperation !== 'source-over') modes.add(c.globalCompositeOperation + (c.canvas.isConnected ? '' : ' (small canvas)')); });
    for (const k of ['fill', 'stroke']) wrap(k, (c) => { C.paint++; if (c.globalCompositeOperation !== 'source-over') modes.add(c.globalCompositeOperation + ' ' + k + (c.canvas.isConnected ? '' : ' (small canvas)')); });
    for (const k of ['createLinearGradient', 'createRadialGradient']) wrap(k, () => { C.grad++; const w = site(); G[w] = (G[w] ?? 0) + 1; }); wrap('clip', () => C.clip++);
    const hand = window.SWOOP_PEOPLE.person(Object.values(window.SWOOP_PEOPLE.PEOPLE)[0], 7, true), top = {}, sum = {}; let n = 0, who = {}, ms = [];
    while (!q.done && n < 3300 && q.part !== 'foot') { hand(q, e.gameTime) ? q.thumb.down(1) : q.thumb.up(1); e.isPaused = true; e.update(1 / 30); zero(); const t0 = performance.now(); e.render(); ms.push(performance.now() - t0); n++; if (C.off > 0.6 || C.grad > 8) { bakes.push([q.crest, +ms.at(-1).toFixed(0)]); continue; } for (const k in C) { sum[k] = (sum[k] ?? 0) + C[k]; if (!(top[k]?.[0] >= C[k])) { top[k] = [+C[k].toFixed(2), q.crest]; if (k === 'screens') who = W; } } }
    ms.sort((x, y) => x - y);
    return { frames: n, grads: Object.entries(G).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k, v]) => `${k} ${v}`), worst: top, middle: Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, +(v / n).toFixed(2)])), modes: [...modes].filter((m) => !m.includes('small canvas')), bakes, ms: [ms[n >> 1], ms[Math.floor(n * 0.9)], ms[Math.floor(n * 0.99)]].map((v) => +v.toFixed(1)), by: Object.entries(who).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => `${k} ${v.toFixed(2)}`) };
  });
  const over = Object.entries(MAX).filter(([k, m]) => r.worst[k]?.[0] > m).map(([k, m]) => `${k} ${r.worst[k][0]} over ${m} at crest ${r.worst[k][1]}`), odd = r.modes.map((m) => m.split(' ')[0]).filter((m) => !OK.has(m)); bad += over.length + odd.length;
  console.log(`${id}: ${r.frames} frames; the worst: ${Object.keys(MAX).map((k) => `${k} ${r.worst[k][0]} of ${MAX[k]} (crest ${r.worst[k][1]})`).join(', ')}; the middle: ${Object.keys(MAX).map((k) => `${k} ${r.middle[k]}`).join(', ')}`);
  console.log(`   blends on the screen: ${r.modes.join(', ') || 'none'}; the worst frame by ${r.by.join(', ')}; gradients by ${r.grads.join(', ')}; frames with a bake: ${r.bakes.length} (crest, ms: ${r.bakes.slice(0, 8).map((q) => q.join(' ')).join(', ')})`);
  if (over.length || odd.length) console.log(`   OVER: ${[...over, ...odd.map((m) => `blend ${m}`)].join('; ')}`);
  if (beside) {
    const c = await (await b.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(); await c.goto(`http://127.0.0.1:${port}/?lessons=off`); await c.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 60000 }); await c.waitForTimeout(3000);
    await c.evaluate((s) => window.__play(s), beside); await c.waitForFunction(() => typeof window.__engine === 'function' && window.__engine()?.player, null, { timeout: 60000 }); await c.waitForTimeout(4500); await c.keyboard.down('ArrowRight');
    const q = await c.evaluate(() => { const e = window.__engine(), ms = []; e.isPaused = true; const W = e.currentStage.width ?? 9000; for (let i = 0; i < 900; i++) { e.player.x = 300 + ((W - 900) * i) / 900; e.isPaused = true; if ('lives' in e) e.lives = 9; e.update(1 / 30); const t = performance.now(); e.render(); ms.push(performance.now() - t); } ms.sort((x, y) => x - y); return [ms[450], ms[810], ms[891]].map((v) => +v.toFixed(1)); });
    console.log(`   a frame drawn, ms, middle, 9 in 10, 99 in 100: this flight ${r.ms.join(' ')}; ${beside} ${q.join(' ')}`);
  }
}
await b.close(); console.log(bad ? `cost: FAIL, ${bad} over` : 'cost: PASS'); process.exit(bad ? 1 : 0);
