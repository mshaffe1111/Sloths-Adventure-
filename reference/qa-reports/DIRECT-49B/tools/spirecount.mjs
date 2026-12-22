// DIRECT-49B COPY of tools/perf/spireprof.mjs that also COUNTS setTransform and drawImage calls a frame (the wrappers cost time: for the
// counts only, never the timing). Prints SPIRECOUNT <tag> setTransform p50/max, drawImage p50/max a frame.
// node tools/perf/spireprof.mjs <dev server url> <fixture word | stage id> <WxH> <cpu throttle> <seconds> <outdir> [shot]
// ENG-49A's frame-time proof (PERFORMANCE-RULES §1): the real page in headless Chromium at DPR 2 (q0), a phone viewport, the stage opened
// by `?fixture=<word>` (a toy) or `?autostart=1&level=<id>` (a stage of the game), CDP CPU throttle (4 stands in for a low phone).
// A scripted walk (Right held, a jump every 1.1 s) for <seconds> after 1 s settling; every frame the engine's own update and render are
// timed (performance.now round GameEngine.prototype.update/render, as the page bot patches update), the rAF gaps and the picture's
// quality (0 = q0); SPIREPROF_Q=<0|1|2> pins the picture at that quality (the frame governor is overruled each frame, as run.mjs's
// PERF_Q does), for a like-for-like A/B. SPIREPROF_AT=<x>:<y> times one spot instead of the walk: he stands there, still (ENG-49B). Prints one summary line and writes <outdir>/<tag>.json; with `shot`, a still at the end (<outdir>/<tag>.png).
// HEADLESS NUMBERS ARE CPU AND CALL-COUNT NUMBERS: this container has no phone GPU (Chromium draws in software here).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
// (the container's Playwright, found the way require finds it: frameprof.cjs's way)
const { chromium } = createRequire(import.meta.url)('playwright');

