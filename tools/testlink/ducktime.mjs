/** DOES A PULL DOWN SAVE HIM (ENG-W9FIRE; READ-2's imperfect thumbs, 12-28): node tools/testlink/ducktime.mjs <toy> [ways=upright,sideways] [n=2] [easy] [leads=500,300,200,150,100]
 *  Real touch events on the built page of a lamp road (build.py --toy w94p), on its first bare ground. A high coal (for a flick up: a low one) is on its way so that it would touch him `lead` ms after the thumb that answers it lands.
 *  Each cell: ok, it went over him; HIT, it touched him; n tries. Then ms from that thumb's landing to his first answer, the middle one and the worst, and how long after the coal had gone by he stood again.
 *  Exits 1 where a thumb that began 200 ms or more before the touch is hit, or the middle answer is over 100 ms after the thumb had gone 14 px */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), here = path.dirname(fileURLToPath(import.meta.url)), toy = process.argv[2], arg = (k, d) => process.argv.find((q) => q.startsWith(`${k}=`))?.slice(k.length + 1) ?? d, N = Number(arg('n', '2')), LEADS = arg('leads', '500,300,200,150,100').split(',').map(Number), easy = process.argv.includes('easy'), only = arg('only', '');
const dist = path.join(process.env.DIST ?? here, `dist-toy-${toy}`), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); let bad = 0;
/** px (down +), in so many ms, then held so long; on which half; `with`: another thumb steers him meanwhile; `self`: the same thumb is steering him; `rest`: it has lain still till now (the clock starts as it moves) */
const HOW = [
  ['right 26 px in 0.12 s, lifted', 26, 120, 0, 0.75], ['right 30 px in 0.12 s, lifted', 30, 120, 0, 0.75], ['right 40 px in 0.12 s, lifted', 40, 120, 0, 0.75], ['right 40 px in 0.2 s, lifted', 40, 200, 0, 0.75], ['right 40 px, held 0.4 s', 40, 120, 400, 0.75], ['right 60 px in 0.12 s, lifted', 60, 120, 0, 0.75], ['right 60 px, held 0.1 s', 60, 120, 100, 0.75], ['right 60 px in 0.3 s', 60, 300, 0, 0.75], ['right 60 px in 0.5 s', 60, 500, 0, 0.75],
  ['left 26 px in 0.12 s, lifted', 26, 120, 0, 0.25], ['left 40 px in 0.12 s, lifted', 40, 120, 0, 0.25], ['left 40 px, held 0.2 s', 40, 120, 200, 0.25], ['left 60 px in 0.12 s, lifted', 60, 120, 0, 0.25],
  ['lay 0.7 s, then 44 px in 0.03 s', 44, 30, 0, 0.75, 'rest'], ['lay 0.7 s, then 44 px in 0.35 s', 44, 350, 0, 0.75, 'rest'], ['left, lay 0.7 s, 44 px in 0.03 s', 44, 30, 0, 0.25, 'rest'],
  ['second thumb 26 px, first steers', 26, 120, 0, 0.78, 'with'], ['second thumb 40 px, first steers', 40, 120, 0, 0.78, 'with'], ['second thumb 60 px, first steers', 60, 120, 0, 0.78, 'with'], ['second thumb 90 px, first steers', 90, 120, 0, 0.78, 'with'], ['steering thumb itself 40 px', 40, 120, 200, 0.3, 'self'],
  ['hop: right 24 px up in 0.12 s', -24, 120, 0, 0.75], ['hop: left 24 px up in 0.12 s', -24, 120, 0, 0.25], ['hop: right 40 px up in 0.12 s', -40, 120, 0, 0.75], ['hop: second thumb 40 px up', -40, 120, 0, 0.78, 'with'],
].filter((q) => q[0].includes(only));
/** and what is no pull: nothing comes, and he must stay up: px down, in so many ms, after it has lain 0.7 s; or it runs him meanwhile */
const CREEP = [['creep: rests, sinks 16 px in 1 s', 16, 1000], ['creep: rests, sinks 20 px in 0.6 s', 20, 600], ['creep: rests, sinks 30 px in 1 s', 30, 1000], ['creep: slips 14 px as it lands', 14, 30], ['creep: runs, sinks 20 px in 0.5 s', 20, 500, 'self']].filter((q) => q[0].includes(only));
for (const way of arg('ways', 'upright,sideways').split(',')) {
  const [W, H] = way === 'upright' ? [390, 844] : [844, 390], c = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true }), p = await c.newPage(), d = await c.newCDPSession(p); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  if (easy) { await p.tap('.ft-chip'); await p.locator('.ft-row button').first().tap(); await p.waitForTimeout(300); await p.waitForFunction(() => window.__toy.engine().player.grounded); await p.waitForTimeout(1200); }
  await p.evaluate(() => {
    const M = (window.__m = { on: false, seen: 0 }); let e = null;
    addEventListener('touchstart', (v) => { if (M.on && !M.t0 && ++M.seen === M.want) M.t0 = v.timeStamp; }, { capture: true, passive: true });
    addEventListener('touchmove', (v) => { if (M.t0 && !M.k14 && Math.abs(v.changedTouches[0].clientY - M.cy) >= 14) M.k14 = v.timeStamp - M.t0; if (M.on && M.self && !M.t0 && Math.abs(v.changedTouches[0].clientY - M.cy) >= 1) { M.t0 = v.timeStamp; } }, { capture: true, passive: true });
    const hook = () => { const now = window.__toy.engine(); if (now === e) return; e = now; const was = e.update.bind(e);
      e.update = (dt) => {
        const R = e.pieces.find((q) => q.kind === 'lampRoad'), P = e.player; R.fires.list = R.fires.list.filter((q) => q === M.q);
        if (M.on && M.t0 && !M.q) { const near = (M.with || M.self ? Math.max(0, P.vx) : 0) + 280, late = performance.now() - M.t0; M.q = { spec: { kind: M.hop ? 'low' : 'high', y: P.y, side: 1, from: P.x + 900, to: P.x - 700, speed: 280, teach: true }, phase: 'fly', t: 1, x: P.x + 29 + (near * (M.lead - late)) / 1000, y: P.y - (M.hop ? 15 : 84), vx: -280, hit: false, past: false }; R.fires.list.push(M.q); M.logAt = R.fires.log.length; }
        was(dt); if (!M.q || !M.on) return; const now = performance.now() - M.t0; if (!M.a && (M.hop ? !P.grounded : P.ducking)) M.a = now;
        if (!M.end) { for (const l of R.fires.log.slice(M.logAt)) if (l.what === 'touch' || l.what === 'past') { M.end = l.what; M.endAt = now; } } else if (!M.up && !P.ducking && P.grounded) M.up = now - M.endAt;
      }; };
    window.__hook = hook; hook();
  });
  const X = (k) => W * k, Y = H * 0.55;
  for (const [name, px, ms, hold, k, more] of HOW) {
    const cells = [], as = [], ups = [], ks = []; let worst = 0;
    for (const lead of LEADS) { let ok = 0; for (let i = 0; i < N; i++) {
      const on = new Map(), out = []; /* (never waited for: the page answers each touch only when it has drawn, and a stroke of 0.12 s would take 0.3) */ const send = (type, one) => { out.push(d.send('Input.dispatchTouchEvent', { type, touchPoints: (one ? [one] : [...on.values()]).map((q) => ({ ...q })) })); };
      await p.evaluate(([lead, hop, more, cy]) => { window.__hook(); const e = window.__toy.engine(); Object.assign(e.player, { x: more && more !== 'rest' ? 90 : 260, y: 1000, vx: 0, vy: 0, grounded: true, hp: 5, ducking: false }); const M = window.__m; for (const k of Object.keys(M)) delete M[k]; Object.assign(M, { on: false, seen: 0, lead, hop, with: more === 'with', self: more === 'self', want: more === 'with' ? 2 : more ? 99 : 1, cy }); }, [lead, px < 0, more ?? '', Y]);
      await p.waitForTimeout(420); await p.evaluate(() => { window.__m.on = true; }); const one = { id: 1, x: X(0.3), y: Y };
      if (more && more !== 'rest') { on.set(1, one); send('touchStart'); for (const x of [20, 40, 60]) { await p.waitForTimeout(12); one.x = X(0.3) + x; send('touchMove'); } await p.waitForTimeout(260); }
      const f = more === 'self' ? one : { id: 2, x: X(k), y: Y }; if (more !== 'self') { on.set(f.id, f); send('touchStart'); }
      if (more === 'rest') { await p.waitForTimeout(700); await p.evaluate(() => { window.__m.t0 = performance.now(); }); }
      const n = Math.max(2, Math.round(ms / 14)), t0 = Date.now(); for (let j = 1; j <= n; j++) { const r = t0 + (ms * j) / n - Date.now(); if (r > 0) await new Promise((z) => setTimeout(z, r)); f.y = Y + (px * j) / n; send('touchMove'); }
      if (hold) await p.waitForTimeout(hold); on.delete(f.id); send('touchEnd', on.size ? f : undefined); /* (with others on the glass a touchEnd names the one that lifts) */
      await p.waitForFunction(() => window.__m.end && window.__m.up !== undefined, null, { timeout: 1700 }).catch(() => {}); if (on.size) { on.clear(); send('touchEnd'); } await Promise.all(out); const m = await p.evaluate(() => { const { a, end, up, k14 } = window.__m; return { a, end, up, k14 }; });
      if (m.end === 'past') ok++; if (m.a) as.push(m.a); if (m.end === 'past' && m.up !== undefined) ups.push(m.up); if (m.k14) ks.push(m.k14); await p.waitForTimeout(120); }
      cells.push(`${lead}:${ok === N ? 'ok ' : ok ? `${ok}/${N}` : 'HIT'}`); if (lead >= 200 && ok < N) worst++; }
    const mid = (l) => (l.length ? Math.round([...l].sort((x, y) => x - y)[l.length >> 1]) : '-'), top = (l) => (l.length ? Math.round(Math.max(...l)) : '-'), red = worst > 0 || !as.length || (px > 0 && mid(as) - (mid(ks) === '-' ? 0 : mid(ks)) > 100); if (red) bad++;
    console.log(`${way.padEnd(9)}${easy ? 'Easy ' : ''}${name.padEnd(36)} ${cells.join('  ')}   14 px at ${String(mid(ks)).padStart(3)}  answers ${String(mid(as)).padStart(4)} / ${String(top(as)).padStart(4)}   up again ${String(mid(ups)).padStart(4)}${as.length < N * LEADS.length ? `   no answer ${N * LEADS.length - as.length} of ${N * LEADS.length}` : ''}${red ? '   RED' : ''}`);
  }
  for (const [name, px, ms, more] of CREEP) for (const k of [0.25, 0.75]) {
    if (more && k > 0.5) continue; let ducks = 0; for (let i = 0; i < 3; i++) {
      await p.evaluate(() => { window.__hook(); const e = window.__toy.engine(); Object.assign(e.player, { x: 260, y: 1000, vx: 0, vy: 0, grounded: true, hp: 5, ducking: false }); const M = window.__m; for (const k of Object.keys(M)) delete M[k]; M.on = false; }); await p.waitForTimeout(400);
      const f = { id: 1, x: X(k), y: Y }, send = (type) => d.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ ...f }] }); send('touchStart'); if (more) { f.x += 60; await p.waitForTimeout(30); send('touchMove'); await p.waitForTimeout(250); } else if (ms > 100) await p.waitForTimeout(700);
      await p.evaluate(() => { window.__d = 0; const e = window.__toy.engine(); clearInterval(window.__i); window.__i = setInterval(() => { if (e.player.ducking) window.__d++; }, 12); }); const n = Math.round(ms / 16), t0 = Date.now(); for (let j = 1; j <= n; j++) { const w = t0 + j * 16 - Date.now(); if (w > 0) await new Promise((z) => setTimeout(z, w)); f.y = Y + (px * j) / n; send('touchMove'); }
      await p.waitForTimeout(ms > 100 ? 200 : 800); await send('touchEnd'); await p.waitForTimeout(400); if (await p.evaluate(() => { clearInterval(window.__i); return window.__d > 0; })) ducks++; }
    if (ducks) bad++; console.log(`${way.padEnd(9)}${easy ? 'Easy ' : ''}${name.padEnd(36)} ${k < 0.5 ? 'left ' : 'right'}   ducked ${ducks} of 3${ducks ? '   RED' : ''}`);
  }
  await c.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
