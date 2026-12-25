/**
 * THE MONARCH BY A FINGER (8-10's gray toy; DIRECT-65): node tools/testlink/monarchshoot.mjs <out dir> [up|side] [normal|easy] [feather=3; 4: he dares, till Dot hides her eyes] [late=0.3] [shut=2.3] [below] [strip] [round=1; 2, 3: only that one] [both: all three, one after the other] [on=1: round three, so many stops past her next] [far: round two, the flower behind her back] [looks=2.5: round three, so long he sleeps to look (s)] [left, right: which thumb] [idle: round two, he dreams and stands] [stays=1: round two, so long he stands about by her (s)]
 * On the built page (build.py --toy w810), real touch events in real time, ONE thumb: it rests on the glass (his eyes are open), lifts at the feather, comes back when he has seen, and drags to where
 * she hangs, flicking up as it goes. `feather=0` never lifts. `below`: he does not go up for the third page. `strip`: a picture every 400 ms.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, how = 'up', set = 'normal', ...rest] = process.argv.slice(2), num = (k, d) => { const q = rest.find((r) => r.startsWith(`${k}=`)); return q ? +q.split('=')[1] : d; }, FEATHER = num('feather', 3), LATE = num('late', 0.3) * 1000, SHUT = num('shut', 2.3), MOST = num('most', 75), below = rest.includes('below'), strip = rest.includes('strip');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-w810'); fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const [w, h] = how === 'up' ? [390, 844] : [844, 390], b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage();
let bad = 0; page.on('pageerror', (e) => { bad++; console.log('PAGE ERROR', e.message.slice(0, 300)); });
await page.goto(`http://127.0.0.1:${srv.address().port}/`);
const ready = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 }); await ready();
if (set === 'easy') { await page.click('.mt-chip'); await page.click('text=Easy'); await page.waitForTimeout(300); await ready(); }
if (num('round', 1) > 1) { await page.click('.mt-chip'); await page.click(num('round', 1) === 2 ? 'text=Round two' : 'text=Round three'); await page.waitForTimeout(300); await ready(); }
const cdp = await ctx.newCDPSession(page), HAND = rest.includes('left') ? 0.16 : rest.includes('right') ? 0.84 : 0.6, f = { x: w * HAND, y: h * 0.78 }; let on = false, dir = 0;
const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: f.x, y: f.y, id: 1 }] }), wait = (ms) => page.waitForTimeout(ms);
const down = async () => { if (on) return; f.x = w * HAND; f.y = h * 0.78; dir = 0; on = true; await send('touchStart'); }, up = async () => { if (!on) return; on = false; dir = 0; await send('touchEnd'); };
const steer = async (d) => { await down(); if (d === dir) return; if (!d) { await up(); await down(); return; } dir = d; for (let i = 0; i < 3; i++) { f.x += d * 18; await send('touchMove'); } }, flick = async () => { await down(); for (let i = 0; i < 3; i++) { f.y -= 24; await send('touchMove'); await wait(12); } await wait(140); f.y += 72; await send('touchMove'); };
const st = () => page.evaluate(() => { const e = window.__toy.engine(), q = e.pieces.find((k) => k.kind === 'monarch'), m = q.m; return { t: e.gameTime, x: e.player.x, y: e.player.y, g: e.player.grounded, hp: e.player.hp, mode: m.mode, up: m.up + (m.dares(e.player) ? 1 : 0), off: m.off, pages: m.pages, at: m.perch, seen: m.seen, out: m.out, floor: m.row.floor, taken: m.count.taken, far: m.count.far, comes: m.count.comes, n: q.log.length, two: !!m.row.flowers, ...(m.row.round ? { three: true, k: m.k, hold: m.hold, known: m.known, tohim: m.tohim, after: m.stops.map((_, k) => m.after(k)), stops: m.stops.map((k) => m.row.perches[k]) } : {}), ...(m.row.flowers ? (() => { const D = e.pieces.find((k) => k.kind === 'dream'), f = e.platforms.find((k) => k.id === e.standingOnId); return { world: D.world, hang: D.hangs?.i ?? null, flowers: D.row.blooms.map((k) => k.x), pads: D.row.dream.map((b) => [b[0], b[1], b[2]]), i: m.perch ? m.row.perches.indexOf(m.perch) : -1, ear: m.ear, stir: m.stir, looks: m.looks, f: f ? [f.x, f.x + f.width] : null, falls: D.falls, held: D.fresh.holds() }; })() : {}) }; });
let k = 0; const shot = async (name) => page.screenshot({ path: path.join(out, `${how}-${set === 'easy' ? 'easy-' : ''}${String(k++).padStart(3, '0')}-${name}.jpg`), type: 'jpeg', quality: 84 });
let lives = -1; let last = '', pic = 0, saw = null, pick = 0, stood = 0, to = null, goal = null; const t0 = Date.now();
await shot('start'); await down();
for (;;) {
  const s = await st(); if (rest.includes('where') && s.pages >= num('from', 2) && Date.now() - pic > 200) { pic = Date.now(); console.log(s.t.toFixed(1), s.mode, Math.round(s.x), Math.round(s.floor - s.y), s.g ? 'stands' : 'air', s.world ?? '', s.hang ?? '-', s.i ?? '', s.held ? 'HELD' : '', s.at ? `${s.at.x},${s.floor - s.at.y}` : ''); }
  { const l = await page.evaluate(() => window.__toy.engine().lives); if (l !== lives) { console.log('lives', l, 'at', s.t.toFixed(1), 'hp', s.hp, 'pages', s.pages); lives = l; } }
  const name = `${s.mode}${s.mode === 'comes' ? s.up : ''}${s.off >= 2.3 ? '-asleep' : s.off >= 0.9 ? '-half' : ''}`;
  if (name !== last) { last = name; await wait(s.mode === 'reads' ? 700 : 60); await shot(name); } else if (strip && Date.now() - pic > 400) { pic = Date.now(); await shot('strip'); }
  if (s.mode === 'won' && !s.three && rest.includes('both')) { console.log(s.two ? 'round two' : 'round one', s.t.toFixed(1), 's, came', s.comes, 'taken', s.taken, 'hp', s.hp); await up(); await page.waitForFunction((two) => { const e = window.__toy.engine(), q = e.pieces.find((k) => k.kind === 'monarch'); return q && (two ? q.m.row.round : q.m.row.flowers) && e.player.grounded; }, s.two, { timeout: 15000 }); await wait(300); continue; }
  if (s.mode === 'won' || s.pages >= num('upto', 99) || Date.now() - t0 > MOST * 1000) { await wait(900); await shot('won'); console.log(how, set, 'feather', FEATHER, s.mode === 'won' ? 'WON' : 'not won', s.t.toFixed(1), 's, pages', s.pages, 'came', s.comes, 'too far', s.far, 'taken', s.taken, 'hp', s.hp); break; }
  if (s.three) { // round three: sleeps till he has seen her round, goes to a stop, hangs himself up, shuts his eyes on the beat
    if (s.mode === 'reads' || s.mode === 'carries' || s.mode === 'stands') { to = null; await wait(20); continue; }
    if (to === null) { await up(); if (s.off >= num('looks', 2.5)) { to = s.known; for (let j = 0; j < num('on', 1); j++) to = s.after[to]; console.log('  ', s.t.toFixed(1), 'she goes to', s.known, 'he to', to); } else await wait(20); continue; }
    if (s.hold === to) { if (s.tohim && s.up >= FEATHER) { if (on) { await wait(LATE); await up(); } } else if (on && dir) await steer(0); await wait(16); continue; }
    await down(); if (s.hold !== null) { await flick(); continue; }
    const Q = s.stops[to], rise = s.floor - s.y, high = Q.row === 1; let x = Q.x;
    if (s.mode === 'hangs' && s.k === to) { to = null; continue; }
    if (high && rise < 170) { x = rise < 20 ? (s.x < 1150 ? 1340 : s.x > 1300 ? 1260 : 420) : 420; if (s.g && s.x < 1300 && (rise < 20 ? s.x > 1150 && s.x < 1240 : rise < 90 ? s.x < 1090 : s.x < 900)) { await steer(-1); await flick(); continue; } }
    else if (!high && rise > 100 && s.x < 1000 && Q.x < 960) x = 130;
    const d = x - s.x; if (Math.abs(d) > 20) await steer(Math.sign(d)); if (x === Q.x && Math.abs(d) < 75 && s.g) await flick(); await wait(12); continue;
  }
  if (s.two) { // round two: the flower over him, lets go at the feather, over the dream to the flower she hangs by, lets go
    if (s.mode === 'reads' || s.mode === 'carries') { await wait(20); continue; }
    if (s.held) { await up(); await wait(120); continue; }
    const near = s.flowers.reduce((a, q) => (Math.abs(q - s.x) < Math.abs(a - s.x) ? q : a)), far = rest.includes('far'); if (s.world === 'awake' || s.mode !== 'hangs') pick = 0; else if (!pick) pick = s.ear;
    const goes = s.i * 2 + ((pick < 0) !== far ? 0 : 1), to = s.world === 'awake' || !pick ? near : s.flowers[goes] ?? near, d = to - s.x; if (rest.includes('idle') && s.world !== 'awake' && s.hang === null) { await down(); await wait(30); continue; }
    if (s.world !== 'awake' && s.stir > 0 && s.g && s.hang === null && (stood ||= Date.now()) && Date.now() - stood < num('stays', 0) * 1000) { await steer(0); await wait(16); continue; }
    if (s.hang !== null) {
      if (s.world !== 'awake') { if (pick && s.hang === goes) await up(); else if (!pick) await wait(16); else { await steer(Math.sign(d)); await flick(); } await wait(16); continue; }
      if (s.mode === 'comes' && s.up >= FEATHER && FEATHER) { if (on) { await wait(LATE); await up(); } else await wait(16); }
      else if (s.off > 0.1 && s.mode !== 'comes') await wait(16); else { await down(); if (dir) await steer(0); await wait(16); }
      continue;
    }
    if (s.world !== 'awake' && s.y - s.floor > 60) {
      const ups = s.pads.filter((q) => s.y - q[1] > 40 && s.y - q[1] < 100 && (!far || Math.abs(q[0] + q[2] / 2 - to) < 130)).map((q) => q[0] + q[2] / 2); if (s.g) goal = ups.length ? ups.reduce((a, q) => (Math.abs(q - s.x) - Math.sign(d) * 0.3 * q < Math.abs(a - s.x) - Math.sign(d) * 0.3 * a ? q : a)) : null;
      if (goal !== null) { const g = goal - s.x; await down(); if (Math.abs(g) > 18) await steer(Math.sign(g)); if (s.g && Math.abs(g) < 125) await flick(); await wait(12); continue; }
    }
    await down(); if (Math.abs(d) > 24) await steer(Math.sign(d)); else await steer(0);
    if (s.g && (Math.abs(d) < 60 || (!(far && Math.abs(d) > 200) && s.world !== 'awake' && s.f && (d > 0 ? s.f[1] - s.x : s.x - s.f[0]) < 40))) await flick(); await wait(12); continue;
  }
  if (s.mode === 'comes' && FEATHER && s.up >= FEATHER) { if (on) { await wait(LATE); await up(); } else await wait(20); continue; }
  if ((s.mode === 'settles' || s.mode === 'hangs') && !on) { if (SHUT > 2 ? s.out || s.off >= 3 : s.off >= SHUT) { await wait(150); saw = s.at; await down(); } else await wait(20); continue; }
  if ((s.mode === 'hangs' || s.mode === 'breath') && s.at) { const d = s.at.x - s.x; if (Math.abs(d) > 45) await steer(Math.sign(d)); if (Math.abs(d) < 75 && s.g) await flick(); await wait(16); continue; }
  if ((s.mode === 'comes' || s.mode === 'waits' || s.mode === 'leaves') && s.pages >= 2 && !below && s.y > s.floor - 230) {
    const rise = s.floor - s.y, left = s.x < 1480, at = left ? 1480 - s.x : s.x - 1480 /* from the middle, outward */, inside = rise < 20 && at > 580;
    await steer((left ? -1 : 1) * (inside ? -1 : 1)); if (!inside && s.g && at > [355, 530, 730, 920][Math.round(rise / 59)]) await flick(); await wait(16); continue;
  }
  if (!on && s.mode !== 'reads' && s.mode !== 'carries') await down(); if (dir) await steer(0); await wait(20);
}
await wait(1480); await shot('after'); if (rest.some((r) => r === 'round=3' || r === 'both')) { await wait(2600); await shot('ending'); } if (last.startsWith('won') && rest.some((r) => r === 'round=3' || r === 'both')) { const ok = await page.waitForSelector('.mt-over', { timeout: 9000 }).then(() => 'yes', () => 'NO'); console.log('THE LEVEL ENDS:', ok); await shot('over'); } if (bad) process.exitCode = 1; await b.close(); srv.close();
