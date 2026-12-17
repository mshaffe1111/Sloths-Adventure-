// scratch: CPU profile of the game pinned at one spot (the real game on its dev server), self time by function and file:line.
// node mistprof.mjs <repo root> <stage> <x> <port> <WxH> [seconds]
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [root, stage, xs, portS, size, secS] = process.argv.slice(2);
const X = Number(xs), port = Number(portS), [W, H] = size.split('x').map(Number), SECS = Number(secS || 4);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); } catch { /* none */ } });
const page = await ctx.newPage();
await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
await sleep(2500);
let ok = false;
for (let tries = 0; tries < 6 && !ok; tries++) {
  await page.evaluate((s) => window.__play(s, 1), stage).catch(() => {});
  await sleep(5000);
  ok = await page.evaluate((s) => { const e = window.__engine(); return !!(e && e.currentStage?.config?.id === s); }, stage).catch(() => false);
}
if (!ok) { console.log('NOT BUILT'); process.exit(1); }
await sleep(2500);
const skip = page.getByText('Skip tips');
if (await skip.count().catch(() => 0)) await skip.first().click({ timeout: 3000 }).catch(() => {});
if (process.env.MISTPROF_SKIP === 'puffs') await page.evaluate(() => { window.__skipPuffs = true; });
await page.evaluate((X) => {
  const e = window.__engine(), p = e.player;
  const R = Object.getPrototypeOf(e).render;
  const under = e.platforms.filter((q) => !q.broken && X >= q.x && X <= q.x + q.width).sort((a, c) => a.y - c.y)[0];
  window.__pin = { x: X, y: under ? under.y : 580 };
  window.__rt = [];
  window.__sec = {};
  window.__flush = true;
  // (MISTPROF_SKIP=puffs: the 128-px puff images are not drawn, to split the bank's cost)
  if (window.__skipPuffs) {
    const di = e.ctx.drawImage.bind(e.ctx);
    let n = 0;
    e.ctx.drawImage = (img, ...a) => { if (img && img.width === 128 && img.height === 128) { n++; return; } return di(img, ...a); };
    window.__puffN = () => n;
  }
  // (q0, as the perf harness plays it; and each mist draw timed on its own)
  const w4 = e.w4;
  for (const name of ['drawBack', 'drawMistBank', 'drawBank', 'drawFront']) {
    const f = w4 && w4[name];
    if (typeof f !== 'function') continue;
    // (a 1-px read before and after forces the canvas to draw what it has queued: the time between is this section's raster too)
    const flush = () => { try { e.ctx.getImageData(0, 0, 1, 1); } catch { /* none */ } };
    w4[name] = function (...a) { if (window.__flush) flush(); const t0 = performance.now(); const r = f.apply(this, a); if (window.__flush) flush(); (window.__sec[name] ??= []).push(performance.now() - t0); return r; };
  }
  e.render = function () {
    if (this.quality !== 0) { this.quality = 0; this.resizeCanvas(); }
    const pin = window.__pin, p = this.player;
    if (pin && p) { p.x = pin.x; p.y = pin.y; p.vx = 0; p.vy = 0; p.grounded = true; p.hanging = false; if (this.lives < 5) this.lives = 9; p.hp = p.maxHp; }
    const t0 = performance.now();
    R.call(this);
    window.__rt.push(performance.now() - t0);
  };
  for (const h of e.currentStage.proto?.hints ?? []) h.shown = true;
}, X);
await sleep(3000);
await page.evaluate(() => { window.__engine().clearGuide?.(); window.__rt = []; window.__sec = {}; });
const cdp = await ctx.newCDPSession(page);
await cdp.send('Profiler.enable');
await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
await cdp.send('Profiler.start');
await sleep(SECS * 1000);
const { profile } = await cdp.send('Profiler.stop');
const rt = await page.evaluate(() => window.__rt.slice());
const sec = await page.evaluate(() => window.__sec);
for (const [k, v] of Object.entries(sec)) { const a = v.slice().sort((x, y) => x - y); const per = v.length / Math.max(1, rt.length); console.log('section', k, 'calls/frame', per.toFixed(1), 'median ms', a[a.length >> 1].toFixed(2), 'sum/frame ms', (v.reduce((t, x) => t + x, 0) / Math.max(1, rt.length)).toFixed(2)); }
const st = await page.evaluate(() => { const e = window.__engine(); return { build: typeof Object.getPrototypeOf(e.w4).bankShape === 'function' ? (typeof e.mistU === 'number' ? 'eng-mist' : '?') : 'old', cam: [Math.round(e.camera.x), Math.round(e.camera.y)], vw: Math.round(e.camera.viewportWidth), q: e.quality, canvas: `${e.canvas.width}x${e.canvas.height}` }; });
rt.sort((a, b) => a - b);
console.log('state', JSON.stringify(st), 'frames', rt.length, 'render ms median', rt[rt.length >> 1]?.toFixed(2), 'p90', rt[Math.floor(rt.length * 0.9)]?.toFixed(2));
// self time per node (function + url:line), and total
const dt = profile.timeDeltas, samples = profile.samples;
const self = new Map();
for (let i = 0; i < samples.length; i++) self.set(samples[i], (self.get(samples[i]) ?? 0) + (dt[i] ?? 0));
const by = new Map();
let total = 0;
for (const n of profile.nodes) {
  const us = self.get(n.id) ?? 0;
  total += us;
  const cf = n.callFrame;
  const key = `${cf.functionName || '(anon)'} ${cf.url.replace(/^.*\/src\//, 'src/').replace(/\?.*$/, '')}:${cf.lineNumber + 1}`;
  by.set(key, (by.get(key) ?? 0) + us);
}
const top = [...by].sort((a, b) => b[1] - a[1]).slice(0, 30);
for (const [k, us] of top) console.log(`${(us / 1000).toFixed(0).padStart(6)} ms  ${(100 * us / total).toFixed(1).padStart(5)}%  ${k}`);
// inclusive time of the w4 / mist functions: walk parents
const parent = new Map();
for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
const nodeBy = new Map(profile.nodes.map((n) => [n.id, n]));
const incl = new Map();
for (const [id, us] of self) {
  const seen = new Set();
  for (let cur = id; cur !== undefined; cur = parent.get(cur)) {
    const cf = nodeBy.get(cur).callFrame;
    const key = `${cf.functionName || '(anon)'} ${cf.url.replace(/^.*\/src\//, 'src/').replace(/\?.*$/, '')}`;
    if (seen.has(key)) continue;
    seen.add(key);
    incl.set(key, (incl.get(key) ?? 0) + us);
  }
}
console.log('--- inclusive (top 30)');
for (const [k, us] of [...incl].sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(`${(us / 1000).toFixed(0).padStart(6)} ms  ${(100 * us / total).toFixed(1).padStart(5)}%  ${k}`);
await browser.close();
try { process.kill(-vite.pid, 'SIGTERM'); } catch { vite.kill(); }
process.exit(0);
