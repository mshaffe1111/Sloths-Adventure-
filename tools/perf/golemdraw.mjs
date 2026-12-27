/**
 * THE GOLEM'S FIGHT, MOMENT BY MOMENT (7-10, toy 7-76; DIRECT-65): node tools/perf/golemdraw.mjs [shots dir]
 * drawcheck.mjs plays a stage's standing spots, and this one is a single room whose second and third rounds it never sees. This sets each of them up and holds what a frame draws against the SAME
 * limits (limits.json), upright and sideways at q0; and reads how long update and draw take, with the processor slowed 4 times. Exit 1 on a breach. It starts its own vite and stops it.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..'), { chromium } = createRequire(import.meta.url)('playwright'), shots = process.argv[2];
const lim = JSON.parse(fs.readFileSync(path.join(here, 'limits.json'), 'utf8')).limits, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = await new Promise((res) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true }), stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on('exit', stop);
for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${port}/`); break; } catch { await sleep(500); } }
/** each moment: what sets it up, and how long it runs before it is read (ms) */
const MOMENTS = [
  ['the minute', '', 800],
  ['round 1, a wave', "f.awake = true; f.part = 'one'; f.cracks = 1; f.slab = 'cracked'; pl.x = 700; f.waves.push({ wait: 0.6, x: f.wall + 40, d: 1, v: 1, free: true, takes: false, had: true });", 900],
  ['round 2, two lit', "f.waves = []; f.part = 'broken'; f.over = 5;", 2600, "for (const i of [1, 3]) { H.whole[i] = false; H.lying[i] = true; q.floors[i].broken = true; } H.open = true; H.broken[0] = H.broken[2] = true; pl.x = 480; pl.y = 1300;", 900],
  ['he laughs', "H.broken[4] = true; q.flash = 1; H.done = true; f.part = 'after'; q.since = 0; q.from = null;", 500],
  ['round 3, all laid', '', 5200, "const S = q.said; S.set = 2; S.road = []; for (let x = 410; x > 330; x -= 8) S.road.push([x, 0]); for (let y = 0; y < 258; y += 8) S.road.push([330, y]); for (let x = 330; x > 130; x -= 8) S.road.push([x, 258]); for (let y = 258; y > 0; y -= 8) S.road.push([60, y]); S.road.push([30, 0]); S.knocks = [{ q: 2, i: 0, x: 410, up: 0 }, { q: 1, i: 50, x: 220, up: 258 }, { q: 0, i: S.road.length - 1, x: 30, up: 0 }];", 900],
  ['his itch', "f.part = 'end'; q.since = 0;", 1700],
];
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
let breaches = 0;
for (const [orient, viewport] of [['upright', { width: 400, height: 880 }], ['sideways', { width: 880, height: 400 }]]) {
  const ctx = await b.newContext({ viewport, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript({ path: path.join(here, 'instrument.js') });
  const p = await ctx.newPage(), T0 = Date.UTC(2026, 11, 21, 22);
  p.on('pageerror', (e) => { breaches++; console.log('PAGE ERROR', e.message.slice(0, 200)); });
  await p.clock.install({ time: T0 }); await p.clock.pauseAt(T0 + 1000);
  await p.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 100000 });
  for (let i = 0; i < 100; i++) { await p.clock.runFor(200); if (await p.evaluate(() => typeof window.__play === 'function')) break; await sleep(400); }
  for (let i = 0; i < 6; i++) { await p.clock.runFor(500); await sleep(120); }
  for (let t = 0; t < 4; t++) { await p.evaluate(() => window.__play('7-76')); for (let i = 0; i < 12; i++) { await p.clock.runFor(250); await sleep(150); } if (await p.evaluate(() => !!window.__engine?.()?.pieces?.some((q) => q.fight))) break; }
  await p.evaluate(() => {
    const e = window.__engine(), S = window.__perf, P = Object.getPrototypeOf(e), R = P.render, U = P.update;
    S.main = e.canvas; S.mode = 'plain'; S.draws = []; S.steps = [];
    if (e.gov) { e.gov.takeUp = () => false; e.gov.feed = () => false; }
    if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); }
    e.render = function (...a) { if (S.mode === 'count') { S.beginFrame({ spot: 0 }); R.apply(this, a); S.endFrame(); return; } const t = S.realNow(); R.apply(this, a); if (S.mode === 'time') S.draws.push(S.realNow() - t); };
    if (U) e.update = function (...a) { const t = S.realNow(), r = U.apply(this, a); if (S.mode === 'time') S.steps.push(S.realNow() - t); return r; };
  });
  const cdp = await ctx.newCDPSession(p), run = async (ms) => { for (let t = 0; t < ms; t += 50) { await p.clock.runFor(50); await sleep(3); } };
  const set = (body) => body && p.evaluate((s) => { const e = window.__engine(), q = e.pieces.find((k) => k.fight), pl = e.player; pl.hp = 5; new Function('q', 'f', 'H', 'pl', s)(q, q.fight, q.holes, pl); }, body);
  /** ONE ROOM, ONE PRICE: no moment may take much longer than another. The counts above were in order while rounds two and three took 85 ms beside 36: the walls' pictures were unpacked in every frame (12-24). Under 20 ms it is only noise */
  const took = [];
  for (const [name, ...does] of MOMENTS) {
    for (let i = 0; i < does.length; i += 2) { await set(does[i]); await run(does[i + 1]); }
    if (shots) await p.screenshot({ path: path.join(shots, `${orient}-${name.replace(/\W+/g, '-')}.png`), scale: 'css' });
    await p.evaluate(() => { const S = window.__perf; S.frames.length = 0; S.sites.clear(); S.install(); S.mode = 'count'; });
    await run(300);
    const r = await p.evaluate(() => { const S = window.__perf; S.mode = 'plain'; S.uninstall(); return { frames: S.frames.map((f) => ({ ...f })), px: S.main.width * S.main.height, sites: [...S.sites.values()].filter((s) => s.target === 'main').map((s) => ({ site: s.site, fn: s.fn, n: s.n })) }; });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.evaluate(() => { const S = window.__perf; S.draws.length = S.steps.length = 0; S.mode = 'time'; });
    await run(700);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const T = await p.evaluate(() => { const S = window.__perf; S.mode = 'plain'; return { d: S.draws.slice(2), u: S.steps.slice(2) }; });
    const F = r.frames, worst = (g) => Math.max(...F.map(g)), M = { gradients: worst((f) => f.gradients), shadowOrFilter: worst((f) => f.shadowSets + f.filterSets), readbacks: worst((f) => f.readbacks), drawImageScreens: worst((f) => f.drawImageArea / r.px), drawImageCalls: worst((f) => f.drawImage), fillStrokeCalls: worst((f) => f.fills + f.strokes), clips: worst((f) => f.clips), shrunkOver2_5x: worst((f) => f.shrunk) };
    const over = Object.entries(M).filter(([k, v]) => v > lim[k].max), mid = (v) => [...v].sort((a, z) => a - z)[v.length >> 1] ?? NaN;
    if (!F.length) { breaches++; console.log(`${orient} ${name}: NOT READ`); continue; }
    breaches += over.length;
    took.push([name, mid(T.d)]);
    console.log(orient.padEnd(9), name.padEnd(18), `fills and strokes ${M.fillStrokeCalls}, pictures ${M.drawImageCalls} (${M.drawImageScreens.toFixed(2)} screens), clips ${M.clips}, gradients ${M.gradients}, shadows ${M.shadowOrFilter} | 4x slower: draw ${mid(T.d).toFixed(1)} ms, worst ${Math.max(...T.d).toFixed(1)}; update ${mid(T.u).toFixed(1)}`, over.length ? `OVER: ${over.map(([k, v]) => `${k} ${v} > ${lim[k].max}`).join(', ')}` : 'ok');
    if (over.length) for (const s of r.sites.filter((q) => q.n['set shadowBlur>0'] || q.n.createLinearGradient || q.n.createRadialGradient).slice(0, 5)) console.log('   ', s.site, s.fn, JSON.stringify(s.n));
  }
  { const least = Math.min(...took.map((q) => q[1])); for (const [name, ms] of took) if (ms > least * 1.7 && ms > 20) { breaches++; console.log(`${orient} ${name}: ${ms.toFixed(1)} ms beside ${least.toFixed(1)}: SOMETHING IS MADE IN EVERY FRAME`); } }
  // (the same reading of a stage that ships, on this machine, at its start: the milliseconds mean something only beside it)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await p.evaluate(() => window.__play('7-3')); for (let i = 0; i < 16; i++) { await p.clock.runFor(250); await sleep(200); }
  await p.evaluate(() => { const e = window.__engine(), S = window.__perf; if (e.gov) { e.gov.takeUp = () => false; e.gov.feed = () => false; } if (!Object.hasOwn(e, 'render')) { const P = Object.getPrototypeOf(e), R = P.render; e.render = function (...a) { const t = S.realNow(); R.apply(this, a); if (S.mode === 'time') S.draws.push(S.realNow() - t); }; } });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => { const S = window.__perf; S.draws.length = 0; S.mode = 'time'; }); await run(1500);
  const d = await p.evaluate(() => { window.__perf.mode = 'plain'; return window.__perf.draws.slice(2); });
  console.log(orient.padEnd(9), '7-3, beside it'.padEnd(18), `4x slower: draw ${([...d].sort((a, z) => a - z)[d.length >> 1] ?? NaN).toFixed(1)} ms, worst ${Math.max(...d).toFixed(1)}`);
  await ctx.close();
}
await b.close(); stop();
console.log(breaches ? `GOLEM DRAW: FAIL (${breaches})` : 'GOLEM DRAW: PASS');
process.exit(breaches ? 1 : 0);
