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
const tag = `${process.env.PIECEFX ? 'piece' : 'sheet'}-${process.env.NOREADYFX ? 'off' : 'on'}-${process.env.REP ?? 0}-${which}-${size}-x${thr}${process.env.SPIREPROF_Q ? `-q${process.env.SPIREPROF_Q}` : ''}${process.env.SPIREPROF_AT ? `-at${process.env.SPIREPROF_AT.replace(':', '_')}` : ''}`;
fs.mkdirSync(outdir, { recursive: true });

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.addInitScript(() => {
  window.__live = -1;
  if (localStorage.getItem('__noReadyFx')) window.__noReadyFx = true;
  if (localStorage.getItem('__pieceFx')) window.__pieceFx = true;
  addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); });
});
pg.on('console', (m) => { if (/^ready /.test(m.text())) console.log('READYLINE', m.text()); });
pg.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await pg.goto(base, { timeout: 120000 });
await pg.waitForTimeout(2500);
// (every story seen, so a stage opens straight into play: as frameprof.cjs does)
await pg.evaluate((pc) => { if (pc) localStorage.setItem('__pieceFx', '1'); else localStorage.removeItem('__pieceFx'); }, !!process.env.PIECEFX);
await pg.evaluate((off) => { if (off) localStorage.setItem('__noReadyFx', '1'); else localStorage.removeItem('__noReadyFx'); }, !!process.env.NOREADYFX);
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(toy ? `${base}?fixture=${which}` : `${base}?autostart=1&level=${which}`, { timeout: 180000 });
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
// the timing, round the engine's own update and render (the same module the page runs: Vite serves one copy)
await pg.evaluate(async () => {
  // (the URL the page itself loaded: after a file changes, the dev server serves it as engine.ts?t=..., another copy of the module)
  const url = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)) ?? '/src/game/engine.ts';
  const { GameEngine } = await import(url);
  const P = GameEngine.prototype, up = P.update, re = P.render;
  window.__st = { upd: 0, rows: [], on: true, eng: null };
  P.update = function (...a) { const t = performance.now(); const r = up.apply(this, a); window.__st.upd += performance.now() - t; window.__st.eng = this; return r; };
  P.render = function (...a) {
    if (window.__pinQ !== undefined && this.quality !== window.__pinQ) { this.quality = window.__pinQ; this.resizeCanvas(); }
    const t = performance.now(); const r = re.apply(this, a); const d = performance.now() - t;
    const s = window.__st;
    if (s.on) s.rows.push([Math.round(t * 10) / 10, Math.round(s.upd * 100) / 100, Math.round(d * 100) / 100, this.quality, Math.round((window.__pt ?? 0) * 100) / 100, window.__ptn ?? 0]);
    window.__pt = 0; window.__ptn = 0;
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
const sbLive = await pg.evaluate(() => window.__sbProbe ? window.__sbProbe() : 'no probe');
console.log('SHEETS AT LIVE+', JSON.stringify(sbLive));
await pg.waitForTimeout(1000);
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
if (!rows.length) console.log('NO FRAMES: the timing hook never ran (the page loaded another copy of engine.ts?)');
const sbEnd = await pg.evaluate(() => window.__sbProbe ? window.__sbProbe() : 'no probe');
console.log('SHEETS AT END', JSON.stringify(sbEnd));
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
  quality: [...new Set(rows.map((r) => r[3]))], hero,
};
fs.writeFileSync(path.join(outdir, `${tag}.json`), JSON.stringify({ sum, rows }, null, 0));
console.log(`SPIREPROF ${tag} frames=${sum.frames} fps=${sum.fps} work p50=${sum.work.p50} p95=${sum.work.p95} max=${sum.work.max} draw p95=${sum.draw.p95} gaps>50=${sum.gapsOver50} worstGap=${sum.worstGap} quality=${sum.quality.join('/')} hero=${JSON.stringify(hero)}`);
