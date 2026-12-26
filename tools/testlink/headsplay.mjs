/**
 * THE TWO HEADS' PAGE, PLAYED ON THE BUILT PAGE by real touch events in real time (ENG-W7HEAD), two fingers, both ways up:
 *   node tools/testlink/headsplay.mjs <out dir> [--picks Normal,Easy] [--only upright] [--shots] [--part "The hard place"] [--forget]
 * (A touch end names the finger that is lifted: listed the other way round, it lifts the one still held.)
 * He leans for the next floor as he lands on this one, hops the bars, goes over to the one who sleeps, brings each to its bed; on foot he climbs the vine to the one who calls. `--forget`: he leans away from
 * the one who sleeps, so that he has to fetch it. Exit 1 if both do not get down.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-heads'), out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), only = arg('only', ''); let bad = 0;
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]].filter((q) => !only || q[0] === only)) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(); page.on('pageerror', (e) => { bad++; console.log('page error', e.message.slice(0, 200)); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  const cdp = await ctx.newCDPSession(page), pts = new Map(), send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...pts].map(([id, q]) => ({ id, x: q[0], y: q[1] })) });
  const down = async (id, x, y) => { pts.set(id, [x, y]); await send('touchStart'); }, move = async (id, x, y) => { pts.set(id, [x, y]); await send('touchMove'); }, up = async (id) => { const q = pts.get(id); if (pts.delete(id)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id, x: q[0], y: q[1] }] }); };
  const L = [width * 0.25, height * 0.78], R = [width * 0.78, height * 0.72], wait = (ms) => page.waitForTimeout(ms), shot = (n) => page.screenshot({ path: path.join(out, `${n}-${name}.jpg`), type: 'jpeg', quality: 86 });
  const S = () => page.evaluate((forget) => {
    const e = window.__toy.engine(), p = e.player, k = e.pieces.find((q) => q.kind === 'head'), P = k.row.path, b = k.ball, o = k.pair.balls[1 - k.who], f = P[Math.min(b.k, P.length - 1)], n = P[b.k + 1], s = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0), OPEN = 290;
    const q = { on: k.on, k: b.k, both: k.pair.balls.every((z) => z.ended), n: k.log.length, last: k.log.at(-1)?.what, done: !!document.querySelector('.ft-again'), lean: 0, hop: false, up: false, foot: 0, who: k.who, px: p.x, py: p.y };
    if (q.on === 'waits' || q.on === 'done') {
      // (on foot: down to it, along to it, or up the vine)
      const his = k.floorOf(p.y), free = k.pair.balls.filter((z) => !z.bed && !z.ended).sort((c, d) => Math.abs(c.k - his) - Math.abs(d.k - his) || Math.abs(c.x - p.x) - Math.abs(d.x - p.x)), t = free[0]; q.foot = 1; if (q.both) { q.lean = 1; return q; } if (!t) return q;
      if (p.climbing) { const g = P[t.k]; q.up = p.y > g.y + 2; if (!q.up) { q.lean = -g.way; q.hop = true; } return q; }
      if (t.k < his) { const g = P[his - 1], d = g.x + g.way * (OPEN + 16) - p.x; q.lean = Math.abs(d) > 9 ? s(d) : 0; q.up = Math.abs(d) <= 9; return q; }
      if (t.k > his) { const g = P[his], x = g.land ? g.land.rest : g.x + g.way * 350; q.lean = s(x - p.x); return q; }
      const d = t.x - p.x; q.lean = Math.abs(d) > 14 ? s(d) : 0; q.hop = Math.abs(d) < 130 && Math.abs(d) > 6; return q;
    }
    if (q.on !== 'on' && q.on !== 'hop') return q;
    if (b.k < P.length && !b.air && b.hole === null) {
      if (f.land) {
        const beside = o.k === b.k && !o.air && o.asleep && Math.abs(o.x - b.x) <= 210, long = (z) => Math.abs(f.land.beds[z.n] - z.x);
        // (the one with the longer way first; a word, and over to the other)
        if (o.k < b.k && !o.air && (o.after || o.asleep)) { const g = P[b.k - 1]; q.lean = s(g.x + g.way * 306 - b.x); q.hop = true; } else if (o.k < b.k) q.lean = 0;
        else if (beside && ((b.asleep && f.land.eyes && long(o) > long(b) + 20) || (!b.asleep && !b.bed && b.stun > 0))) { q.lean = s(o.x - b.x); q.hop = true; }
        else if (b.asleep) q.lean = s(f.land.beds[b.n] - b.x);
      } else if (b.friend !== null) q.lean = forget ? s(b.x - b.friend) : s(b.friend - b.x);
      else if (b.asleep) q.lean = f.way; else if (n && !n.land) q.lean = !forget && o.asleep && o.k === b.k + 1 ? s(o.x - n.x) : n.way;
      else if (n && f.land === undefined && !n.land.eyes) q.lean = s(n.land.beds[b.n] - n.x);
    }
    const along = (b.x - f.x) * f.way; if (f.bar && !b.air && b.dir === f.way && Math.abs(b.vx) > 60 && f.bar - along > 0 && f.bar - along < Math.abs(b.vx) * 0.34) q.hop = true;
    return q;
  }, process.argv.includes('--forget'));
  for (const pick of arg('picks', 'Normal').split(',')) {
    await page.tap('.ft-chip'); await wait(150); if (pick === arg('picks', 'Normal').split(',')[0]) await shot('page-switch'); await page.locator('.ft-pick').getByText(pick, { exact: true }).tap(); await wait(400);
    if (arg('part', '')) { await page.tap('.ft-chip'); await wait(150); await page.locator('.ft-pick').getByText(arg('part', ''), { exact: true }).tap(); await wait(400); }
    let way = 0, up2 = false, hopAt = 0, q, seen = 0, was = 0; const t0 = Date.now(), steer = async (d) => { if (d === way) return; if (!d) await up(1); else { if (!pts.has(1)) await down(1, ...L); await move(1, L[0] + 24 * d, L[1]); await move(1, L[0] + 52 * d, L[1]); } way = d; };
    while (Date.now() - t0 < 150000) {
      q = await S(); if (q.done) break;
      // (at the start he runs on to it; the thumb that ran him there is let go before it leans)
      if (!q.n) { await steer(1); await wait(8); continue; } if (q.on !== was) { was = q.on; if (q.on === 'on') await steer(0); }
      if (q.up && !up2) { await steer(0); await down(2, ...R); for (const k of [30, 70, 110]) await move(2, R[0], R[1] - k); up2 = true; } else if (!q.up && up2 && !q.hop) { await up(2); up2 = false; }
      // (a word needs the thumb set down anew where it is the same way as before)
      await steer(q.lean);
      const now = Date.now(); if (q.hop && now - hopAt > 520) { if (pts.has(2)) await up(2); up2 = false; await down(2, ...R); for (const k of [30, 70, 110]) await move(2, R[0], R[1] - k); hopAt = now; } else if (!q.up && !up2 && pts.has(2) && now - hopAt > 330) await up(2);
      if (process.argv.includes('--shots') && q.n > seen && ['land', 'over', 'bar', 'lean', 'bump', 'wakes', 'end', 'meet', 'changes', 'bed', 'eye', 'yawn', 'opens', 'leaves', 'after', 'edge'].includes(q.last)) { seen = q.n; await shot(`${pick}-${String(q.n).padStart(3, '0')}-${q.last}`); }
      await wait(8);
    }
    if (!q.done) { await shot(`stuck-${pick.replace(' ', '')}`); console.log('stuck', JSON.stringify(q), await page.evaluate(() => { const e = window.__toy.engine(), p = e.player, k = e.pieces.find((z) => z.kind === 'head'), b = k.ball; return JSON.stringify({ px: p.x, py: p.y, g: p.grounded, vy: p.vy, by: b.y, bv: b.vx, paused: e.isPaused, over: e.isGameOver, log: k.log.slice(-6).map((z) => z.what + z.t.toFixed(1)) }); }), JSON.stringify([...pts])); }
    for (const id of [...pts.keys()]) await up(id);
    const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('heads-toy-plays') ?? '[]').at(-1)); if (!q.done || !kept) bad++;
    console.log(`${name} ${pick}: ${q.done ? 'both down' : 'NOT DOWN'}; written down: ${kept?.lines?.join(' | ')}`); await wait(300);
  }
  await ctx.close();
}
await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
