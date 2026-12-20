// ENG-SPIRE2 job 5: where the look-down's long frame goes, by the engine's own methods: every GameEngine method wrapped with a timer
// (inclusive ms per frame); he is stood on the look spot and the worst frame's methods printed, and the frame's draw calls by kind.
// node lookmeth.mjs <url> <WxH> <x:y> [stage]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, size = '412x915', at = '35200:780', stage = '4-9'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number), [X, Y] = at.split(':').map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.addInitScript(() => { window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); }); });
await pg.goto(url, { timeout: 120000 }); await pg.waitForTimeout(2500);
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(`${url}?autostart=1&level=${stage}`, { timeout: 180000 });
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
await pg.evaluate(async () => {
  const u = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)) ?? '/src/game/engine.ts';
  const { GameEngine } = await import(u);
  const P = GameEngine.prototype;
  window.__cur = new Map(); window.__frames = [];
  for (const k of Object.getOwnPropertyNames(P)) {
    const d = Object.getOwnPropertyDescriptor(P, k);
    if (!d || typeof d.value !== 'function' || k === 'constructor') continue;
    const f = d.value;
    P[k] = function (...a) { const t = performance.now(); try { return f.apply(this, a); } finally { const m = window.__cur; m.set(k, (m.get(k) ?? 0) + performance.now() - t); if (k === 'update') window.__eng = this; } };
  }
  const re = P.render;
  P.render = function (...a) {
    if (this.quality !== 0) { this.quality = 0; this.resizeCanvas(); }
    window.__cur = new Map();
    const t = performance.now(); const r = re.apply(this, a); const d = performance.now() - t;
    if (window.__on) window.__frames.push({ t: Math.round(t - window.__t0), d: Math.round(d * 10) / 10, zoom: +this.zoom.toFixed(4), top: [...window.__cur].sort((x, y) => y[1] - x[1]).slice(0, 14).map(([k, v]) => `${k} ${v.toFixed(1)}`) });
    return r;
  };
});
await pg.waitForFunction(() => !!window.__eng, null, { timeout: 30000 });
await pg.evaluate(([x, y]) => { const p = window.__eng.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; window.__t0 = performance.now(); window.__on = true; }, [X, Y]);
await pg.waitForTimeout(6000);
const fr = await pg.evaluate(() => window.__frames);
await b.close();
const sorted = [...fr].sort((a, b2) => b2.d - a.d);
console.log(`frames ${fr.length}; over 50 ms: ${fr.filter((f) => f.d > 50).map((f) => `${f.t}:${f.d}`).join(' ')}`);
for (const f of sorted.slice(0, 3)) console.log(`frame at ${f.t} ms: ${f.d} ms, zoom ${f.zoom}\n   ${f.top.join(' | ')}`);
const med = fr[fr.length >> 1];
console.log(`a usual frame (at ${med.t}): ${med.d} ms, zoom ${med.zoom}\n   ${med.top.join(' | ')}`);
console.log(`zoom over time: ${fr.filter((_, i) => i % 6 === 0).map((f) => `${f.t}:${f.zoom}`).join(' ')}`);
