/**
 * 8-6's FLYING PLAYED BY TOUCH on the real page (ENG-SWIM): one real finger (the browser's own touch events), one engine step at a time, by a hand that sees the picture late, wobbles, and
 * learns from each miss. Stills on the way.
 *   node tools/inspect/swoopPlay.mjs <out dir> [--fixture swoop] [--hand 0.3|0.5|hold] [--every n] [--max s] [--seed n] [--live]     ONLY=upright|sideways DPR=1|2 PORT=n
 * --live: in real time, the engine on its own clock, a still at the end. --page <url>: the toy's built page (tools/testlink/build.py --toy w86, served) in place of the dev server's.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const fixture = arg('fixture', 'swoop'), hand = arg('hand', '0.3'), every = Number(arg('every', 6)), most = Number(arg('max', 25)), seed0 = Number(arg('seed', 1)), live = process.argv.includes('--live');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].filter((o) => !process.env.ONLY || o[0] === process.env.ONLY).map(async ([id, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: Number(process.env.DPR || 1), isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
  page.on('pageerror', (e) => { bad++; console.log(id, 'pageerror', e.message.slice(0, 300)); });
  await ctx.addInitScript(() => { window.__fly = () => window.__toy?.engine?.() ?? (typeof window.__engine === 'function' ? window.__engine() : null); });
  await page.goto(arg('page') ?? `http://127.0.0.1:${process.env.PORT || 5211}/?lessons=off#fixture=${fixture}`, { timeout: 120000 });
  await page.waitForFunction(() => window.__fly()?.pieces?.some((q) => q.kind === 'swoop'), null, { timeout: 60000 });
  await page.waitForTimeout(2500);
  if (live) await page.screenshot({ path: path.join(out, `${id}-open.png`) });
  if (!live) await page.evaluate(() => { window.__fly().isPaused = true; });
  let seed = seed0 * 104729 + 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, g = () => Math.sqrt(-2 * Math.log(r())) * Math.cos(6.283 * r());
  const delay = Number(hand) || 0.3, wob = delay > 0.4 ? 0.09 : 0.04;
  let down = false, want = false, due = -1, openAt = (delay > 0.4 ? 560 : 400) + g() * 80, foldAt = 70 + g() * 25, folded = -1, lost = 0, n = 0, wait = 0.6, log = [];
  const touch = async (on) => { if (on === down) return; down = on; await cdp.send('Input.dispatchTouchEvent', { type: on ? 'touchStart' : 'touchEnd', touchPoints: on ? [{ x: width * 0.78, y: height * 0.82, id: 1 }] : [] }); };
  const seen = [], t0 = Date.now();
  for (let k = 0; ; k++) {
    const s = await page.evaluate((go) => { const e = window.__fly(); if (go) { e.isPaused = true; e.update(1 / 30); e.render(); } const q = e.pieces.find((z) => z.kind === 'swoop'), f = q.f; return { t: e.gameTime, x: f.x, y: f.y, vy: f.vy, mode: f.mode, over: (() => { const c = q.crests; let i = 0; c.forEach((k, z) => { if (k.x <= f.x) i = z; }); i = Math.min(i, c.length - 2); return q.tops.at((c[i].x + c[i + 1].x) / 2); })() - f.y, crest: q.crest, lost: q.lost, done: q.done, back: !!q.back, crests: q.crests, stale: f.stale, end: e.exitTotemReached, cam: [e.camera.x, e.camera.y, e.camera.viewportWidth, e.camera.viewportHeight], log: q.log.slice(-1)[0] }; }, !live);
    const t = live ? (Date.now() - t0) / 1000 : k / 30;
    if (s.log && s.log.t !== log.at(-1)?.t) log.push(s.log);
    if (!live && k % every === 0) await page.screenshot({ path: path.join(out, `${id}-${String(n++).padStart(3, '0')}.png`) });
    if (s.done || t > most) { console.log(id, `hand ${hand}: ${s.done ? `DONE in ${t.toFixed(1)} s` : `not there after ${t.toFixed(0)} s, crest ${s.crest}`}, tries lost ${s.lost}`, log.map((q) => `${q.what[0] === 't' && q.what !== 'top' ? 'THUMP' : q.what}${q.what === 'open' ? `@${Math.round(q.v)}` : ''}`).join(' ')); if (!s.done) bad++; if (live) { await page.waitForTimeout(700); await page.screenshot({ path: path.join(out, `${id}-end.png`) }); } break; }
    if (s.lost !== lost) { const why = [...log].reverse().find((q) => q.what === 'thump' || q.what === 'flank' || q.what === 'soft')?.what; if (why === 'thump') openAt += 70 + r() * 50; else openAt -= 40 + r() * 40; lost = s.lost; }
    seen.push({ ...s, t }); if (seen.length > 90) seen.shift();
    if (s.mode === 'perch' || s.back) { seen.length = 0; folded = s.crest - 0.5; due = -1; if (s.back) wait = t + 0.35; await touch(!s.back && !s.stale && t > wait && hand !== 'none'); if (s.stale) { await touch(false); wait = t + 0.35; } want = down; continue; }
    if (hand === 'hold') { await touch(true); continue; }
    if (due >= 0 && t >= due) { await touch(want); due = -1; }
    const q = [...seen].reverse().find((z) => z.t <= t - delay);
    if (q && due < 0 && !q.back) {
      let i = 0; s.crests.forEach((c, z) => { if (c.x <= q.x + 5) i = z; });
      const c = s.crests[i], w = (s.crests[i + 1]?.x ?? c.x + 600) - c.x;
      if (down && i > folded && i < s.crests.length - 1 && q.x > c.x + foldAt - 10 && q.x < c.x + w * 0.45 && (q.mode === 'glide' || q.mode === 'rise')) { want = false; due = t + Math.abs(g()) * wob; folded = i; }
      else if (!down && s.mode === 'dive' && q.mode === 'dive' && q.over < openAt) { want = true; due = t + Math.abs(g()) * wob; }
    }
    if (live) await page.waitForTimeout(8);
  }
  await touch(false);
  await ctx.close();
}));
await browser.close();
console.log('EXIT', bad ? 1 : 0);
process.exit(bad ? 1 : 0);
