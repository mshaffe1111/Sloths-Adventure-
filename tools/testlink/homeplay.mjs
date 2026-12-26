/**
 * HOME BY THE FLOWERS (8-4's toy; toy/HomeFlowersToyApp.tsx), PLAYED WITH REAL TOUCHES by touch-sized Chromium in real time, both ways up (DIRECT-68):
 *   node tools/testlink/homeplay.mjs <out dir> [--take all|none|low|high] [--dark: the dark half's own page, w84dark] [--level: the whole level, w84level] [--held] [--press flick|tap|lean: what his thumb does on the beat] [--blind] [--slow] [--quick: 0.15 s, and no look at the wood] [--lag <ms>] [--easy] [--keep: nothing into the cold one] [--way <name on the switch>]
 * It serves tools/testlink/dist-toy-w84. A thumb leans, and flicks up out of the lean: over every gap, and into the flowers its rule says. A hand looks, and acts 0.3 s later (--slow: 0.5). Stills on
 * the way, and what happened when. Exit 1 when he did not get home or an error came.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), process.argv.includes('--dark') ? 'dist-toy-w84dark' : process.argv.includes('--level') ? 'dist-toy-w84level' : 'dist-toy-w84'), out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const game = arg('--game', ''), take = arg('--take', 'low'), slow = process.argv.includes('--slow'), quick = process.argv.includes('--quick'), way = arg('--way', ''), held = process.argv.includes('--held'), press = arg('--press', 'flick'), lag = +arg('--lag', slow ? 500 : quick ? 150 : 300);
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
let bad = 0;
for (const [n, W, H] of [['upright', 390, 844], ['sideways', 844, 390]].filter((q) => !arg('--only') || q[0] === arg('--only'))) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  const c = await ctx.newCDPSession(page), send = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  // one thumb: it leans the way he goes, and flicks up out of the lean and sinks back into it (a jump held as long as it stays up there)
  const f = { x: 0, y: 0, on: false }; let dir = 0;
  const pts = () => [{ x: f.x, y: f.y, id: 1 }], move = async (dx, dy, k = 3) => { for (let i = 0; i < k; i++) { f.x += dx / k; f.y += dy / k; await send('touchMove', pts()); await page.waitForTimeout(8); } };
  const off = async () => { if (f.on) { await send('touchEnd', pts()); f.on = false; } dir = 0; };
  const push = async (d) => { if (d === dir) return; await off(); if (!d) return; f.x = W * 0.45; f.y = H * 0.76; f.on = true; await send('touchStart', pts()); await move(d * 52, 0, 4); dir = d; };
  // (the second jump is a new flick: the thumb lifts, comes down where it was, and goes up again, leaning the same way)
  const again = async () => { const d = dir; await off(); await page.waitForTimeout(40); f.x = W * 0.45; f.y = H * 0.76; f.on = true; await send('touchStart', pts()); await move(d * 8, -60, 3); await move(d * 44, 0, 3); await page.waitForTimeout(200); await move(0, 60, 2); dir = d; };
  const hop = async (two) => { await move(0, -58); await page.waitForTimeout(two ? 150 : 240); if (two) await again(); else await move(0, 58, 2); };
  const st = () => page.evaluate(() => {
    const e = window.__toy.engine(), p = e.player, h = e.pieces.find((q) => q.kind === 'homeFlowers'), s = h.run, r = h.row;
    const on = p.grounded ? e.platforms.find((q) => q.type === 'solid' && Math.abs(q.y - p.y) < 6 && p.x > q.x - 24 && p.x < q.x + q.width + 24) : null, home = s.phase === 'home' || !!r.dark, d = Math.sign(r.bed.x - r.door.x) * (home ? -1 : 1), end = on ? (d > 0 ? on.x + on.width : on.x) : NaN;
    const joined = on && e.platforms.some((q) => q !== on && q.type === 'solid' && q.y >= on.y - 2 && Math.abs((d > 0 ? q.x : q.x + q.width) - end) < 4);
    return { sit: s.phase === 'home' && p.grounded && s.lift < 0 && r.flowers.some((f, i) => f.sits && s.taken[i] && Math.abs(f.x - p.x) < 60 && Math.abs(f.floor - p.y) < 20), t: e.gameTime, x: p.x, y: p.y, vx: p.vx, g: p.grounded, phase: s.phase, awake: s.awake, taken: s.taken, breath: s.breath, lost: h.runs.reduce((a, z) => [a[0] + z.lost[0], a[1] + z.lost[1]], [0, 0]), d, climb: on ? on.y - Math.min(on.y, ...e.platforms.filter((q) => q !== on && q.type === 'solid' && on.y - q.y < 120 && (d > 0 ? q.x > end - 4 && q.x < end + 230 : q.x + q.width < end + 4 && q.x + q.width > end - 230)).map((q) => q.y)) : 0, gap: on ? Math.min(999, ...e.platforms.filter((q) => q !== on && q.type === 'solid' && Math.abs(on.y - q.y) < 130).map((q) => (d > 0 ? q.x - end : end - q.x - q.width)).filter((q) => q > -4)) : 0, edge: joined ? 999 : (end - p.x) * d, flowers: r.flowers.map((f, i) => [i, (f.x - p.x) * d, f.kind]).filter(([i, q, z]) => q > 20 && q < 220 && (!s.taken[i] || r.flowers[i].cold && s.phase === 'out' && !s.given.includes(i)) && z !== 'old' && Math.abs(r.flowers[i].floor - p.y) < 260).map(([i, q, z]) => [i, q, r.flowers[i].cold ? 'cold' : z === 'low' && !r.turns && i === 11 ? 'plain' : z]), log: h.log.map((q) => `${q.t.toFixed(1)} ${q.what}${q.i >= 0 ? ` ${q.i}` : ''}`), n: h.log.length, held: s.held, dark: !!r.dark, up1: r.flowers.filter((z, i) => z.kind === 'low' && !z.cold && !s.taken[i] && Math.abs(z.floor - p.y) < 30).map((z) => z.x - p.x), climb: (() => { const vs = r.foot && s.phase === 'out' ? e.vines.filter((z) => z.vineType === 'tree_climb').sort((a, b) => b.topY - a.topY) : [], v = vs.find((z) => p.y > z.topY + 4), first = v === vs[0]; if (!vs.length || first && Math.abs(p.x - v.x) > (p.y < v.bottomY - 100 ? 200 : 30)) return ''; if (!v) return 'top'; const dx = v.x - p.x; return first || p.climbing || Math.abs(dx) < 20 ? 'up' : p.grounded ? dx > 0 ? 'right' : 'left' : 'top'; })(), look: h.looking > 0 || !!r.quiet && !h.looked && s.phase === 'home' && s.lift < 0 && p.grounded && Math.abs(p.x - r.quiet.x) < 60, near: !!r.flowers.find((f, i) => !home && f.up && !s.taken[i] && (f.x - p.x) * d > 0 && (f.x - p.x) * d < 260), sits: s.sits && s.lift >= 0 ? s.liftT : -1, pad: s.pad, lift: s.lift, beats: h.runs.reduce((a, z) => a + z.beats, 0), missed: h.runs.reduce((a, z) => a + z.missed, 0), way: (h.runs.at(-1).homeAt || 0) - (h.log.filter((z) => z.what === 'empty').at(-1)?.t ?? 0), turns: !!r.turns, k: h.rows.indexOf(r), last: h.rows.at(-1) === r, over: !!document.querySelector('.ft-over') };
  });
  // (the game is held while a still is taken: a page that stops for it is no hand)
  const shot = async (k) => { await page.evaluate(() => { window.__toy.engine().isPaused = true; }); await page.screenshot({ path: path.join(out, `${n}-${k}.jpg`), type: 'jpeg', quality: 84 }); await page.evaluate(() => { window.__toy.engine().isPaused = false; }); };
  let said = '';
  try {
    // (--game <url>: the game itself, its dev server, `__play('8-4')`; the card at the end is the last still)
    if (game) { await page.addInitScript(([easy]) => { const L = localStorage; L.setItem('sloth_howto_seen', '1'); L.setItem('sloth_coach_done', '1'); L.setItem('sloth_difficulty', easy ? 'easy' : 'normal'); }, [process.argv.includes('--easy')]); await page.goto(game, { timeout: 120000 }); await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 120000 }); await page.waitForTimeout(1500); await page.evaluate(() => { window.__toy = { engine: () => (typeof window.__engine === 'function' ? window.__engine() : window.__engine) }; window.__play('8-4', 1); });
      await page.waitForFunction(() => window.__toy.engine()?.callbacks?.onGuide, null, { timeout: 60000 }); await page.evaluate(() => { window.__dot = []; let up = ''; setInterval(() => { const b = document.querySelector('.dg-root:not([data-off="1"]) .dg-bub'), seen = (x) => { let o = 1; for (; x; x = x.parentElement) o *= +getComputedStyle(x).opacity; return o; }, t = b && seen(b) > 0.5 ? b.textContent.trim() : ''; if (t && t !== up) window.__dot.push(`${window.__toy.engine().gameTime.toFixed(1)} ${t}`); up = t; }, 80); }); /* (what stands on the glass, not what was sent: on Normal most of what is sent is not said, READ-2, 12-26) */ await page.waitForTimeout(6500); }
    else await page.goto(url);
    await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
    if (way) { await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: way, exact: true }).tap(); }
    if (process.argv.includes('--easy')) { await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: 'Normal', exact: true }).tap(); await page.waitForFunction(() => window.__toy.engine().pieces.find((q) => q.kind === 'homeFlowers')?.easy && window.__toy.engine().player.grounded, null, { timeout: 20000 }); }
    await page.waitForTimeout(900); await shot('00-start');
    await page.evaluate(() => { window.__seen = {}; window.__si = setInterval(() => { const e = window.__toy.engine(), h = e.pieces.find((q) => q.kind === 'homeFlowers'), s = h.run, r = h.row; if (!(s.lift >= 0 && s.sits)) return; const d = Math.sign(r.door.x - r.bed.x), w = e.camera.viewportWidth, at = (x) => { const u = (x - e.camera.x) / w; return d > 0 ? u : 1 - u; }; (window.__seen[`${h.rows.indexOf(r) + 1}.${s.lift}.${s.pad}`] ??= []).push([s.liftT, Math.round(w), at(e.player.x), at(h.looks().x)]); }, 25); });
    const T0 = Date.now(); let seen = 0, shots = 1, still = 0, back = 0, t1 = 0,  landed = -1, hold = Date.now() + lag, will = {}, last = 0;
    for (const stop = Date.now() + 260000; Date.now() < stop; await page.waitForTimeout(12)) {
      const q = await st();
      if (q.over) break;
      if (process.env.V && q.n > seen) console.log(((Date.now() - T0) / 1000).toFixed(1), q.log.slice(seen).join(' | '), Math.round(q.x), q.edge | 0);
      const fresh = q.log.slice(seen); seen = q.n;
      if (fresh.some((z) => /shut|fell|empty|bed|turns/.test(z)) && !t1) { if (fresh.some((z) => /shut|fell/.test(z))) will = {}; await off(); hold = Date.now() + lag; }
      if (fresh.some((z) => /wakes|gives|last|turns|bed|empty|lit|dark|heals|lifts|lands|misses|flies|first|again|home|warms/.test(z)) ) { last = Date.now(); await shot(`${String(shots++).padStart(2, '0')}-${(fresh.at(-1) ?? q.phase).replace(/^\S+ /, '').replace(' ', '')}`); }
      if (q.phase === 'done' && q.last) { await off(); if (game && back >= 9) break; if (back < 9) { await page.waitForTimeout(380); await shot(`98-back-${back++}`); } continue; }
      // (--held: from the tree on one thumb leans home and is never lifted: does that get him there?)
      if (held && q.phase === 'home' && !q.turns) { if (!t1) t1 = Date.now(); if (Date.now() - t1 > 30000) break; await push(q.d); continue; }
      // (the flowers have him: he sees himself land on the first head and flicks so much later; then he has the beat, a good tenth of a second after each landing, a slow hand less steadily)
      if (q.lift >= 0) {
        if (dir) await off();
        if (q.sits >= 0 && landed !== q.n) { landed = q.n; await page.waitForTimeout(q.pad === 0 ? lag : Math.max(0, 110 + (Math.random() - 0.5) * (slow ? 400 : 200))); f.x = W * 0.5; f.y = H * 0.76; f.on = true; await send('touchStart', pts()); if (press === 'lean') await move(q.d * 45, 0, 3); else if (press !== 'tap') await move(8, -70, 3); await page.waitForTimeout(40); await off(); }
        continue;
      }
      if (q.phase === 'bed' && Date.now() - last > 1000) { last = Date.now(); await shot(`${String(shots++).padStart(2, '0')}-abed`); }
      if (Date.now() < hold || q.phase === 'bed' || q.phase === 'done') { still = 0; continue; }
      // (the cold one in the dark: thumb off, and beside it till it is warm; --rest: the thumb stays on the glass)
      if (q.sit) { still = 0; if (dir) { await off(); if (process.argv.includes('--rest')) { f.x = W * 0.45; f.y = H * 0.76; f.on = true; await send('touchStart', pts()); } } if (Date.now() - last > 700) { last = Date.now(); await shot(`${String(shots++).padStart(2, '0')}-sits`); } continue; }
      // (the quiet place: he sits still, and looks as long as it lasts)
      if (q.look && !quick) { await off(); still = 0; if (Date.now() - last > 900) { last = Date.now(); await shot(`${String(shots++).padStart(2, '0')}-look`); } continue; }
      // (the tree: his thumb straight up, and still when he is over the edge)
      if (q.climb) { still = 0; if (q.climb === 'up' && dir !== 9) { await off(); f.x = W * 0.45; f.y = H * 0.76; f.on = true; await send('touchStart', pts()); await move(0, -64, 4); dir = 9; } else if (q.climb === 'top') await off(); else if (q.climb === 'right' || q.climb === 'left') { if (dir === 9) await off(); const w = q.climb === 'right' ? 1 : -1; await push(w); if (q.up1.some((d) => d * w > 25 && d * w < 95)) await hop(); } continue; }
      await push(q.d);
      if (!q.g) continue;
      if (Math.abs(q.vx) < 5 && ++still > 9) { still = 0; await hop(); continue; } // (a step's face)
      if (q.edge < 58) { await hop((q.gap > 150 || q.near && (take === 'all' || take === 'high'))); continue; }
      // (a low one with a hop, a high one with both his jumps: the second at the top of the first)
      if (q.phase !== 'home' && !q.dark) for (const [i, dx, kind] of q.flowers) {
        const up = kind === 'high', key = `${q.k} ${i}`; if (up ? dx < 130 || dx > 195 : dx < 30 || dx > 104) continue;
        will[key] ??= kind === 'plain' || (q.turns && (!i || i === q.taken.length - 1)) || take === 'all' || take === kind || kind === 'cold' && !process.argv.includes('--keep'); if (!will[key]) continue;
        if (process.env.V && up) await page.evaluate(([x, y]) => { const w = window; w.__near = [999]; clearInterval(w.__iv); w.__iv = setInterval(() => { const p = w.__toy.engine().player, q = Math.hypot(p.x - x, p.y - 40 - y); if (q < w.__near[0]) w.__near = [Math.round(q), Math.round(p.x - x), Math.round(p.y - 40 - y)]; }, 8); setTimeout(() => clearInterval(w.__iv), 1200); }, [q.x + dx * q.d, q.y - 200]); await hop(up); if (process.env.V && up) { await page.waitForTimeout(500); console.log('   high from', dx | 0, 'nearest', await page.evaluate(() => window.__near.join(' '))); } break;
      }
    }
    if (game) { for (const k of [1, 2, 3, 4, 5, 6, 7]) { await page.waitForTimeout(2600); await page.screenshot({ path: path.join(out, `${n}-99-card${k}.jpg`), type: 'jpeg', quality: 84 }); } } else { await page.waitForTimeout(400); await shot('99-end'); }
    // (does he see the next head while he sits?)
    for (const [k, v] of Object.entries(await page.evaluate(() => { clearInterval(window.__si); return window.__seen; }))) { const a = v.find((z) => z[3] <= 0.96), l = v.at(-1); console.log(`  head ${k}: the next one is in the picture ${a ? `${a[0].toFixed(2)} s after he lands` : 'NOT AT ALL'}; as he leaves (${l[0].toFixed(2)} s) the view is ${l[1]} wide, he at ${l[2].toFixed(2)} of it, the next at ${l[3].toFixed(2)}`); }
    const q = await st(); said = `${n}${process.argv.includes('--easy') ? ', EASY' : ''}, take ${take}, ${lag} ms, ${((Date.now() - T0) / 1000).toFixed(0)} s on the wall with ${shots} stills: ${q.over || game && q.phase === 'done' ? 'HOME' : 'NOT HOME'} at ${q.t.toFixed(1)} s, tries lost out ${q.lost[0]} home ${q.lost[1]}, left ${q.taken.filter((z) => !z).length}, beats ${q.beats}, missed ${q.missed}, way home ${q.way.toFixed(1)} s; ${q.log.filter((z) => !/nods/.test(z)).join(', ')}`;
    if (!(q.over || game && q.phase === 'done') !== held) bad++; if (game) console.log('  Dot:', (await page.evaluate(() => window.__dot)).join(' | '));
  } catch (e) { said = `${n}: ${e.message.slice(0, 300)}`; bad++; }
  console.log(said, errors.length ? `PAGE ERRORS ${errors.join(' | ')}` : ''); if (errors.length) bad++;
  await ctx.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
