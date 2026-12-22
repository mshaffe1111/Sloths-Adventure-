// ENG-SPIRE3 job 2 (b): the sideways look at 4-9 x 35200: every canvas call over 3 ms (on- and off-screen contexts), and a CPU profile of 1.5 s round the zoom-back spike (9.3-10.8 s after he is stood there). The "segs" line needs a temporary timing patch in engine.ts renderSpire (taken out again; not on the branch). node heroprof.mjs <url> <WxH>
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/spireprof.mjs')('playwright');
const [url, size] = process.argv.slice(2); const [W, H] = size.split('x').map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.addInitScript(() => {
  window.__slow = [];
  const nm = (x) => x instanceof HTMLImageElement ? (x.src.split('/').pop() || '').split('?')[0] : x ? `${x.constructor.name} ${x.width}x${x.height}` : String(x);
  for (const C of [CanvasRenderingContext2D, typeof OffscreenCanvasRenderingContext2D !== 'undefined' ? OffscreenCanvasRenderingContext2D : null]) {
    if (!C) continue;
    for (const m of ['drawImage', 'getImageData', 'putImageData', 'createPattern', 'fill', 'stroke', 'fillRect']) {
      const f = C.prototype[m]; if (!f) continue;
      C.prototype[m] = function (...a) { const t = performance.now(); const r = f.apply(this, a); const d = performance.now() - t; if (d > 3) window.__slow.push(`${Math.round(t)} ${C.name}.${m} ${d.toFixed(1)} ms ${m === 'drawImage' ? nm(a[0]) : ''} -> ${nm(this.canvas)}`); return r; };
    }
  }
  const cib = window.createImageBitmap; window.createImageBitmap = function (...a) { window.__slow.push(`${Math.round(performance.now())} createImageBitmap ${nm(a[0])}`); return cib.apply(this, a); };
  window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); }); });
await pg.goto(url); await pg.waitForTimeout(1500);
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(`${url}?autostart=1&level=4-9`, { timeout: 180000 });
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
await pg.evaluate(async () => { const u = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)); const { GameEngine } = await import(u); const P = GameEngine.prototype, up = P.update; P.update = function (...a) { window.__eng = this; return up.apply(this, a); }; });
await pg.waitForFunction(() => !!window.__eng, null, { timeout: 30000 });
await pg.evaluate(() => { const p = window.__eng.player; p.x = 35200; p.y = 780; p.vx = 0; p.vy = 0; globalThis.__segs = []; window.__slow = []; });
const cdp = await ctx.newCDPSession(pg);
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await pg.waitForTimeout(9300); await cdp.send('Profiler.start');
await pg.waitForTimeout(1500);
const { profile } = await cdp.send('Profiler.stop');
const byId = new Map(profile.nodes.map((n) => [n.id, n])); const par = new Map(); for (const n of profile.nodes) for (const c of n.children ?? []) par.set(c, n.id);
const cnt = new Map(); for (const s of profile.samples) cnt.set(s, (cnt.get(s) ?? 0) + 1);
const self = new Map(), incl = new Map();
for (const [id, c] of cnt) { const n = byId.get(id); const k = `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop().split('?')[0]}:${n.callFrame.lineNumber + 1}`; self.set(k, (self.get(k) ?? 0) + c);
  const seen = new Set(); for (let x = id; x !== undefined; x = par.get(x)) { const m = byId.get(x); const kk = `${m.callFrame.functionName || '(anon)'} ${m.callFrame.url.split('/').pop().split('?')[0]}:${m.callFrame.lineNumber + 1}`; if (!seen.has(kk)) { seen.add(kk); incl.set(kk, (incl.get(kk) ?? 0) + c); } } }
console.log('SELF', [...self].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${(v * 0.2).toFixed(0)}ms ${k}`).join(' | '));
console.log('INCL', [...incl].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => `${(v * 0.2).toFixed(0)}ms ${k}`).join(' | '));
console.log((await pg.evaluate(() => globalThis.__segs)).join('\n'));
console.log((await pg.evaluate(() => window.__slow.slice(-40))).join('\n'));
await b.close();
