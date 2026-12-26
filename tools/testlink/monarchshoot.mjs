/**
 * THE MONARCH BY A FINGER (8-10's gray toy; DIRECT-65): node tools/testlink/monarchshoot.mjs <out dir> [up|side] [normal|easy] [feather=3; 4: he dares, till Dot hides her eyes] [late=0.3] [shut=2.3] [below] [strip] [round=1; 2, 3: only that one] [both: all three, one after the other] [on=1: round three, so many stops past her next] [far: round two, the flower behind her back] [looks=2.5: round three, so long he sleeps to look (s)] [left, right: which thumb] [idle: round two, he dreams and stands] [stays=1: round two, so long he stands about by her (s)]
 * `game=http://127.0.0.1:3000/` (npx vite --port 3000; ENG-W6MUD): THE REAL GAME, as a player who has 8-9 behind him meets it: tapped on the map, her words, the start card, the three rounds in one go, the last picture, the scene, the end
 *   card, and the map after it, World 9 on it. A still of each.
 * On the built page (build.py --toy w810), real touch events in real time, ONE thumb: it rests on the glass (his eyes are open), lifts at the feather, comes back when he has seen, and drags to where
 * she hangs, flicking up as it goes. `feather=0` never lifts. `below`: he does not go up for the third page. `strip`: a picture every 400 ms.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, how = 'up', set = 'normal', ...rest] = process.argv.slice(2), num = (k, d) => { const q = rest.find((r) => r.startsWith(`${k}=`)); return q ? +q.split('=')[1] : d; }, FEATHER = num('feather', 3), LATE = num('late', 0.3) * 1000, SHUT = num('shut', 2.3), MOST = num('most', rest.some((r) => r.startsWith('game=')) ? 420 : 75), below = rest.includes('below'), strip = rest.includes('strip');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-w810'); fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const [w, h] = how === 'up' ? [390, 844] : [844, 390], b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage();
const GAME = rest.find((r) => r.startsWith('game='))?.slice(5) ?? ''; let bad = 0; page.on('pageerror', (e) => { bad++; console.log('PAGE ERROR', e.message.slice(0, 300)); });
if (GAME) {
  await ctx.route(/script\.google\.com/, (q) => q.abort());
  await page.addInitScript((easy) => { if (localStorage.getItem('sloth_howto_seen')) return; const L = localStorage; L.setItem('sloth_howto_seen', '1'); L.setItem('sloth_coach_done', '1'); L.setItem('sloth_difficulty', easy ? 'easy' : 'normal');
    for (let w = 1; w <= 8; w++) for (let m = 1; m <= 10; m++) if (w < 8 || m < 10) L.setItem(`sloth_lvl_${w}-${m}`, JSON.stringify({ completed: true, stars: 3, highScore: 100, bestTime: 80 })); }, set === 'easy');
}
await page.goto(GAME || `http://127.0.0.1:${srv.address().port}/`, { timeout: 200000 });
const pose = (name) => page.screenshot({ path: path.join(out, `${how}${set === 'easy' ? '-easy' : ''}-${name}.jpg`), type: 'jpeg', quality: 86 }), press = (sel) => page.locator(sel).first().evaluate((e) => e.click());
/** the map, at World `w`, its card on `m` */
const onMap = async (w, m) => { await page.waitForSelector('.wm-card', { timeout: 40000 }); await page.waitForTimeout(1200); for (let i = 0; i < 12; i++) { const at = Number((await page.locator('.wm-card-k span').first().innerText()).match(/(\d+)-/)?.[1]); if (at === w) break; await press(`button[aria-label^="${at < w ? 'Next' : 'Previous'}"]`).catch(() => {}); await page.waitForTimeout(900); }
  if (m) await page.locator(`.map-node[aria-label^="Stage ${w}-${m}:"]`).evaluate((e) => { if (!e.classList.contains('sel')) e.click(); }); await page.waitForTimeout(500); };
