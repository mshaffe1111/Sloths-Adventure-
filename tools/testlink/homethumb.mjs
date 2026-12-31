/**
 * 9-1: DOES HE ANSWER THE THUMB WHEN HE HAS TROTTED HOME? (ENG-W6LEAF; READ-1's dead thumb, the lead's law of 12-28: within 0.3 s of the trot's end, whatever the thumb did during knock and trot.) The built page, real touches: he is
 * put on every hot field without a stick, and under both low rocks with one and pulls; the thumb stays down, or lifts and comes back on the way, or does it twice, or comes only as he sits.
 *   node tools/testlink/homethumb.mjs <dist-toy-w91p> [--only upright|sideways]
 * Red if one of them is slower, or never answered.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), dist = path.resolve(process.argv[2]), only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : '', LAW = 0.3;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); let bad = 0;
for (const [name, W, H] of [['upright', 390, 844], ['sideways', 844, 390]].filter((q) => !only || q[0] === only)) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 90000 }); await page.waitForTimeout(600);
  // (watched each frame in the page: when a trot ended, and when he first moved after it)
  const spots = await page.evaluate(() => {
    const W = (window.__w = { home: false, end: 0, x: 0, y: 0, ans: NaN, trots: 0, bare: false, n0: 0, trots0: () => W.trots > W.n0 }), piece = () => window.__toy.engine().pieces.find((q) => q.kind === 'stick');
    const look = () => { requestAnimationFrame(look); const e = window.__toy.engine(), q = piece(), p = e?.player; if (!q || !p) return; const h = !!q.home; if (W.bare && !h && !W.home && !q.sits && !W.trots0(q)) q.run.has = false; if (W.home && !h) { W.end = e.gameTime; W.x = p.x; W.y = p.y; W.ans = NaN; W.trots++; } W.home = h; if (W.end && W.ans !== W.ans && !h && (Math.abs(p.x - W.x) > 3 || Math.abs(p.y - W.y) > 3)) W.ans = e.gameTime - W.end; }; look();
    const e = window.__toy.engine(), q = piece(), hot = e.currentStage.hotGround, out = [];
    for (const h of hot) { let x = Math.max(h.x0 + 30, h.x1 - 120); while (x > h.x0 + 30 && q.row.stands.some((k) => k.x > x - 60 && k.x < x + 260)) x -= 40; /* (no canes just ahead: he would only run to them) */ const s = [...q.row.stands].filter((k) => k.x < x - 60).sort((a, c) => c.x - a.x)[0]; /* (soft earth right by him far from the last canes: a tree sprouts there, and he has no way to go) */ if (s && !q.row.soft.some((k) => Math.abs((k.x0 + k.x1) / 2 - x) < 60 && Math.abs(k.y - h.y) < 12) && !q.row.bellies.some((k) => Math.abs(k.y - h.y) < 12 && Math.abs(k.x - x) < 170)) out.push({ x, y: h.y, home: s }); }
    // (under each low rock that sends him back, well before its end: he is not to be out from under it before he pulls)
    for (const k of q.row.roofs) if (k.low && !k.mild) { const s = [...q.row.stands].filter((c) => c.x < k.x0).sort((a, c) => c.x - a.x)[0]; out.push({ x: k.x0 + 180, y: k.y + 240, home: s, rock: true }); }
    return out;
  });
  const X = W * (name === 'upright' ? 0.6 : 0.8), Y = H * 0.8; let at = null; const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ id: 1, x: at[0], y: at[1] }] });
  const up = async () => { if (at) { at = null; await send('touchEnd'); } }, go = async (dx, dy, n = 3) => { const [x, y] = at; for (let i = 1; i <= n; i++) { at = [x + dx * i / n, y + dy * i / n]; await send('touchMove'); await page.waitForTimeout(12); } }, down = async () => { if (at) return; at = [X, Y]; await send('touchStart'); await go(44, 0); };
  const S = () => page.evaluate(() => { const q = window.__toy.engine().pieces.find((k) => k.kind === 'stick'), W = window.__w; return { home: W.home, daze: !!q.daze, on: q.run.on, sits: q.sits, trots: W.trots, ans: W.ans }; });
  // (a touch in the page's first second is lost, before the controls listen: so one until he moves, first)
  for (let i = 0; i < 20; i++) { await down(); await page.waitForTimeout(250); const r = await page.evaluate(() => window.__toy.engine().input.state.right); await up(); if (r) break; }
  for (const s of spots.filter((s) => !process.env.AT || (process.env.AT === 'rock' ? s.rock : Math.abs(s.x - process.env.AT) < 30))) for (const way of ['stays', 'again', 'twice', 'as he sits']) {
    await up(); await page.evaluate((s) => { const e = window.__toy.engine(), q = e.pieces.find((k) => k.kind === 'stick'), p = e.player; q.home = q.daze = null; q.run.has = !!s.rock; q.run.left = 8; q.run.on = false; q.cool = { x: s.home.x, y: s.home.y }; q.misses = 0; q.bumps.length = 0; for (const [i, k] of q.row.bellies.entries()) if ((k.rolls || k.rides) && k.size < 1) Object.assign(q.big[i], { x: k.x, from: k.x, to: k.x, t: -1, snug: false, seek: 0 }); q.trees.length = 0; p.x = s.x; p.y = s.y; p.vx = p.vy = 0; if (!s.rock) e.pieces.find((k) => k.kind === 'heat').run.heat = 0.97; /* (glowing already: with the thumb down he ran off the field first) */ window.__w.end = 0; window.__w.ans = NaN; window.__w.bare = !s.rock; window.__w.n0 = window.__w.trots; }, s);
    const n0 = (await S()).trots; await page.waitForTimeout(250); if (way !== 'as he sits') { await down(); if (s.rock) await go(0, -76); }
    else if (s.rock) { await down(); await go(0, -76); }
    let did = 0, q = await S(); const t0 = Date.now();
    while (q.trots === n0 && Date.now() - t0 < 15000) {
      if (s.rock && at && q.on && !q.daze && !q.home) { await go(0, 40, 2); await go(0, -40, 2); }
      if ((q.daze || q.sits) && way === 'as he sits' && !did) { did = 1; await up(); await page.waitForTimeout(80); await down(); }
      if (q.home && way !== 'stays' && way !== 'as he sits' && did < (way === 'twice' ? 2 : 1)) { did++; await up(); await page.waitForTimeout(120); await down(); }
      await page.waitForTimeout(16); q = await S();
    }
    await page.waitForFunction(() => { const W = window.__w; return !W.end || W.ans === W.ans || window.__toy.engine().gameTime - W.end > 1.2; }, null, { timeout: 20000 }).catch(() => {}); /* (the game's own time: a busy machine is slower than the clock) */ q = await S(); const ok = q.trots > n0 && q.ans <= LAW; if (!ok) bad++;
    if (process.env.TELL && !ok) console.log(await page.evaluate(() => { const e = window.__toy.engine(), q = e.pieces.find((k) => k.kind === 'stick'); return JSON.stringify([{ right: e.input.state.right, grace: e.inputGrace, old: e.oldThumb.holds(), t: e.gameTime, up: q.up, held: q.held, end: window.__w.end }, e.player.x, e.player.y, q.cool, q.log.slice(-6), e.currentStage.hotGround.map((h) => [h.x0, h.x1, h.y])]); }));
    console.log(`${name}, ${s.rock ? 'rock' : 'hot '} x ${Math.round(s.x)}, home ${s.home.x}, thumb ${way}: ${q.trots === n0 ? 'NO TROT' : Number.isFinite(q.ans) ? `${q.ans.toFixed(2)} s` : 'NEVER'}${ok ? '' : '  RED'}`);
  }
  await ctx.close();
}
await b.close(); srv.close(); console.log(bad ? `${bad} RED` : 'PASS'); process.exit(bad ? 1 : 0);
