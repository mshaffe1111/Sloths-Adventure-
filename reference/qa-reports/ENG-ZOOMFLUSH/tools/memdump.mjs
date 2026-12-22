// ENG-ZOOMFLUSH: the page's memory a few seconds into play (Chrome's own memory dump, memory-infra, as chrome://tracing takes it): the
// renderer's private footprint and its top allocators (discardable = the browser's decoded-image cache that can be thrown away; malloc and
// partition_alloc hold an ImageBitmap's pixels and canvases' backing). node memdump.mjs <url> <WxH> <x:y | -> <stage> <secs before the dump>
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/spireprof.mjs')('playwright');
const [url, size = '915x412', at = '-', stage = '4-9', secs = '8'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number), [X, Y] = at.split(':').map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.addInitScript(() => { window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); }); });
await pg.goto(url, { timeout: 120000 }); await pg.waitForTimeout(2500);
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(`${url}?autostart=1&level=${stage}`, { timeout: 180000 });
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
await pg.evaluate(async () => { const u = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)) ?? '/src/game/engine.ts';
  const { GameEngine } = await import(u); const P = GameEngine.prototype, up = P.update; P.update = function (...a) { window.__eng = this; return up.apply(this, a); }; });
await pg.waitForFunction(() => !!window.__eng, null, { timeout: 30000 });
await pg.evaluate(([x, y]) => { const p = window.__eng.player; if (!Number.isNaN(x)) { p.x = x; p.y = y; p.vx = 0; p.vy = 0; } }, [X, Y]);
await pg.waitForTimeout(Number(secs) * 1000);
const cdp = await ctx.newCDPSession(pg);
const ev = [];
cdp.on('Tracing.dataCollected', (m) => ev.push(...m.value));
await cdp.send('Tracing.start', { traceConfig: { includedCategories: ['disabled-by-default-memory-infra'], memoryDumpConfig: { triggers: [] } } });
const r = await cdp.send('Tracing.requestMemoryDump', { deterministic: true, levelOfDetail: 'detailed' });
const done = new Promise((res) => cdp.once('Tracing.tracingComplete', res)); await cdp.send('Tracing.end'); await done;
const mb = (h) => (h ? Number(BigInt('0x' + h)) / 1e6 : 0);
const dumps = ev.filter((e) => e.ph === 'v' && e.args?.dumps);
const procName = new Map(ev.filter((e) => e.ph === 'M' && e.name === 'process_name').map((e) => [e.pid, e.args.name]));
for (const d of dumps) {
  const nm = procName.get(d.pid) ?? String(d.pid); if (!/Renderer/i.test(nm)) continue;
  const tot = d.args.dumps.process_totals ?? {};
  const al = d.args.dumps.allocators ?? {};
  const top = (k) => { const a = al[k]; return a?.attrs?.size ? mb(a.attrs.size.value) : 0; };
  const keys = ['discardable', 'malloc', 'partition_alloc', 'skia', 'cc', 'canvas', 'blink_gc', 'v8', 'gpu', 'web_cache', 'blink_objects'];
  console.log(`MEM ${stage} ${size} ${at} +${secs}s ok=${r.success}: renderer private footprint ${mb(tot.private_footprint_bytes).toFixed(0)} MB | ${keys.map((k) => `${k} ${top(k).toFixed(0)}`).join(' | ')} MB`);
}
await b.close();
