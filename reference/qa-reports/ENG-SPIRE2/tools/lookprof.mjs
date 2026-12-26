// ENG-SPIRE2 job 5: a CPU profile of the real page while he stands on 4-9's look-down spot (x 35200, ring 6): where the look's long frame
// goes. node lookprof.mjs <url> <WxH> <x:y> <outfile.json>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, size = '412x915', at = '35200:780', out = '/tmp/lookprof.json'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number), [X, Y] = at.split(':').map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.addInitScript(() => { window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); }); });
await pg.goto(url, { timeout: 120000 }); await pg.waitForTimeout(2500);
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(`${url}?autostart=1&level=4-9`, { timeout: 180000 });
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
await pg.evaluate(async () => {
  const u = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)) ?? '/src/game/engine.ts';
  const { GameEngine } = await import(u);
  const P = GameEngine.prototype, re = P.render, up = P.update;
  window.__fr = [];
  P.update = function (...a) { window.__eng = this; return up.apply(this, a); };
  P.render = function (...a) { if (this.quality !== 0) { this.quality = 0; this.resizeCanvas(); } const t = performance.now(); const r = re.apply(this, a); window.__fr.push([t, performance.now() - t]); return r; };
});
await pg.waitForFunction(() => !!window.__eng, null, { timeout: 30000 });
const cdp = await ctx.newCDPSession(pg);
await cdp.send('Profiler.enable');
await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
await pg.evaluate(([x, y]) => { const p = window.__eng.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; window.__fr.length = 0; window.__t0 = performance.now(); }, [X, Y]);
await cdp.send('Profiler.start');
await pg.waitForTimeout(6000);
const { profile } = await cdp.send('Profiler.stop');
const fr = await pg.evaluate(() => window.__fr.map(([t, d]) => [Math.round(t - window.__t0), Math.round(d * 10) / 10]));
await b.close();
const worst = fr.reduce((a, f) => (f[1] > a[1] ? f : a), [0, 0]);
console.log(`frames ${fr.length}, worst draw ${worst[1]} ms at ${worst[0]} ms after he was put there; over 50: ${fr.filter((f) => f[1] > 50).map((f) => `${f[0]}:${f[1]}`).join(' ')}`);
// the samples inside the worst frame, by function (self), and by stack top-down (every function on the stack)
const nodes = new Map(profile.nodes.map((n) => [n.id, n]));
const parent = new Map(); for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
let t = profile.startTime; const self = new Map(), incl = new Map();
// (the profile's clock is the page's performance clock in microseconds, from the same origin in this headless page)
const t0p = profile.startTime;
const name = (n) => `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop().split('?')[0]}:${n.callFrame.lineNumber + 1}`;
let firstT = null;
for (let i = 0; i < profile.samples.length; i++) {
  t += profile.timeDeltas[i];
  firstT ??= t;
  const ms = (t - firstT) / 1000;
  // (the worst frame's window, measured on the profile's own clock from its start: the 6 s window starts as he is put there)
  if (ms < worst[0] - 5 || ms > worst[0] + worst[1] + 5) continue;
  let id = profile.samples[i]; const n = nodes.get(id);
  self.set(name(n), (self.get(name(n)) ?? 0) + 1);
  const seen = new Set();
  while (id) { const k = name(nodes.get(id)); if (!seen.has(k)) { incl.set(k, (incl.get(k) ?? 0) + 1); seen.add(k); } id = parent.get(id); }
}
const top = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${(v * 0.2).toFixed(1)} ms ${k}`).join('\n  ');
console.log(`in the worst frame, self:\n  ${top(self, 12)}\ninclusive:\n  ${top(incl, 25)}`);
fs.writeFileSync(out, JSON.stringify({ fr, worst }));