if (GAME) {
  await page.waitForSelector('.ttl-leaf', { timeout: 100000 }); await page.waitForTimeout(1500); await press('.ttl-leaf'); await page.waitForTimeout(900); if (await page.locator('.mp-card').count()) await page.locator('.mp-row button').nth(1).evaluate((e) => e.click());
  await onMap(8, 10); await pose('1-map'); await page.evaluate(() => { window.__toy = { engine: () => { const e = window.__engine; return typeof e === 'function' ? e() : e; } }; }); await page.locator('.wm-play').first().tap();
  // (what comes before the wood: her words, one picture after the other, and then the start card)
  let n = 0, was = ''; for (let i = 0; i < 240; i++) { if (await page.evaluate(() => (window.__toy.engine()?.gameTime ?? 0) > 0.1)) break; const say = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 240)); if (say !== was && say.length > 3) { was = say; await page.waitForTimeout(700); await pose(`2-before-${n++}`); console.log('BEFORE:', say); }
    else if (i % 4 === 3) { const go = page.locator('[data-start="true"]:visible, button:has-text("Continue"):visible, button:has-text("Next"):visible').first(); if (await go.count()) await go.tap({ timeout: 700 }).catch(() => {}); else await page.touchscreen.tap(w / 2, h * 0.55); } await page.waitForTimeout(400); }
  await page.waitForTimeout(900); await pose('3-start-card');
}
const ready = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 }); await ready();
if (set === 'easy' && !GAME) { await page.click('.mt-chip'); await page.click('text=Easy'); await page.waitForTimeout(300); await ready(); }
if (num('round', 1) > 1) { await page.click('.mt-chip'); await page.click(num('round', 1) === 2 ? 'text=Round two' : 'text=Round three'); await page.waitForTimeout(300); await ready(); }
const cdp = await ctx.newCDPSession(page), HAND = rest.includes('left') ? 0.16 : rest.includes('right') ? 0.84 : 0.6, f = { x: w * HAND, y: h * 0.78 }; let on = false, dir = 0;
const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: f.x, y: f.y, id: 1 }] }), wait = (ms) => page.waitForTimeout(ms);
const down = async () => { if (on) return; f.x = w * HAND; f.y = h * 0.78; dir = 0; on = true; await send('touchStart'); }, up = async () => { if (!on) return; on = false; dir = 0; await send('touchEnd'); };
const steer = async (d) => { await down(); if (d === dir) return; if (!d) { await up(); await down(); return; } dir = d; for (let i = 0; i < 3; i++) { f.x += d * 18; await send('touchMove'); } }, flick = async () => { await down(); for (let i = 0; i < 3; i++) { f.y -= 24; await send('touchMove'); await wait(12); } await wait(140); f.y += 72; await send('touchMove'); };
const st = async () => { const s = await page.evaluate(() => { const e = window.__toy.engine(), q = e.pieces.find((k) => k.kind === 'monarch'), m = q.m; return { x0: m.row.x0, t: e.gameTime, x: e.player.x, y: e.player.y, g: e.player.grounded, hp: e.player.hp, mode: m.mode, up: m.up + (m.dares(e.player) ? 1 : 0), off: m.off, pages: m.pages, at: m.perch, seen: m.seen, out: m.out, floor: m.row.floor, taken: m.count.taken, far: m.count.far, comes: m.count.comes, n: q.log.length, two: !!m.row.flowers, ...(m.row.round ? { three: true, k: m.k, hold: m.hold, known: m.known, tohim: m.tohim, after: m.stops.map((_, k) => m.after(k)), stops: m.stops.map((k) => m.row.perches[k]) } : {}), ...(m.row.flowers ? (() => { const D = e.pieces.find((k) => k.kind === 'dream'), f = e.platforms.find((k) => k.id === e.standingOnId); return { world: D.world, hang: D.hangs?.i ?? null, flowers: D.row.blooms.map((k) => k.x), pads: D.row.dream.map((b) => [b[0], b[1], b[2]]), i: m.perch ? m.row.perches.indexOf(m.perch) : -1, ear: m.ear, stir: m.stir, looks: m.looks, f: f ? [f.x, f.x + f.width] : null, falls: D.falls, held: D.fresh.holds() }; })() : {}) }; }); /* (in the level the three woods stand side by side: this hand knows each from its own left end) */ const d = s.x0 - 60; if (d) { s.x -= d; /* (she may hang at one of them: one thing, twice in here) */ if (s.at) s.at = { ...s.at, x: s.at.x - d }; if (s.stops) s.stops = s.stops.map((q) => ({ ...q, x: q.x - d })); if (s.flowers) s.flowers = s.flowers.map((q) => q - d); if (s.pads) for (const q of s.pads) q[0] -= d; if (s.f) for (let k = 0; k < 2; k++) s.f[k] -= d; } return s; };
let k = 0; const shot = async (name) => page.screenshot({ path: path.join(out, `${how}-${set === 'easy' ? 'easy-' : ''}${String(k++).padStart(3, '0')}-${name}.jpg`), type: 'jpeg', quality: 84 });
let lives = -1; let last = '', pic = 0, saw = null, pick = 0, stood = 0, to = null, goal = null; const t0 = Date.now();
await shot('start'); await down();
for (;;) {
  const s = await st(); if (rest.includes('where') && s.pages >= num('from', 2) && Date.now() - pic > 200) { pic = Date.now(); console.log(s.t.toFixed(1), s.mode, Math.round(s.x), Math.round(s.floor - s.y), s.g ? 'stands' : 'air', s.world ?? '', s.hang ?? '-', s.i ?? '', s.held ? 'HELD' : '', s.at ? `${s.at.x},${s.floor - s.at.y}` : ''); }
  { const l = await page.evaluate(() => window.__toy.engine().lives); if (l !== lives) { console.log('lives', l, 'at', s.t.toFixed(1), 'hp', s.hp, 'pages', s.pages); lives = l; } }
  const name = `${s.mode}${s.mode === 'comes' ? s.up : ''}${s.off >= 2.3 ? '-asleep' : s.off >= 0.9 ? '-half' : ''}`;
  if (name !== last) { last = name; await wait(s.mode === 'reads' ? 700 : 60); await shot(name); } else if (strip && Date.now() - pic > 400) { pic = Date.now(); await shot('strip'); }
  if (GAME && s.mode === 'won' && !s.three) { if (on) console.log('  round won at', s.t.toFixed(1), 's, came', s.comes, 'taken', s.taken, 'hp', s.hp); await up(); await wait(200); continue; }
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
    const near = s.flowers.reduce((a, q) => (Math.abs(q - s.x) < Math.abs(a - s.x) ? q : a)), far = rest.includes('far') || (!!GAME && s.pages >= 1 && set !== 'easy') /* (on Normal she hears him in the near flower from the second page on) */; if (s.world === 'awake' || s.mode !== 'hangs') pick = 0; else if (!pick) pick = s.ear;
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
if (GAME) {
  await up(); let card = false, was = '', n = 0; const from = Date.now();
  // (her book, then the scene: on through it as a player goes, a tap a picture)
  for (let i = 0; i < 400 && !card; i++) { card = await page.evaluate(() => !!document.querySelector('.clr-hero')); if (card) break; const say = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 260)); if ((say !== was && say.length > 3) || i % 16 === 0) { if (say !== was) console.log('AFTER', ((Date.now() - from) / 1000).toFixed(1), 's:', say); was = say; await page.waitForTimeout(500); await pose(`4-after-${String(n++).padStart(2, '0')}`); }
    else if (i % 5 === 4 && Date.now() - from > 16000) { const go = page.locator('button:has-text("Continue"):visible, button:has-text("Next"):visible').first(); if (await go.count()) await go.tap({ timeout: 700 }).catch(() => {}); else await page.touchscreen.tap(w / 2, h * 0.55); } await page.waitForTimeout(350); }
  await page.waitForTimeout(5000); await pose('5-end-card'); console.log(card ? 'THE END CARD: ' + (await page.evaluate(() => document.querySelector('.clr-hero').parentElement.innerText.replace(/\s+/g, ' ').slice(0, 260))) : 'NO END CARD');
  const back = page.locator('button:has-text("Map"):visible').first(); if (await back.count()) await back.evaluate((e) => e.click()); await page.waitForTimeout(2500); await pose('6-map-after');
  await page.waitForSelector('.wm-card', { timeout: 20000 }).catch(() => {}); console.log('THE MAP:', await page.evaluate(() => [document.querySelector('.wm-card')?.innerText, ...[...document.querySelectorAll('.map-node')].map((q) => q.getAttribute('aria-label'))].join(' | ').replace(/\s+/g, ' ').slice(0, 700)));
  await onMap(9, 0).catch((e) => console.log('no way to World 9:', e.message.slice(0, 120))); await pose('7-world-9'); console.log('WORLD 9:', await page.evaluate(() => document.querySelector('.map-node')?.getAttribute('aria-label') + ' ' + (document.querySelector('.map-node')?.disabled ? 'SHUT' : 'open')), '| saved:', await page.evaluate(() => localStorage.getItem('sloth_lvl_8-10')));
  if (bad || !card) process.exitCode = 1; await b.close(); srv.close(); process.exit();
}
await wait(1480); await shot('after'); if (rest.some((r) => r === 'round=3' || r === 'both')) { await wait(2600); await shot('ending'); } if (last.startsWith('won') && rest.some((r) => r === 'round=3' || r === 'both')) { const ok = await page.waitForSelector('.mt-over', { timeout: 9000 }).then(() => 'yes', () => 'NO'); console.log('THE LEVEL ENDS:', ok); await shot('over'); } if (bad) process.exitCode = 1; await b.close(); srv.close();
