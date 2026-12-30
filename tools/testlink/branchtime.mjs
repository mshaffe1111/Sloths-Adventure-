/** HOW FAST A BRANCH ANSWERS A THUMB (ENG-W9FIRE; Matt, 12-28: "it's not reactive enough"): node tools/testlink/branchtime.mjs <toy> [ways=upright,sideways] [n=6]
 *  Real touch events on the built page (build.py --toy w93p). From the finger's landing, or a swipe's first move, to (a) he visibly moves, (b) a fire on the side he leaves can no longer touch him; ms, the middle one and the
 *  worst of n. `known`: when the glass could first know what it was, by the touch's own stamp (a lone tap: as it lifts; a swipe: its first move 12 px on; a second thumb: as it lands). `late`: safe, so long after that; of it the time the browser took to hand the touch on (a slow machine draws while it should listen). `-`: it did nothing.
 *  Exits 1 where one did nothing, or the middle one of `late`, without that, is over 50 ms */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), here = path.dirname(fileURLToPath(import.meta.url)), toy = process.argv[2], arg = (k, d) => process.argv.find((q) => q.startsWith(`${k}=`))?.slice(k.length + 1) ?? d, N = Number(arg('n', '6'));
const dist = path.join(process.env.DIST ?? here, `dist-toy-${toy}`), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); let bad = 0;
/** each: what the fingers do (t in ms from the start; the clock starts at the event marked *), and when it is known (ms on that clock) */
const tap = (long, slide = 0) => ({ known: long, ev: [[0, 'down', 1, 0, 0, '*'], ...(slide ? [[long / 2, 'move', 1, slide * 0.6, slide * 0.8]] : []), [long, 'up', 1]] }), run = [[0, 'down', 1, 0, 0], [20, 'move', 1, 30, 0], [40, 'move', 1, 60, 0]];
const swipe = (at, x, s) => Array.from({ length: 8 }, (_, i) => [at + i * 12, 'move', 1, x, s * 8 * (i + 1), i ? '' : '*']);
const HOW = { 'tap 0.07 s': tap(70), 'tap 0.12 s': tap(120), 'tap 0.2 s': tap(200), 'tap 0.12 s, slides 25 px': tap(120, 25), 'swipe': (s) => ({ known: 12, ev: [[0, 'down', 1, 0, 0], ...swipe(30, 0, s), [180, 'up', 1]] }), 'swipe, thumb steering': (s) => ({ known: 12, ev: [...run, ...swipe(300, 60, s), [600, 'up', 1]] }),
  'second thumb, first steers': { known: 0, ev: [...run, [300, 'down', 2, 0, 0, '*'], [370, 'up', 2], [600, 'up', 1]] }, 'tap 30 ms after steering': { known: 100, ev: [...run, [300, 'up', 1], [330, 'down', 1, 40, 0, '*'], [430, 'up', 1]] } };