const [base, which, size = '412x915', thr = '1', secs = '20', outdir = '/tmp', shot] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const toy = !/^\d+-\d+$/.test(which);
const tag = `${which}-${size}-x${thr}${process.env.SPIREPROF_Q ? `-q${process.env.SPIREPROF_Q}` : ''}${process.env.SPIREPROF_AT ? `-at${process.env.SPIREPROF_AT.replace(':', '_')}` : ''}${process.env.SPIREPROF_DISMISS ? '-nocard' : ''}${process.env.SPIREPROF_CPUPROF ? '-prof' : ''}`;
fs.mkdirSync(outdir, { recursive: true });

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.addInitScript(() => {
  window.__live = -1;
  addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); });
});
pg.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await pg.goto(base, { timeout: 120000 });
await pg.waitForTimeout(2500);
// (every story seen, so a stage opens straight into play: as frameprof.cjs does)
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(toy ? `${base}?fixture=${which}` : `${base}?autostart=1&level=${which}`, { timeout: 180000 });
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
// the timing, round the engine's own update and render (the same module the page runs: Vite serves one copy)
await pg.evaluate(async () => {
  // (the URL the page itself loaded: after a file changes, the dev server serves it as engine.ts?t=..., another copy of the module)
  const url = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)) ?? '/src/game/engine.ts';
  const { GameEngine } = await import(url);
  const P = GameEngine.prototype, up = P.update, re = P.render;
  window.__st = { upd: 0, rows: [], on: false, eng: null, cnt: [] };
  const C = CanvasRenderingContext2D.prototype, st0 = C.setTransform, di0 = C.drawImage;
  window.__c = { st: 0, di: 0 };
  C.setTransform = function (...a) { window.__c.st++; return st0.apply(this, a); };
  C.drawImage = function (...a) { window.__c.di++; return di0.apply(this, a); };
  P.update = function (...a) { const t = performance.now(); const r = up.apply(this, a); window.__st.upd += performance.now() - t; window.__st.eng = this; return r; };
  P.render = function (...a) {
    if (window.__pinQ !== undefined && this.quality !== window.__pinQ) { this.quality = window.__pinQ; this.resizeCanvas(); }
    window.__c.st = 0; window.__c.di = 0;
    const t = performance.now(); const r = re.apply(this, a); const d = performance.now() - t;
    if (window.__st.on) window.__st.cnt.push([window.__c.st, window.__c.di]);
    const s = window.__st;
    if (s.on) s.rows.push([Math.round(t * 10) / 10, Math.round(s.upd * 100) / 100, Math.round(d * 100) / 100, this.quality]);
    s.upd = 0;
    return r;
  };
});
if (process.env.SPIREPROF_Q) await pg.evaluate((q) => { window.__pinQ = q; }, Number(process.env.SPIREPROF_Q));
const cdp = await ctx.newCDPSession(pg);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(thr) });
// (SPIREPROF_AT=<x>:<y>: he is stood there (his feet), still, no key held, and the view settles first: one spot's frame, e.g. 4-76's
//  crown over her ledge, ENG-49B. Unset: the scripted walk)
const at = process.env.SPIREPROF_AT ? process.env.SPIREPROF_AT.split(':').map(Number) : null;
if (at) {
  await pg.waitForFunction(() => !!window.__st.eng, null, { timeout: 30000 });
  await pg.evaluate(([x, y]) => { const p = window.__st.eng.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.facing = 1; }, at);
  await pg.waitForTimeout(2500);
}
await pg.waitForTimeout(1000);
// (SPIREPROF_DISMISS=1: Dot's card, if one is up, tapped away first (a tap on it clears it, DotGuide.tsx), so the frame is timed with no
//  card; unset, a card up stays up. Either way the summary says whether one was up when the timing began: ENG-47DRAW)
const cardUp = () => pg.evaluate(() => [...document.querySelectorAll('[aria-labelledby]')].some((el) => el.getBoundingClientRect().height > 0 && /-l$/.test(el.getAttribute('aria-labelledby') || '')));
if (process.env.SPIREPROF_DISMISS) for (let i = 0; i < 6 && (await cardUp()); i++) {
  await pg.evaluate(() => { const el = [...document.querySelectorAll('[aria-labelledby]')].find((q) => /-l$/.test(q.getAttribute('aria-labelledby') || '') && q.getBoundingClientRect().height > 0); if (el) { const r = el.getBoundingClientRect(); for (const t of ['pointerdown', 'pointerup', 'click']) el.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, pointerId: 1, isPrimary: true })); } });
  await pg.waitForTimeout(700);
}
const card = await cardUp();
// (SPIREPROF_CPUPROF=1: a sampled CPU profile over the timed window, its self time summed by function and file: what the frame's time
//  is spent on, by call site (ENG-47DRAW, 4-5's fall foot))
if (process.env.SPIREPROF_CPUPROF) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); }
await pg.evaluate(() => { window.__st.on = true; });
const t0 = Date.now();
if (at) await pg.waitForTimeout(Number(secs) * 1000);
else {
  await pg.keyboard.down('ArrowRight');
  while (Date.now() - t0 < Number(secs) * 1000) {
    await pg.keyboard.down('Space');
    await pg.waitForTimeout(260);
    await pg.keyboard.up('Space');
    await pg.waitForTimeout(840);
  }
  await pg.keyboard.up('ArrowRight');
}
const rows = await pg.evaluate(() => { window.__st.on = false; return window.__st.rows; });
{ const cnt = await pg.evaluate(() => window.__st.cnt); const med = (a) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
  console.log(`SPIRECOUNT ${which} ${size} ${process.env.SPIREPROF_AT ?? 'walk'} frames=${cnt.length} setTransform/frame p50=${med(cnt.map((c) => c[0]))} max=${Math.max(...cnt.map((c) => c[0]))} drawImage/frame p50=${med(cnt.map((c) => c[1]))} max=${Math.max(...cnt.map((c) => c[1]))}`); }
