// ENG-ZOOMFLUSH: one spot's frames (he is put at x:y and stands still), every render timed with the zoom; prints each frame over 50 ms
// after the first second and the worst one, plus the zoom path. node zf.mjs <url> <WxH> <x:y | - (where the stage puts him)> [stage] [secs]
// env: GPUPROF=1 (?ctest=1&gpuprof=1), Q=<n> (pin the picture's quality), TRACE=<file> (a Chrome trace with raster categories over the run),
//      ZOOMEASE=<lo> (no look zone: drive the engine's zoom itself, 1 -> lo -> 1 by the same ease, on any stage; see the zoom hook below)
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/spireprof.mjs')('playwright');
const [url, size = '915x412', at = '35200:780', stage = '4-9', secs = '12'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number), [X, Y] = at.split(':').map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
pg.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await pg.addInitScript(() => { window.__first = [];
  // (the first draw of each picture file after he is put there: which sheet a slow frame drew for the first time)
  const di = CanvasRenderingContext2D.prototype.drawImage, seen = new Set();
  CanvasRenderingContext2D.prototype.drawImage = function (...a) { const s = a[0];
    const n = s instanceof HTMLImageElement ? (s.src.split('/').pop() || '').split('?')[0] : s instanceof ImageBitmap ? `ImageBitmap ${s.width}x${s.height}${s.width === 1712 && s.height === 2310 ? ' (idle-yawn)' : ''}` : s && s.constructor ? s.constructor.name : '';
    if (s instanceof HTMLImageElement) (window.__imgs ??= new Map()).set(n, s);
    if (window.__on && n && !seen.has(n)) { seen.add(n); window.__first.push(`${Math.round(performance.now() - window.__t0)} ${n}`); }
    return di.apply(this, a); };
  window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); }); });
await pg.goto(url, { timeout: 120000 }); await pg.waitForTimeout(2500);
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
let cdp;
const traceOn = async () => { cdp = await ctx.newCDPSession(pg);
  await cdp.send('Tracing.start', { transferMode: 'ReturnAsStream', traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'cc', 'disabled-by-default-cc.debug', 'skia', 'disabled-by-default-skia', 'gpu', 'blink', 'blink.canvas', 'v8.execute', 'toplevel', 'viz', 'benchmark', 'blink.user_timing'] } }); };
// (TRACE_EARLY=1: the trace from before the stage opens, so its load and warm-up decodes are in it too)
if (process.env.TRACE && process.env.TRACE_EARLY) await traceOn();
await pg.goto(`${url}?autostart=1&level=${stage}${process.env.GPUPROF ? '&ctest=1&gpuprof=1' : ''}`, { timeout: 180000 });
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
await pg.evaluate(async ([pinQ, ease]) => {
  const u = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)) ?? '/src/game/engine.ts';
  const { GameEngine } = await import(u);
  const P = GameEngine.prototype, up = P.update, re = P.render;
  window.__rows = []; window.__on = false;
  P.update = function (...a) { window.__eng = this;
    const r = up.apply(this, a);
    // (ZOOMEASE: the engine's own zoom path, applyZoom, with one more factor on top: 1 for 1 s, eased to lo over 2 s, held 2 s, back over 2 s)
    if (ease && window.__on) { const s = (performance.now() - window.__t0) / 1000; const sm = (v) => v * v * (3 - 2 * v);
      const f = s < 1 ? 0 : s < 3 ? sm((s - 1) / 2) : s < 5 ? 1 : s < 7 ? 1 - sm((s - 5) / 2) : 0;
      this.frameWide = 1 / (1 - (1 - ease) * f); this.applyZoom(); }
    return r; };
  P.render = function (...a) { if (pinQ !== null && this.quality !== pinQ) { this.quality = pinQ; this.resizeCanvas(); }
    const t = performance.now(); const r = re.apply(this, a); const d = performance.now() - t;
    if (window.__on) window.__rows.push([Math.round(t - window.__t0), Math.round(d * 10) / 10, Math.round(this.zoom * 1000) / 1000, this.quality]);
    return r; };
}, [process.env.Q !== undefined ? Number(process.env.Q) : null, process.env.ZOOMEASE ? Number(process.env.ZOOMEASE) : 0]);
await pg.waitForFunction(() => !!window.__eng, null, { timeout: 30000 });
if (process.env.TRACE && !process.env.TRACE_EARLY) await traceOn();
await pg.evaluate(([x, y]) => { const p = window.__eng.player; if (!Number.isNaN(x)) { p.x = x; p.y = y; p.vx = 0; p.vy = 0; } window.__t0 = performance.now(); performance.mark('zf-put'); window.__on = true; }, [X, Y]);
// (REWARM=<ms>: at that time after he is put there, Pokey's clip sheets are each drawn once, 4x4 px, onto a scratch canvas, timed: the
//  stage-ready warm-up's draw, again; if the slow frame is that sheet's decode, it moves to this moment)
if (process.env.REWARM) { await pg.waitForTimeout(Number(process.env.REWARM));
  console.log('  rewarm:', await pg.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); const out = [];
    for (const [n, im] of window.__imgs) if (/^(idle-yawn|look-around|belly-scratch|wave)\.webp$/.test(n)) { const t = performance.now(); c.drawImage(im, 0, 0, 4, 4, 0, 0, 4, 4); c.getImageData(0, 0, 1, 1); out.push(`${n} ${(performance.now() - t).toFixed(1)} ms`); }
    return out.join(', '); }));
  await pg.waitForTimeout(Number(secs) * 1000 - Number(process.env.REWARM)); }
else await pg.waitForTimeout(Number(secs) * 1000);
const rows = await pg.evaluate(() => { window.__on = false; return window.__rows; });
if (cdp) { const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); const { stream } = await done;
  const out = fs.createWriteStream(process.env.TRACE); for (;;) { const { data, eof, base64Encoded } = await cdp.send('IO.read', { handle: stream, size: 1 << 20 }); out.write(base64Encoded ? Buffer.from(data, 'base64') : data); if (eof) break; } out.end(); await cdp.send('IO.close', { handle: stream }); }
console.log(`  first draws: ${(await pg.evaluate(() => window.__first)).join(', ')}`);
const after = rows.filter((r) => r[0] > 1000);
const worst = after.reduce((m, r) => (r[1] > m[1] ? r : m), [0, 0, 0, 0]);
const minZ = Math.min(...rows.map((r) => r[2]));
for (const r of after.filter((r) => r[1] > 50)) console.log(`  over 50: t ${r[0]} ms render ${r[1]} ms zoom ${r[2]} q${r[3]}`);
const ix = rows.indexOf(worst);
console.log(`  around worst: ${rows.slice(Math.max(0, ix - 3), ix + 4).map((r) => `${r[0]}:${r[1]}@${r[2]}`).join(' ')}`);
console.log(`RESULT ${stage} ${size}${process.env.GPUPROF ? ' gpuprof' : ''}${process.env.Q !== undefined ? ` q${process.env.Q}` : ''}${process.env.ZOOMEASE ? ` ease${process.env.ZOOMEASE}` : ''}${process.env.REWARM ? ` rewarm@${process.env.REWARM}` : ''}: frames ${rows.length}, after 1 s worst ${worst[1]} ms at t ${worst[0]} zoom ${worst[2]}, over 50 ms ${after.filter((r) => r[1] > 50).length}, zoom min ${minZ}`);
await b.close();
