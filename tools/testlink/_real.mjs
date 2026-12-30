/**
 * THE BENT TREES' PAGE (ENG-STEPFOOT; toy/BentToyApp.tsx), PLAYED WITH REAL TOUCHES by touch-sized Chromium in real time, both ways up:
 *   node tools/testlink/bentplay.mjs <out dir> [--thumb late|child|wild|look] [--seed 1] [--easy]
 * It serves tools/testlink/dist-toy-bent. Nobody is told the bend a ledge wants: each thumb learns from its own misses (short: more; long: less), as he does.
 *   late   learns, sees the breath, and lets go 0.35 s after he meant to
 *   child  its hand is 15 % off; it does not wait for the breath before it has missed twice on a tree
 *   wild   never stops: a pull of any size, any way back, let go at once, and the next
 *   sure   knows the bend each tree asks for and the moment for it, and misses only by its own hand (4 %): how long the level is
 *   --hand left|right: WHERE THE THUMB RESTS, 90 px from that edge of the glass, and it never has more room than that (DIRECT-57, 12-25: a pull of 150 px never fitted a left thumb held
 *          upright, and these players, who came down wherever they liked, never showed it)
 *   --toy cough|rough|row|still|whole: that one of the page's own, by the name on its switch
 *   sloppy  the late one, that slips as it lands (0.2 to 0.35 s, up to 40 px, any way) and pulls askew
 *   impatient  never waits for a breath: a pull about every second
 *   blind, holds, rests  right held and a pull to the right every 1.5 to 4 s; right held for ever; nothing. These must NOT get to the end: 120 s each
 *   --lag 100  every let-go comes so much later (ms): an ordinary phone
 *   --one  the walks with ONE thumb: the one that walks him slides up to jump
 *   look   the late one, with a picture of every pull, flight and landing
 * Exit 1 when it is not done in 300 s, or an error came.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), `dist-toy-${process.argv.includes('--page') ? process.argv[process.argv.indexOf('--page') + 1] : 'bent'}`), out = process.argv[2], opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const hand = opt('--hand', 'left'), toy = opt('--toy', ''), thumb = opt('--thumb', 'late'), easy = process.argv.includes('--easy'), one = process.argv.includes('--one'), lag = Number(opt('--lag', '0'));
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = 'http://127.0.0.1:5897/', b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].filter(([k]) => k === opt('--way', 'upright')).map(async ([n, W, H]) => {
  let seed = Number(opt('--seed', '1')) * 7919 + W;
  const roll = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, off = () => (roll() + roll() + roll() - 1.5) / 1.5;
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: thumb === 'look' ? 2 : 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  const c = await ctx.newCDPSession(page), send = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const st = () => page.evaluate(() => { const e = window.__toy.engine(), q = e.pieces.find((z) => z.kind === 'bentTree'), r = q.at, i = q.rows.indexOf(r), m = !r ? null : r.mouth ? { x: r.mouth.x, floor: r.mouth.y } : r.land ?? q.rows[i + 1] ?? (r.goal && { x: (r.goal.x0 + r.goal.x1) / 2, floor: r.goal.floor }); const nx = r && !r.mouth && !r.land && q.rows[i + 1]; return { crown: nx ? Math.round((nx.floor - 170 - (nx.old ? 70 : 48) - e.camera.y) * e.zoom) : r?.mouth ? Math.round((r.mouth.y - 60 - e.camera.y) * e.zoom) : 99, tip: nx ? Math.round((nx.floor - 170 - e.camera.y) * e.zoom) : 99, vx: e.player.vx, pinned: q.state === 'pinned', out: q.out, rest: !!r?.rest, asks: q.asks?.k ?? 0, own: q.asks ? q.asks.k - (r?.lean ?? 0) * q.asks.side : 0, lean: (r?.lean ?? 0) * (q.asks?.side ?? 0), bed: !!r?.bed && !q.moved.has(r), pulls: !!q.pull, seat: q.seat, windy: !!r?.breath, still: !!r?.still, rough: r?.breath === 'rough', mouth: !!r?.mouth, old: !!r?.old, wind: q.wind, tells: !!document.querySelector('.ft-line'), t: e.gameTime, x: Math.round(e.player.x), y: Math.round(e.player.y), state: q.state, tree: i, breath: r?.breath ? q.breath({ t: e.gameTime }, r) : 0, dx: m ? m.x - r.x : 0, up: m ? r.floor - m.floor : 0, k: q.bend.k, shots: q.shots, misses: q.misses, smoke: !!q.smoke, zoom: e.zoom, sees: m ? (m.x - e.camera.x) * e.zoom > 0 && (m.x - e.camera.x) * e.zoom < innerWidth && (m.floor - e.camera.y) * e.zoom > 40 && (r.floor - e.camera.y) * e.zoom < innerHeight : true, whole: (e.player.y - 84 - e.camera.y) * e.zoom > 0 && (e.player.y - e.camera.y) * e.zoom < innerHeight && (e.player.x - 30 - e.camera.x) * e.zoom > 0 && (e.player.x + 30 - e.camera.x) * e.zoom < innerWidth, done: /stage cleared/i.test(document.body.innerText) }; });
  let cut = 0, looks = 0;
  const until = async (f, s, what) => { for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(12)) { const q = await st(); if (q.state === 'on' || q.state === 'flies' || (q.state === 'cough' && q.out >= 0) || q.state === 'landed') { looks++; if (!q.whole) cut++; } if (f(q)) return q; } throw new Error(`${what}: ${JSON.stringify(await st())}`); };
  const shot = (k) => page.screenshot({ path: path.join(out, `${n}-${toy}${thumb}-${k}.jpg`), type: 'jpeg', quality: 84 });
  const crowns = [], spent = {}, px = [], still = [], know = {}, zooms = [], says = [];
  let rough = 0, unseen = 0, smoked = 0, fine = 0;
  try {
    await page.addInitScript(() => { localStorage.setItem('sloth_howto_seen', '1'); localStorage.setItem('sloth_coach_done', '1'); window.__toy = { engine: () => (typeof window.__engine === 'function' ? window.__engine() : window.__engine) }; });
    await page.goto(url, { timeout: 120000 }); await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 120000 }); await page.waitForTimeout(1500); await page.evaluate(() => window.__play('9-7')); await page.waitForFunction(() => window.__toy.engine()?.pieces?.some((q) => q.kind === 'bentTree'), null, { timeout: 90000 });
    await page.evaluate(() => { const L = (window.__heard = []), seen = new Map(); setInterval(() => { const e = window.__toy.engine(), q = e?.pieces?.find((z) => z.kind === 'bentTree'), now = performance.now(); for (const l of document.body.innerText.split('\n').map((z) => z.trim()).filter((z) => z.length > 6)) { const was = seen.get(l); if (!was || now - was > 1200) L.push(`${e?.gameTime?.toFixed(1)}s tree${q ? q.rows.indexOf(q.at) + 1 : '-'} ${q?.state}: ${l}`); seen.set(l, now); } }, 150); });
    (async () => { const had = new Set(); let k = 0; for (;;) { await new Promise((z) => setTimeout(z, 400)); let w; try { w = await page.evaluate(() => { const q = window.__toy.engine()?.pieces?.find((z) => z.kind === 'bentTree'); return q && `${q.state}${['on', 'off'].includes(q.state) ? '' : ''}`; }); if (['cough', 'sits', 'pinned', 'inside', 'done', 'spat', 'lost', 'gulp'].includes(w) && !had.has(w)) { had.add(w); await page.waitForTimeout(w === 'cough' ? 2600 : 900); await page.screenshot({ path: path.join(out, `${n}-r-${w}.jpg`), type: 'jpeg', quality: 80 }); } else if (++k % 30 === 0) await page.screenshot({ path: path.join(out, `${n}-r-${String(k).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 80 }); } catch { return; } } })();
    if (easy) { await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: 'Normal', exact: true }).tap(); await page.waitForTimeout(500); }
    const q0 = await until((q) => q.t > 0.6, 30, 'the start'); if (thumb === 'look') await shot('00-start');
    if (toy !== 'whole') {
      const at = { x: W * 0.3, y: H * 0.7, id: 1 };
      await send('touchStart', [at]);
      for (let k = 8; k <= 56; k += 8) await send('touchMove', [{ ...at, x: at.x + k }]);
      await until((q) => q.state === 'on', 6, 'to the tree'); await send('touchEnd', []);
    }
    // (from the finger that leaves the glass to him in the air, on the page's own clock)
    await page.evaluate(() => { const L = (window.__lags = []); let up = 0, was = ''; addEventListener('touchend', () => { up = was === 'on' ? performance.now() : 0; }, { capture: true, passive: true }); const f = () => { requestAnimationFrame(f); const z = window.__toy.engine()?.pieces.find((q) => q.kind === 'bentTree')?.state; if (z === 'flies' && was !== 'flies' && up) { L.push(performance.now() - up); up = 0; } was = z; }; f(); });
    if (thumb === 'blind' || thumb === 'holds' || thumb === 'rests') {
      let far = -1; const R = { x: W * 0.4, y: H * 0.7, id: 1 }, press = async () => { await send('touchStart', [R]); for (let k = 10; k <= 80; k += 14) await send('touchMove', [{ ...R, x: R.x + k }]); };
      if (thumb !== 'rests') await press();
      for (const end = Date.now() + 120000; Date.now() < end; ) { await page.waitForTimeout(thumb === 'blind' ? 1500 + roll() * 2500 : 3000); if (thumb === 'blind') { await send('touchEnd', []); const U = { x: W - 90, y: H * 0.7, id: 1 }; if (roll() < 0.5) { await send('touchStart', [U]); await send('touchMove', [{ ...U, y: U.y - 30 }]); await send('touchMove', [{ ...U, y: U.y - 60 }]); await send('touchEnd', []); } await press(); } const z = await st(); far = Math.max(far, z.tree); if (z.done) throw new Error(`${thumb} got to the end`); }
      console.log(`${n} ${toy} ${thumb}${easy ? ' easy' : ''}: not at the end after 120 s, as it should be; as far as tree ${far + 1}`); await shot('99-stays'); await ctx.close(); return;
    }
    await page.waitForTimeout(500);
    let i = 0, last = null;
    for (;;) {
      const q = await until((z) => z.state === 'on' || z.state === 'off' || z.done, 16, 'the next tree');
      if (q.done) break;
      if (last) spent[last.k] = (spent[last.k] ?? 0) + q.t - last.t;
      last = { k: q.tree, t: q.t };
      if (q.rest) { await until((z) => z.done, 12, 'the end'); break; }
      if (q.t - q0.t > 420) throw new Error('not done in 420 s');
      if (q.state === 'off') {
        // ON FOOT: the thumb pushes him to the right and stays down; stopped, the other one flicks up, twice where once does not do. The child's stops now and then to look (0.4 to 1.2 s)
        const w0 = q.t; let x = -1, since = Date.now(), high = false, looks = Date.now() + 1500;
        const L = { x: hand === 'left' ? 90 : W * 0.4, y: H * 0.74, id: 1 }, R = { x: W - 80, y: H * 0.7, id: 2 };
        let held = null; const push = async () => { await send('touchStart', [L]); for (let k = 8; k <= 56; k += 8) await send('touchMove', [(held = { ...L, x: L.x + k })]); }, off_ = async () => { if (held) { await send('touchEnd', [held]); held = null; } };
        // (--one: with the thumb that walks him: up; for the second jump it lifts, comes down again and goes up)
        const slide = async (d) => { for (let k = 1; k <= 3; k++) { await send('touchMove', [{ ...held, y: held.y + (d * k) / 3 }]); await page.waitForTimeout(16); } held = { ...held, y: held.y + d }; };
        const flick = async (twice = false) => { if (one) { if (twice) { await off_(); await send('touchStart', [(held = L)]); } await slide(-52); await page.waitForTimeout(260); return; } const f = (d) => [held, { ...R, y: R.y - d }].filter(Boolean); await send('touchStart', f(0)); await send('touchMove', f(26)); await send('touchMove', f(56)); await page.waitForTimeout(300); await send('touchEnd', [{ ...R, y: R.y - 56 }]); }; // (touchEnd names the finger that LEAVES the glass)
        await page.waitForTimeout(thumb === 'sure' ? 150 : 450); await push();
        for (;;) {
          const z = await st(); if (z.state !== 'off' || z.done) break;
          if (z.t - w0 > 60) throw new Error(`on foot: stuck at ${z.x},${z.y}`);
          if (Math.abs(z.x - x) > 3) { x = z.x; since = Date.now(); }
          if (Date.now() - since > (thumb === 'sure' ? 90 : 260)) { await flick(); if (high) { if (!one) await page.waitForTimeout(40); await flick(true); } if (one) { await off_(); await push(); } high = !high; since = Date.now() + 420; } else if (Date.now() - since < 0 && z.vx > 200) high = false;
          if (thumb === 'child' && Date.now() > looks) { await off_(); await page.waitForTimeout(400 + roll() * 800); await push(); looks = Date.now() + 1500 + roll() * 2500; since = Date.now(); }
          await page.waitForTimeout(16);
        }
        await off_(); says.push(`walk ${((await st()).t - w0).toFixed(1)}s`);
        continue;
      }
      // (the table: the white one gives him its chair, whatever the thumb does. The sure one and the never-still one touch as soon as they may, the others look on for a while)
      if (q.still && q.seat < 0) { await until((z) => z.state === 'sits' && z.seat > (thumb === 'sure' || thumb === 'wild' ? 1 : thumb === 'late' ? 2.5 : 4), 12, 'the chair'); says.push('sits'); if (thumb === 'look') await shot('sits'); await send('touchStart', [{ x: W / 2, y: H * 0.6, id: 1 }]); await page.waitForTimeout(60); await send('touchEnd', []); await until((z) => z.state === 'on', 4, 'up from the chair'); await page.waitForTimeout(150); }
      // (what it knows of this tree: too short under lo, too long over hi)
      const w = (know[q.tree] ??= { lo: 0.1, hi: 1.5, want: 0.55 + 0.25 * Math.min(1, q.up / 400), n: 0 }), wild = thumb === 'wild' || thumb === 'impatient', side = Math.sign(-q.dx);
      // (at the mouth out of habit as at the tree before: with the breath out; spat back, it tries the other half)
      // (his sleep is spoilt: it lets go in the first breath that comes, as it has learned; after a miss there it has seen that a short one gives little, and waits for the long one)
      // (the still tree: it waits for a wind, as it has learned; none comes in 3 s, the late one's, or 4.5, the child's, and it pulls by itself)
      if (q.still && !wild) { w.want = 0.6; if (thumb !== 'sure') await page.waitForTimeout(1200); }
      if (thumb === 'sure') {
        // (it sees where he is and what tree that is for 0.35 s; an old one it holds before the wind, the others it pulls when the wind is there)
        await page.waitForTimeout(350 + roll() * 150);
        const thin = q.windy && !q.old && !q.still && !q.mouth && q.own > 1, pull = q.mouth ? 0.7 : q.old || thin ? 1 : Math.min(1, q.own), from = { x: hand === 'left' ? 90 : W - 90, y: H * 0.62, id: 1 }, len = 12 + pull * 63 * (1 + off() * 0.04), to = (u) => ({ ...from, x: from.x + side * 0.85 * len * u, y: from.y + 0.52 * len * u });
        if (q.old) await until((z) => (q.dx > 0 ? 1 : -1) * z.breath <= 0, 8, 'before the wind');
        { const g = await st(); crowns.push([g.tip, g.crown, q.tree + 1]); } await send('touchStart', [from]); for (let k = 1; k <= 7; k++) { await send('touchMove', [to(k / 7)]); await page.waitForTimeout(q.bed ? 95 : 20); }
        const h0 = (await st()).t;
        if (q.mouth) await until((z) => z.breath < -0.4, 9, 'the breath in');
        else if (q.windy && !q.still) await until((z) => (q.own > 1 ? z.k >= q.asks - 0.05 : Math.abs(z.k - q.asks) < 0.08), 12, 'the bend');
        if (!(await st()).sees) unseen++; { const g = await st(); zooms.push(g.zoom); px.push(`${q.tree + 1}:${(84 * g.zoom).toFixed(0)}${g.sees ? '' : '!'}`); }
        if (lag) await page.waitForTimeout(lag); still.push([(await st()).t - h0, h0 - q.t, q.tree + 1]); const n0 = q.shots.length; await send('touchEnd', []);
        const d = await until((y) => y.shots.length > n0, 9, 'down'), s = d.shots[n0], made = !s.fell && (!!s.caught || Math.abs(s.y + q.up) < 8);
        w.n++; if (s.caught) fine++; says.push(`${q.tree + 1}:${s.k.toFixed(2)}${s.caught ? '*' : made ? '+' : '-'}@${(d.t - q0.t).toFixed(0)}`);
        continue;
      }
      const way = q.dx > 0 ? 1 : -1, sick = q.rough && way > 0 && !q.old && !w.flown && thumb !== 'wild' ? (rough++ ? 0.75 : 0.2) : 0; // (way: the breath that helps from here. Flown over it once, it has seen that no wind is needed)
      const habit = q.mouth && !wild, waits = !wild && !sick && (habit || q.old || ((thumb !== 'child' || q.misses >= 2) && w.want > 1));
      if (habit) w.want = 1;
      // (at the old tree out of habit too: it sees the wind blow, pulls, lets go. After a miss the late one, after two the child, has seen that it gives nothing so, and holds the pull till the wind comes)
      const holds = q.old && !wild && w.n >= (thumb === 'child' ? 2 : 1);
      if (q.old && !wild) { w.want = 1.4; if (!holds) await until((z) => way * z.breath > 0.3, 8, 'the wind'); else await until((z) => way * z.breath <= 0, 8, 'before the wind'); }
      const far = thumb === 'impatient' ? 0.55 + roll() * 0.5 : wild ? 0.2 + roll() * 1.1 : (sick ? 1 : Math.min(1, w.want)) * (thumb === 'child' ? 1 + off() * 0.15 : 1 + off() * 0.05), len = Math.min(78, 12 + far * 63), slope = wild ? roll() * 1.3 : 0.5 + off() * (thumb === 'sloppy' ? 0.7 : thumb === 'child' ? 0.4 : 0.15);
      const from = { x: hand === 'left' ? 90 : W - 90, y: H * 0.62, id: 1 }, to = (u) => ({ ...from, x: from.x + side * (wild && roll() < 0.12 ? -1 : 1) * Math.cos(slope) * len * u, y: from.y + Math.sin(slope) * len * u });
      if (thumb === 'sloppy' && roll() < 0.5) {
        const a = roll() * 6.28, d = roll() * 40, was = q.shots.length; await send('touchStart', [from]); await send('touchMove', [{ ...from, x: from.x + Math.cos(a) * d * 0.5, y: from.y + Math.sin(a) * d * 0.5 }]); await page.waitForTimeout(120 + roll() * 130); await send('touchMove', [{ ...from, x: from.x + Math.cos(a) * d, y: from.y + Math.sin(a) * d }]); await send('touchEnd', []); await page.waitForTimeout(260);
        const z = await st(); if (z.shots.length > was || z.state === 'flies' || z.state === 'whips') throw new Error(`a slip of ${d.toFixed(0)} px threw him, tree ${q.tree + 1}`); if (z.state !== 'on') continue;
      }
      const steps = wild ? 4 : 9, slow = q.bed && !wild && w.slipped ? 80 : 24; // (somebody's bed: jerked once, it goes softly)
      { const g = await st(); crowns.push([g.tip, g.crown, q.tree + 1]); } await send('touchStart', [from]);
      for (let k = 1; k <= steps; k++) { await send('touchMove', [to(k / steps)]); await page.waitForTimeout(wild ? 12 : slow); }
      if (!wild) await page.waitForTimeout(150);
      if (q.bed && !(await st()).pulls) { await send('touchEnd', []); w.slipped = true; says.push(`${q.tree + 1}:slips`); await page.waitForTimeout(wild ? 60 : 500); continue; }
      if (sick) { await until((z) => z.breath <= 0, 8, 'a breath over'); await until((z) => z.breath >= sick, 9, 'the breath'); await page.waitForTimeout(thumb === 'child' ? 60 + roll() * 200 : 120); }
      if (waits) { const need = habit ? 0.5 : Math.min(0.92, Math.max(0.35, (w.want - 1) / 0.45)), dir = habit && w.n > 0 ? -1 : 1; await until((z) => -side * dir * z.breath >= need, 7, 'the breath'); await page.waitForTimeout(thumb === 'child' ? 120 + roll() * 300 : 350); }
      const { base, footX } = await page.evaluate(() => { const r = window.__toy.engine().pieces.find((q) => q.kind === 'bentTree').at; return { base: r.floor, footX: r.x }; });
      const z = await st(); zooms.push(z.zoom); px.push(`${q.tree + 1}:${(84 * z.zoom).toFixed(0)}${z.sees ? '' : '!'}`); if (!z.sees) unseen++; if (q.misses >= 3) smoked++;
      if (thumb === 'look') await shot(`${String(++i).padStart(2, '0')}a-tree${q.tree + 1}-pulled`);
      if (lag) await page.waitForTimeout(lag);
      await send('touchEnd', []); const gone = Date.now();
      const n0 = q.shots.length;
      if (thumb === 'look') { await until((y) => y.state === 'flies' || y.shots.length > n0, 3, 'thrown'); await page.waitForTimeout(300); await shot(`${String(i).padStart(2, '0')}b-flies`); }
      // (what it sees of the flight: where he was as he came down past the ledge's height; never up there: not far enough)
      let over = null, was = null;
      const d = await until((y) => { if (y.state === 'flies') { const h = -(y.y - base), x = (y.x - footX) * Math.sign(q.dx); if (was && was.h >= q.up && h < q.up) over = x; was = { h }; } return y.shots.length > n0 || (y.state === 'on' && !y.pulls && Date.now() - gone > 700); }, 8, 'down'), s = d.shots[n0];
      if (!s) { says.push(`${q.tree + 1}:nothing`); w.slipped = w.slipped || q.bed; continue; } // (too little, too short, or it slipped out of his hand)
      if (thumb === 'look') await shot(`${String(i).padStart(2, '0')}c-down`);
      const made = !s.fell && (!!s.caught || Math.abs(s.y + q.up) < 8); if (s.caught) fine++; w.n++;
      says.push(`${q.tree + 1}:${s.k.toFixed(2)}${s.caught ? '*' : made ? '+' : s.fell ? '-' : '='}`);
      if (!made && !wild && !q.old) { const far = over !== null && over > Math.abs(q.dx); if (far) { w.hi = Math.min(w.hi, s.k); w.flown = true; } else w.lo = Math.max(w.lo, s.k); if (w.hi - w.lo < 0.06) { w.lo = Math.max(0.1, w.lo - 0.2); w.hi = Math.min(1.5, w.hi + 0.2); } w.want = Math.min(1.36, far ? (w.lo + w.hi) / 2 : Math.max((w.lo + Math.min(w.hi, w.lo + 0.45)) / 2, w.lo + 0.1)); }
      await page.waitForTimeout(thumb === 'impatient' ? 900 : wild ? 60 : 250);
    }
    const q = await st(), lags = (await page.evaluate(() => window.__lags)).sort((a, b) => a - b); await shot('99-done');
    console.log(`${n} ${toy} ${thumb} ${hand}${easy ? ' easy' : ''}: DONE in ${(q.t - q0.t).toFixed(0)} s, ${q.shots.length} throws (${fine} into the leaves), misses by tree ${Object.keys(know).map((k) => know[k].n - 1).join(' ')}; he is ${(84 * Math.min(...zooms)).toFixed(0)} px on the glass at the least; finger to flight ${lags[lags.length >> 1]?.toFixed(0)} ms, at the most ${lags[lags.length - 1]?.toFixed(0)}; ledge or tree out of the picture as he lets go: ${unseen}; throws after three misses: ${smoked}; he was not whole in the picture ${cut} of ${looks} looks`);
    console.log(`   ${says.join(' ')}\n   s by tree (with the way there and every miss): ${Object.entries(spent).map(([k, v]) => `${Number(k) + 1}:${v.toFixed(0)}`).join(' ')}\n   the next leaves, px under the top as he begins to pull, the three highest (tip, leaves, tree): ${crowns.sort((a, b) => a[0] - b[0]).slice(0, 3).map((z) => z.join(',')).join(' ')}\n   px by throw (!: the way on not all in the picture): ${px.join(' ')}${still.length ? `\n   the pull held still, the longest: ${still.sort((a, b) => b[0] - a[0]).slice(0, 5).map((z) => `${z[0].toFixed(1)}s@${z[2]}`).join(' ')}; on a tree before he pulls: ${still.sort((a, b) => b[1] - a[1]).slice(0, 5).map((z) => `${z[1].toFixed(1)}s@${z[2]}`).join(' ')}` : ''}`);
    await page.waitForTimeout(2500); await shot('zz-card'); console.log('HEARD\n' + (await page.evaluate(() => window.__heard)).join('\n'));
  } catch (e) { bad++; console.log('HEARD\n' + (await page.evaluate(() => window.__heard)).join('\n')); console.log(`${n} ${thumb} FAIL ${e.message}\n   ${says.join(' ')}`); await shot('fail'); }
  if (errors.length) { bad++; console.log(`${n} errors: ${errors.join(' | ')}`); }
  await ctx.close();
}));
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