let prof = null;
if (process.env.SPIREPROF_CPUPROF) {
  const { profile } = await cdp.send('Profiler.stop');
  const byId = new Map(profile.nodes.map((n) => [n.id, n]));
  const self = new Map();
  let total = 0;
  for (let i = 0; i < profile.samples.length; i++) {
    const n = byId.get(profile.samples[i]), dt = (profile.timeDeltas[i] || 0) / 1000;
    total += dt;
    const f = n.callFrame, file = (f.url || '').replace(/^https?:\/\/[^/]+/, '').replace(/\?.*$/, '');
    const k = `${f.functionName || '(anon)'} ${file || '(native)'}`;
    self.set(k, (self.get(k) || 0) + dt);
  }
  // (a native call's time (a canvas call: the raster work lands on the call that flushes it) by its JS caller: function, file and the
  //  generated line:column, mapped to the source below)
  const parent = new Map();
  for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
  const byCaller = new Map();
  for (let i = 0; i < profile.samples.length; i++) {
    const n = byId.get(profile.samples[i]);
    if (n.callFrame.url) continue;
    const name = n.callFrame.functionName;
    if (!/^(save|restore|drawImage|fill|stroke|clip|fillRect|getImageData)$/.test(name)) continue;
    const pn = byId.get(parent.get(n.id));
    const f = pn ? pn.callFrame : null;
    const k = f ? `${name} <- ${f.functionName || '(anon)'} ${f.url.replace(/^https?:\/\/[^/]+/, '').replace(/\?.*$/, '')}:${f.lineNumber + 1}:${f.columnNumber + 1}` : `${name} <- ?`;
    byCaller.set(k, (byCaller.get(k) || 0) + (profile.timeDeltas[i] || 0) / 1000);
  }
  prof = { totalMs: +total.toFixed(1), self: [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, v]) => [k, +v.toFixed(1), +((100 * v) / total).toFixed(1)]),
    natives: [...byCaller.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => [k, +v.toFixed(1), +((100 * v) / total).toFixed(1)]) };
}
if (!rows.length) console.log('NO FRAMES: the timing hook never ran (the page loaded another copy of engine.ts?)');
const hero = await pg.evaluate(() => { const e = window.__st.eng; return e ? { x: Math.round(e.player.x), y: Math.round(e.player.y), zoom: e.zoom } : null; });
if (shot) await pg.screenshot({ path: path.join(outdir, `${tag}.png`) });
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
await b.close();

const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const work = rows.map((r) => r[1] + r[2]), draw = rows.map((r) => r[2]), gaps = rows.slice(1).map((r, i) => r[0] - rows[i][0]);
const span = rows.length > 1 ? (rows[rows.length - 1][0] - rows[0][0]) / 1000 : NaN;
const sum = {
  tag, frames: rows.length, fps: +(gaps.length / span).toFixed(2),
  work: { p50: +q(work, 0.5).toFixed(2), p95: +q(work, 0.95).toFixed(2), max: +Math.max(...work).toFixed(2) },
  draw: { p50: +q(draw, 0.5).toFixed(2), p95: +q(draw, 0.95).toFixed(2) },
  gapsOver50: gaps.filter((g) => g > 50).length, worstGap: +Math.max(...gaps).toFixed(1),
  quality: [...new Set(rows.map((r) => r[3]))], hero, card,
};
fs.writeFileSync(path.join(outdir, `${tag}.json`), JSON.stringify({ sum, rows, prof }, null, 0));
if (prof) {
  console.log(`CPU profile over ${prof.totalMs} ms (self time, top 40: ms, %):`); for (const [k, v, pc] of prof.self) console.log(`  ${String(v).padStart(8)} ${String(pc).padStart(5)}%  ${k}`);
  // (the callers' generated lines mapped to the .ts source through the dev server's inline source maps)
  const { SourceMapConsumer } = createRequire(import.meta.url)('source-map-js');
  const maps = {};
  const mapLine = async (file, line, col) => {
    if (!(file in maps)) { try { const code = await (await fetch(new URL(file, base))).text(); const m = code.match(/sourceMappingURL=data:application\/json;(?:charset=utf-8;)?base64,([A-Za-z0-9+/=]+)/); maps[file] = m ? new SourceMapConsumer(JSON.parse(Buffer.from(m[1], 'base64').toString('utf8'))) : null; } catch { maps[file] = null; } }
    const o = maps[file] && maps[file].originalPositionFor({ line, column: col - 1 });
    return o && o.line ? `${file.slice(1)}:${o.line}` : `${file}:${line}`;
  };
  console.log('native canvas calls by their caller (ms, %):');
  for (const [k, v, pc] of prof.natives) {
    const m = k.match(/^(.*) (\/src\/[^ ]*):(\d+):(\d+)$/);
    console.log(`  ${String(v).padStart(8)} ${String(pc).padStart(5)}%  ${m ? `${m[1]} ${await mapLine(m[2], Number(m[3]), Number(m[4]))}` : k}`);
  }
}
console.log(`SPIREPROF ${tag} card=${card} frames=${sum.frames} fps=${sum.fps} work p50=${sum.work.p50} p95=${sum.work.p95} max=${sum.work.max} draw p95=${sum.draw.p95} gaps>50=${sum.gapsOver50} worstGap=${sum.worstGap} quality=${sum.quality.join('/')} hero=${JSON.stringify(hero)}`);