for (const way of arg('ways', 'upright,sideways').split(',')) {
  const [W, H] = way === 'upright' ? [390, 844] : [844, 390], c = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true }), p = await c.newPage(), d = await c.newCDPSession(p); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => {
    const e = window.__toy.engine(), was = e.update.bind(e), M = (window.__m = { want: 0, kind: '', seen: 0, t0: 0, a: 0, b: 0, from: 0 }), Y = 760;
    for (const k of ['touchstart', 'touchmove', 'touchend']) addEventListener(k, (v) => { const c = v.changedTouches[0]; if (M.t0 && !M.known && (M.rule === 'end' ? k === 'touchend' : k === 'touchmove' && Math.abs(c.clientY - M.cy) >= 12)) { M.known = v.timeStamp - M.t0; M.lag = performance.now() - v.timeStamp; } if (M.kind !== k || M.t0) return; if (++M.seen === M.want) { M.t0 = v.timeStamp; M.y0 = e.player.y; if (M.rule === 'land') { M.known = 0.01; M.lag = performance.now() - v.timeStamp; } } }, { capture: true, passive: true });
    e.update = (dt) => {
      for (const q of e.pieces) if (q.kind === 'emberBranch') { q.fires.clear(); for (const l of q.bark ?? []) for (const k of l) k.black = false; } was(dt); if (!M.t0) return; const y = e.player.y, now = performance.now();
      if (!M.a && (Math.abs(y - M.y0) > 0.5 || e.player.clawTurn !== undefined)) M.a = now - M.t0;
      // (a low coal's round, its share of it, against his body: fireLine.ts fireTouches; and what a swing spares him: player.clawSafe)
      const off = M.from === 'top' ? y - 78 > Y - 15 + 9.3 : y - 6 < Y + 38 + 15 - 9.3; if (!M.b && (e.player.clawSafe || off)) M.b = now - M.t0;
    };
  });
  const fingers = new Map(), at = (id) => (id === 1 ? [W * 0.3, H * 0.6] : [W * 0.78, H * 0.6]);
  for (const from of ['top', 'under']) for (const [name, q0] of Object.entries(HOW)) {
    const q = typeof q0 === 'function' ? q0(from === 'top' ? 1 : -1) : q0, as = [], bs = [], ks = [], ls = [], gs = []; let none = 0;
    for (let i = 0; i < N; i++) {
      await p.evaluate(([from]) => { const e = window.__toy.engine(); e.player.hp = 5; e.claw = null; Object.assign(e.player, { x: 4900, y: 760, vx: 0, vy: 0, hanging: false, grounded: true }); window.__m.t0 = 0; }, [from]); await p.waitForTimeout(500);
      if (from === 'under') { await d.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: W * 0.3, y: H * 0.6, id: 9 }] }); await p.waitForTimeout(60); await d.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(850); }
      const mark = q.ev.findIndex((e) => e[5] === '*'), kind = q.ev[mark][1] === 'down' ? 'touchstart' : 'touchmove', want = q.ev.slice(0, mark + 1).filter((e) => (e[1] === 'down' ? 'touchstart' : e[1] === 'move' ? 'touchmove' : '') === kind).length;
      await p.evaluate(([kind, want, from, rule, cy]) => Object.assign(window.__m, { kind, want, from, rule, cy, known: 0, seen: 0, t0: 0, a: 0, b: 0 }), [kind, want, from, kind === 'touchmove' ? 'swipe' : q.known ? 'end' : 'land', H * 0.6]);
      const t0 = Date.now() + 40 + Math.random() * 33; fingers.clear();
      for (const [t, what, id, dx = 0, dy = 0] of q.ev) { const w = t0 + t - Date.now(); if (w > 0) await new Promise((r) => setTimeout(r, w)); const [x, y] = at(id), lifts = what === 'up' ? fingers.get(id) : null; if (lifts) fingers.delete(id); else fingers.set(id, { x: x + dx, y: y + dy, id }); await d.send('Input.dispatchTouchEvent', { type: what === 'down' ? 'touchStart' : what === 'move' ? 'touchMove' : 'touchEnd', touchPoints: lifts ? (fingers.size ? [lifts] : []) : [...fingers.values()] }); }
      await p.waitForTimeout(700); const m = await p.evaluate(() => ({ a: window.__m.a, b: window.__m.b, known: window.__m.known, lag: window.__m.lag })); if (!m.a || !m.b) none++; else { as.push(m.a); bs.push(m.b); ks.push(m.known); ls.push(m.b - m.known); gs.push(m.lag); }
    }
    const mid = (l) => (l.length ? Math.round([...l].sort((x, y) => x - y)[l.length >> 1]) : '-'), top = (l) => (l.length ? Math.round(Math.max(...l)) : '-'), late = ls.length ? mid(ls) - mid(gs) : Infinity, red = none > 0 || late > 50; if (red) bad++;
    console.log(`${way.padEnd(9)} ${from.padEnd(6)} ${name.padEnd(28)} known ${String(mid(ks)).padStart(4)}   (a) moves ${String(mid(as)).padStart(4)} / ${String(top(as)).padStart(4)}   (b) safe ${String(mid(bs)).padStart(4)} / ${String(top(bs)).padStart(4)}   late ${String(mid(ls)).padStart(4)} / ${String(top(ls)).padStart(4)} (of it this machine's own ${String(mid(gs)).padStart(3)})${none ? `   NOTHING ${none} of ${N}` : ''}${red ? '   RED' : ''}`);
  }
  await c.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
