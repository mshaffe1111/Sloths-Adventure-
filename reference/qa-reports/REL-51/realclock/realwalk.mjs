// realwalk.mjs <port> <stage> <how> [over=60] [out.json]: the level walked WHOLE on the real clock, one page (pairwalk.mjs's own road and
// pace, 285 units a second): every gap between two screen frames and every long task, by place, and what each long task held (inclusive ms by function)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, id, how, over = '60', out] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const p = await ctx.newPage();
p.on('pageerror', (e) => { if (!/AudioParam/.test(e.message)) console.log('PAGEERROR', e.message.slice(0, 160)); });
await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
for (let i = 0; i < 600 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
let ok = false;
for (let k = 0; k < 12 && !ok; k++) { await p.evaluate((s) => window.__play(s, 1), id).catch(() => {}); await sleep(3500); ok = await p.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false); }
if (!ok) { console.log('NOT BUILT'); process.exit(2); }
await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 25000 }).catch(() => {});
await sleep(1500);
const cdp = await ctx.newCDPSession(p);
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 700 }); await cdp.send('Profiler.start');
const r = await p.evaluate(async () => {
  const s0 = performance.now(); (function zzSync() { while (performance.now() - s0 < 14); })();
  const e = window.__engine(), W = e.currentStage.config.levelWidth, H = e.currentStage.config.levelHeight, solid = e.platforms.filter((q) => q.type === 'solid' && q.width > 60);
  const floorAt = (x, y) => solid.filter((q) => q.x <= x && q.x + q.width >= x).sort((a, c) => Math.abs(a.y - y) - Math.abs(c.y - y))[0]?.y ?? y;
  const path = []; let x = e.player.x, y = e.player.y; const tall = H > W * 0.6, end = Math.min(W - 700, (e.currentStage.exitTotemX ?? W) - 500);
  if (tall) {
    const l = e.platforms.filter((q) => q.width > 40 && q.y < e.player.y + 60).sort((a, c) => c.y - a.y).map((q) => [q.x + q.width / 2, q.y]);
    for (const [u, v] of l) { const d = Math.hypot(u - x, v - y), k = Math.max(1, Math.round(d / 9.5)); for (let i = 1; i <= k; i++) path.push([x + (u - x) * i / k, y + (v - y) * i / k]); x = u; y = v; }
  } else for (; x < end; x += 9.5) { const f = floorAt(x, y); y += Math.max(-30, Math.min(30, f - y)); path.push([x, y]); }
  const tasks = []; let at = path[0];
  new PerformanceObserver((l) => { for (const t of l.getEntries()) tasks.push([Math.round(t.startTime), Math.round(t.duration), Math.round(at[0]), Math.round(at[1])]); }).observe({ entryTypes: ['longtask'] });
  const gaps = []; let last = await new Promise(requestAnimationFrame), u = 0;
  while (u < path.length - 1) {
    const n = await new Promise(requestAnimationFrame), dt = n - last; last = n;
    gaps.push([+dt.toFixed(1), Math.round(at[0]), Math.round(at[1])]);
    u = Math.min(path.length - 1, u + Math.min(100, dt) * 30 / 1000); at = path[Math.floor(u)];
    if (e.lives < 9) e.lives = 9;
    Object.assign(e.player, { x: at[0], y: at[1], vx: tall ? 0 : 285, vy: 0, grounded: true, climbing: false, hanging: false });
  }
  await new Promise((q) => setTimeout(q, 200));
  return { s0, tall, n: path.length, tasks, gaps, q: e.quality };
});
const { profile } = await cdp.send('Profiler.stop');
const by = new Map(profile.nodes.map((n) => [n.id, n])), up = new Map();
for (const n of profile.nodes) for (const c of n.children || []) up.set(c, n.id);
const nm = (i) => { const f = by.get(i).callFrame; return `${f.functionName || '(anon)'} ${(f.url || '').replace(/^.*\/src\//, '').replace(/^game\//, '').replace(/\?.*$/, '')}`.trim(); };
const T = []; let t = profile.startTime;
profile.samples.forEach((s, i) => { t += profile.timeDeltas[i]; T.push([t / 1000, s]); });
const syn = T.find(([, s]) => { for (let k = s; k !== undefined; k = up.get(k)) if (nm(k).startsWith('zzSync')) return true; return false; }), off = syn[0] - r.s0;
const g = r.gaps.map((q) => q[0]).sort((a, c) => a - c);
console.log(`${id} ${how}${r.tall ? ' (tall)' : ''}: ${g.length} screen frames, gap middle ${g[g.length >> 1]} p95 ${g[Math.floor(g.length * 0.95)]} p99 ${g[Math.floor(g.length * 0.99)]} worst ${g.at(-1)} ms, quality ended at ${r.q}`);
console.log('  gaps of 80 ms or more:', r.gaps.filter((q) => q[0] >= 80).map((q) => `${q[0]}@${q[1]},${q[2]}`).join(' ') || 'none');
for (const [a, d, x, y] of r.tasks.filter((q) => q[1] >= +over).sort((p1, q) => q[1] - p1[1]).slice(0, 14)) {
  const inc = {};
  T.forEach(([ts, s], i) => { const q = ts - off; if (q < a || q > a + d) return; const dt = (T[i + 1]?.[0] ?? ts) - ts, seen = new Set(); for (let k = s; k !== undefined; k = up.get(k)) { const n = nm(k); if (seen.has(n)) continue; seen.add(n); inc[n] = (inc[n] || 0) + dt; } });
  console.log(`  ${d} ms at x ${x} y ${y}:`, Object.entries(inc).filter(([k, v]) => v > d * 0.12 && !/^\(root|GameEngine.loop|^render engine|drawProtoScene|^\(anon\) *$/.test(k)).sort((p1, q) => q[1] - p1[1]).slice(0, 9).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(' | '));
}
if (out) fs.writeFileSync(out, JSON.stringify(r));
await b.close();
