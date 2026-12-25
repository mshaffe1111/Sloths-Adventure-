/**
 * THE CRUST'S PAGE, PLAYED ON THE BUILT PAGE by a touch, in real time, both ways up (9-5 in gray; ENG-W5H):
 *   node tools/testlink/w95play.mjs <out dir> [--thumb good|late|child|never] [--way sketch|five|hunt|jump|lead|last] [--easy] [--only upright|sideways] [--shots] [--toy w95p]
 * good: thinks ahead by the scout's rules (tools/engine/flipwall.mjs), a flick a hop. late: the same, but 0.25 to 0.6 s late with each. child: runs for the nearest red one, looks only where the boulder leans
 * now, flicks askew and dawdles. never: thinks ahead, with one finger that never leaves the glass. Exit 1 when the way out was not reached or a page error came.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { step as beat } from '../engine/flipwall.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, has = (k) => process.argv.includes(`--${k}`);
const thumb = arg('thumb', 'good'), only = arg('only', '');
// (--toy w95p: the painted page)
const dist = path.join(here, `dist-toy-${arg('toy', 'w95')}`);
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = arg('url', `http://127.0.0.1:${srv.address().port}/`);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0, seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]].filter(([n]) => !only || n === only)) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(), errors = [], cdp = await ctx.newCDPSession(page);
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  let n = 0;
  const shot = (what) => (has('shots') || what === 'end' ? page.screenshot({ path: path.join(out, `${thumb}-${name}-${String(++n).padStart(2, '0')}-${what}.jpg`), type: 'jpeg', quality: 85 }) : null);
  const S = () => page.evaluate(() => {
    const e = window.__toy.engine(), f = e.pieces.find((q) => q.kind === 'flip'), w = f.wall, p = e.player, it = w.it;
    return { over: !!document.querySelector('.ft-over'), ending: !Number.isNaN(f.over), lift: !!f.lift, x: p.x, y: p.y, hearts: p.hp, lives: e.lives, on: f.on, k: f.k, n: f.rows.length, at: w.at, still: w.still, whole: w.whole, foot: w.row.foot, steps: w.row.steps, far: w.row.far ?? [], out: w.row.out ?? null, short: w.row.short ?? -1, enter: w.row.boulder ?? -1,
      red: w.steps.map((s) => s.red), there: w.steps.map((s) => s.there), heat: w.at >= 0 ? w.steps[w.at].heat : 0, B: w.beatS, it: it && { at: it.at, to: it.to, phase: it.phase, t: it.t, till: w.coldTill, aims: it.phase === 'sits' ? w.aims : it.to }, onIt: w.onIt, tries: w.tries };
  });
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const hx = width * 0.62, hy = height * 0.68;
  let down = false;
  const flick = async (dx, dy, ms = 110) => {
    const l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, far = 64;
    if (thumb === 'never') {
      // (out and home again, never off the glass)
      if (!down) { await touch('touchStart', hx, hy); down = true; }
      const go = async (x0, y0, x1, y1) => { for (let i = 1; i <= 4; i++) { await touch('touchMove', x0 + ((x1 - x0) * i) / 4, y0 + ((y1 - y0) * i) / 4); await page.waitForTimeout(15); } };
      await go(hx, hy, hx + ux * 52, hy + uy * 52); await go(hx + ux * 52, hy + uy * 52, hx, hy);
      return;
    }
    await touch('touchStart', hx, hy);
    for (let i = 1; i <= 4; i++) { await touch('touchMove', hx + ux * far * i / 4, hy + uy * far * i / 4); await page.waitForTimeout(ms / 5); }
    await touch('touchEnd');
  };
  const near = (a, b) => Math.abs(Math.abs(a.x - b.x) - 64) < 13 && Math.abs(Math.abs(a.y - b.y) - 72) < 13;
  // the wall as the scout's rules read it: its steps by the bottom row up, as the game has them
  const wall = (s) => {
    const P = s.steps, N = P.length, big = (i) => s.far.includes(i), cells = P.map((q, i) => ({ r: Math.round((q.y - (big(i) ? 78 : 0)) / 72), c: Math.round(q.x / 64) }));
    const all = cells.map((a) => cells.flatMap((b, k) => (Math.abs(a.r - b.r) === 1 && Math.abs(a.c - b.c) === 1 ? [k] : []))), his = all.map((n) => n.filter((k) => !big(k)));
    const far = cells.map((_, i) => { const d = Array(N).fill(99), q = [i]; d[i] = 0; for (const u of q) for (const v of all[u]) if (d[v] === 99) { d[v] = d[u] + 1; q.push(v); } return d; });
    return { cells, all, his, far, enter: s.enter, full: (1 << N) - 1 };
  };
  // the next step on a best way, from what is on the screen now; -1: stand still
  const plan = (s) => {
    const w = wall(s), it = s.it, mask = s.red.reduce((m, r, i) => (r ? m : m | (1 << i)), 0);
    if (s.at < 0) { const f = s.steps.findIndex((q) => near(s.foot, q)); return f; }
    const now = { black: mask, he: s.at, it: -1, clock: 0, cold: 0 };
    if (it && it.phase !== 'away') {
      if (it.phase === 'drop') now.clock = 1;
      else if (it.phase === 'cold') { now.it = it.at; now.cold = Math.max(1, Math.ceil((it.till - it.t) / s.B)); }
      else { now.it = it.at; now.clock = it.phase === 'leap' ? 1 : it.t > 0.8 * s.B ? 1 : 0; }
    }
    const key = (q) => [q.black, q.he, q.it, q.clock, q.cold].join(), seen = new Set([key(now)]), q = [[now, null]];
    for (let h = 0; h < q.length && h < 60000; h++) {
      const [st, first] = q[h];
      for (const to of [...w.his[st.he], st.he]) {
        const n = beat(w, st, to);
        if (!n || n.caught) continue;
        const f = first ?? { to: to === st.he ? -1 : to };
        if ((s.short < 0 && n.black === w.full) || (s.short >= 0 && n.he === s.short && n.it === s.short)) return f.to;
        const k = key(n); if (!seen.has(k)) { seen.add(k); q.push([n, f]); }
      }
    }
    return null;
  };
  // a child: the nearest red one, never where it leans if he sees it in time, on it when it is beside him
  const childs = (s) => {
    const P = s.steps, me = s.at < 0 ? s.foot : P[s.at], opts = P.flatMap((q, i) => (near(me, q) && !s.far.includes(i) && s.there[i] ? [i] : []));
    const it = s.it && !['away', 'drop'].includes(s.it.phase) ? s.it : null, bad = it && it.phase !== 'cold' && rnd() < 0.8 ? it.aims : -9;
    if (it && it.phase === 'sits' && opts.includes(it.at) && rnd() < 0.55) return it.at;
    const ok = opts.filter((i) => i !== bad), red = ok.filter((i) => s.red[i]), from = red.length ? red : ok.length ? ok : opts;
    return from[Math.floor(rnd() * from.length)];
  };
  const t0 = Date.now();
  let hops = 0, played = 0;
  try {
    await page.goto(url);
    await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
    if (arg('way', '')) { const T = { sketch: 'All of it', five: 'Which first?', hunt: 'It hunts', jump: 'Jump on it', lead: 'Lead it there', last: 'The last one' }; await page.tap('.ft-chip'); await page.getByText(T[arg('way')], { exact: true }).tap(); await page.waitForTimeout(900); }
    if (has('easy')) { await page.tap('.ft-chip'); await page.getByText('Normal', { exact: true }).tap(); await page.waitForTimeout(900); }
    await page.waitForTimeout(500);
    await shot('open');
    const t1 = Date.now(), end = t1 + 300000;
    // he walks to the wall with a held thumb
    await touch('touchStart', 90, height * 0.8); await touch('touchMove', 150, height * 0.8);
    let s = await S();
    while (!s.on && Date.now() < end) { await page.waitForTimeout(40); s = await S(); }
    await touch('touchEnd');
    await page.waitForTimeout(700); await shot('foot');
    let k = 0, idle = 0;
    const walls = [];
    let since = Date.now();
    while (Date.now() < end) {
      s = await S();
      if (s.ending && !s.over) { if (!walls.done) { walls.done = true; walls.push(((Date.now() - since) / 1000).toFixed(1)); for (const [at, what] of [[0.7, 'wakes'], [1.15, 'up'], [2.05, 'beside'], [4.9, 'road']]) { await page.waitForFunction((at) => { const f = window.__toy.engine()?.pieces.find((q) => q.kind === 'flip'); return !f || f.over >= at || !!document.querySelector('.ft-over'); }, at); await shot(what); } } await page.waitForTimeout(100); continue; }
      if (s.over) break;
      if (!s.on) { const go = Math.sign(s.foot.x - s.x) || 1; await touch('touchStart', 160, height * 0.8); await touch('touchMove', 160 + go * 60, height * 0.8); await page.waitForTimeout(150); await touch('touchEnd'); continue; }
      // (--die: at the second wall he has one heart left, goes up and stands: a life, and he must be back at THIS wall)
      if (has('die') && s.k === 1 && !s.lift && s.still) {
        await page.evaluate(() => { window.__toy.engine().player.hp = 1; }); await page.waitForTimeout(300);
        const was = await S(); await flick(64, -72); let q = await S(); for (let i = 0; i < 80 && q.lives === was.lives; i++) { await page.waitForTimeout(100); q = await S(); }
        await shot('died'); await page.waitForTimeout(2500); q = await S(); await shot('back');
        const w = q.steps[q.at] ?? q.foot, good = q.lives === was.lives - 1 && q.k === 1 && q.on && Math.abs(q.x - w.x) < 2 && Math.abs(q.y - w.y) < 2 && q.hearts > 1;
        console.log(`${good ? 'BACK AT HIS WALL' : 'LOST'}: lives ${was.lives} > ${q.lives}, hearts ${q.hearts}, wall ${q.k + 1}, at ${q.at}, he ${q.x.toFixed(0)},${q.y.toFixed(0)}, his step ${w.x},${w.y}, thumb his wall's ${q.on}`);
        await flick(64, -72); await page.waitForTimeout(500); console.log('and a flick still hops:', (await S()).at !== q.at); process.exit(good ? 0 : 1);
      }
      if (s.k !== k) { walls.push(((Date.now() - since) / 1000).toFixed(1)); since = Date.now(); k = s.k; await page.waitForTimeout(450); await shot(`wall${k + 1}`); continue; }
      if (s.lift || !s.still || (s.short < 0 && s.red.every((r) => !r))) { await page.waitForTimeout(16); continue; }
      const me = s.at < 0 ? s.foot : s.steps[s.at], late = thumb === 'late' ? 250 + rnd() * 350 : thumb === 'child' ? 150 + rnd() * 500 : 30;
      if (s.onIt && s.at === s.short) { await flick(-64, -118); hops++; await page.waitForTimeout(400); continue; }
      const to = thumb === 'child' || (thumb === 'late' && s.tries >= 2 && s.it?.phase === 'sits' && rnd() < 0.5) ? childs(s) : plan(s);
      if (to === null || to === undefined) { if (++idle > 100) throw new Error(`no way on from here: wall ${k + 1}`); await page.waitForTimeout(60); continue; }
      idle = 0;
      if (to === -1) { await page.waitForTimeout(60); continue; }
      if (has('tell')) console.log(((Date.now() - t1) / 1000).toFixed(2), 'wall', s.k + 1, 'at', s.at, 'to', to, 'red', s.red.map(Number).join(''), 'it', s.it && `${s.it.phase} ${s.it.at} ${s.it.t?.toFixed(2)}`);
      await page.waitForTimeout(late);
      const tilt = thumb === 'child' ? (rnd() - 0.5) * 0.7 : 0, dx = s.steps[to].x - me.x, dy = Math.sign(s.steps[to].y - me.y) * 72;
      await flick(dx * Math.cos(tilt) - dy * Math.sin(tilt), dx * Math.sin(tilt) + dy * Math.cos(tilt));
      hops++;
      if (hops % 4 === 0) await shot(`w${k + 1}-hop${hops}`);
      // (a thinking hand keeps the boulder's beat)
      await page.waitForTimeout(thumb === 'child' ? 60 : 330);
    }
    if (down) await touch('touchEnd');
    played = (Date.now() - t1) / 1000;
    s = await S();
    await shot('end');
    const log = await page.evaluate(() => { const f = window.__toy.engine().pieces.find((q) => q.kind === 'flip'); return { hops: f.log.filter((q) => q.what === 'hop').length, sank: f.log.filter((q) => q.what === 'sink').length, no: f.log.filter((q) => q.what === 'no').length, burnt: f.log.filter((q) => q.what === 'burn').length, caught: f.log.filter((q) => q.what === 'caught').length, jumpedOn: f.log.filter((q) => q.what === 'cold').length }; });
    const ok = s.over && !errors.length;
    if (!ok) bad++;
    console.log(`${ok ? 'HOME' : 'NOT HOME'} ${name} ${thumb}: ${played.toFixed(1)} s, flicks ${hops}, ${JSON.stringify(log)}, wall ${s.k + 1} of ${s.n}, seconds a wall ${walls.join(' ')}, hearts ${s.hearts}, lives ${s.lives}${errors.length ? `, ERRORS ${errors.join(' | ')}` : ''}`);
  } catch (e) { bad++; await shot('end'); console.log(`FAILED ${name} ${thumb}: ${e.message.slice(0, 300)}; ${JSON.stringify(await S().catch(() => null)).slice(0, 400)}; ${errors.join(' | ')}`); }
  await ctx.close();
}
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
