/**
 * A HALL'S PAGE (7-9; toy/HallToyApp.tsx), PLAYED WITH REAL TOUCHES by touch-sized Chromium in real time, both ways up:
 *   node tools/testlink/hallplay.mjs <out dir> [--hall 1|2|3|4|6|7|8|brow|all [--wrong]] [--again] [--wild 40]
 * It serves tools/testlink/dist-toy-hall3. A thumb pushes him in, lifts once he is well on the piece, and all four ride up; a tap for the petal on the way; then the thumb walks him out.
 * `--hall 6`: that hall, by the way the page says is next (`--wrong`: up and down with the first piece twice, till the right one lifts a finger). `--again`: up there he hops first (the piece goes down with them, finds no hand, comes back up: they look down, then at him). `--wild n`: n seconds of any touches first (pushes both
 * ways, flicks, taps, two thumbs), then the same hand walks him out from wherever that left him. Exit 1 when he did not get out or an error came.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-hall3'), out = process.argv[2], arg = (k) => process.argv.indexOf(k), again = arg('--again') > 0, idle = arg('--still') > 0, calm = arg('--nohop') > 0, six = arg('--hall') > 0 ? process.argv[arg('--hall') + 1] : '', wild = arg('--wild') > 0 ? Number(process.argv[arg('--wild') + 1]) : 0;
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
let bad = 0, seed = 7;
const roll = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([n, W, H]) => {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  const c = await ctx.newCDPSession(page), send = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  // the walking thumb (finger 1) at the left, the hopping one (finger 2) at the right
  let held = null;
  const L = (dx) => ({ x: W * 0.3 + dx, y: H * 0.8, id: 1 }), R = { x: W * 0.75, y: H * 0.8, id: 2 };
  const off = async () => { if (held) { await send('touchEnd', [held]); held = null; } };
  const push = async (d) => { await off(); await send('touchStart', [L(0)]); for (let k = 8; k <= 56; k += 8) await send('touchMove', [(held = L(d * k))]); };
  const hop = async () => { const at = (d) => { const f = { ...R, y: R.y - d }; return held ? [held, f] : [f]; }; await send('touchStart', at(0)); await send('touchMove', at(25)); await send('touchMove', at(50)); await page.waitForTimeout(30); await send('touchEnd', [{ ...R, y: R.y - 50 }]); };
  const st = () => page.evaluate(() => { const e = window.__toy.engine(), h = e.pieces.find((q) => q.kind === 'hall'), r = h.rows[h.now] ?? { x: 0, y: 0 }, s = h.inBrow || !h.runs.length ? { met: Infinity, g: 0, three: h.brow.run.three, rides: h.runs.at(-1)?.rides ?? [], pieces: [{ stir: 0 }] } : h.runs[h.now]; return { brow: h.inBrow, t: e.gameTime, blinks: e.player.invincibleTimer > 0, hall: h.now, met: s.met === Infinity ? -1 : s.met, x: e.player.x - r.x, y: e.player.y - r.y, air: !e.player.grounded, g: s.g, ride: s.ride?.kind ?? '', ph: s.ride?.ph ?? '', u: s.ride?.t ?? 0, three: s.three.map((q) => Math.round(q.x)), looks: s.three.map((q) => q.look), stir: Math.max(...s.pieces.map((q) => q.stir)), rides: s.rides.map((q) => q.kind), petals: h.caught + (h.brow?.caught ?? 0), over: !!document.querySelector('.ft-again'), zoom: h && e.view?.zoom }; });
  const until = async (f, s, what) => { for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(8)) { const q = await st(); if (f(q)) return q; } throw new Error(`${what}: ${JSON.stringify(await st())}`); };
  const shot = (k) => page.screenshot({ path: path.join(out, `${n}${six ? `-${six}` : ''}${again ? '-again' : wild ? '-wild' : ''}-${k}.jpg`), type: 'jpeg', quality: 84 });
  let said = '';
  try {
    await page.goto(url); await page.waitForFunction(() => window.__toy?.engine?.()?.pieces?.length, null, { timeout: 60000 });
    await until((q) => q.t > 1, 30, 'the start'); await shot('0-start');
    { const hall = six || '3'; await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: hall === 'all' ? 'All' : hall === 'brow' ? 'The brow' : `Hall ${hall}`, exact: true }).tap(); await until((q) => q.t > 1 && q.t < 3, 20, 'the hall'); await shot('0-start'); }
    const n0 = (await st()).t;
    for (let k = 0; wild && k < 4000 && (await st()).t - n0 < wild && !(await st()).over; k++) {
      const z = roll();
      if (z < 0.3) await push(1); else if (z < 0.55) await push(-1); else if (z < 0.75) await off(); else await hop();
      await page.waitForTimeout(40 + roll() * roll() * 1600);
      if (k % 12 === 5) await shot(`w${Math.floor(k / 12)}`);
    }
    const wildly = wild ? await st() : null;
    await off();
    if (six) {
      const next = () => page.evaluate(() => window.__toy.next());
      let k = 0;
      // (it goes for the petals on the piece, as a child does: runs to one that lies there, hops for one overhead. `--still`: never; `--nohop`: it never jumps on the spot)
      let dir = 0;
      const chase = async (while_, s) => {
        for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(25)) {
          const q = await st(); if (!while_(q)) break;
          const p = idle || q.brow ? null : (await next()).petals?.filter((z) => Math.abs(z.dx) < 150 && (z.run || (z.up > -10 && z.up < 200 && !(calm && z.up > 95)))).sort((z, y) => (z.run && y.run ? Math.abs(z.up - 42) - Math.abs(y.up - 42) : Math.abs(z.dx) - Math.abs(y.dx)))[0];
          const d = !p || Math.abs(p.dx) < 14 ? 0 : Math.sign(p.dx);
          if (d !== dir) { if (d) await push(d); else await off(); dir = d; }
          if (p && !p.run && !q.air && p.up > 95 && Math.abs(p.dx) < 34 && q.ride) await hop();
        }
        if (dir) { await off(); dir = 0; }
      };
      const ride = async (hops) => {
        const n1 = (await st()).rides.length, over = (q) => q.rides.length > n1;
        if (hops) { await until((q) => q.three.every((z) => Math.abs(z - q.x) < 110), 8, 'they are with him'); await page.waitForTimeout(450); if (!k) await shot('1-the-first-petal'); await hop(); }
        await chase((q) => !q.ride && !over(q), 9); await until((q) => q.ride || over(q), 1, `ride ${k + 1}`);
        const t1 = Date.now(); let shotIt = false;
        await chase((q) => { if (!shotIt && Date.now() - t1 > 800) { shotIt = true; void shot(`2-ride-${k + 1}`); } return !over(q); }, 9);
        await until((q) => !q.ride && over(q), 2, `ride ${k + 1} ends`); await page.waitForTimeout(250); await shot(`3-after-${k + 1}`); k++;
      };
      const at = [];
      for (let w = arg('--wrong') > 0 ? 4 : 0, go = Date.now(); Date.now() - go < 260000 && !(await st()).over; ) {
        const m = await next();
        if (m.brow) {
          // the great face: to where it lies level, as the page says, a little late as a thumb is; a picture at each part and at the end
          let dir = 0, seen = -1, lost = 0;
          for (const go1 = Date.now(); Date.now() - go1 < 120000; await page.waitForTimeout(30)) {
            const q = await next(); if (q.done) break;
            if (q.lost > lost) { lost = q.lost; await shot(`6-tipped-${lost}`); }
            if (q.n !== seen && q.t > q.w + 0.45) { seen = q.n; await shot(`6-part-${q.n + 1}`); } else if (q.n !== seen && q.t > 0.9 && q.t < 1) await shot(`6-tips-${q.n + 1}`);
            const d = q.back > 0 || Math.abs(q.aim - q.x) < (dir ? 12 : 26) ? 0 : Math.sign(q.aim - q.x);
            if (d !== dir) { if (d) await push(d); else await off(); dir = d; }
          }
          await off(); console.log(`${n}: on the brow, tipped over ${lost} times, petals there ${(await next()).caught}`);
          for (const [t, name] of [[1.2, 'back'], [2.9, 'eyes'], [4.3, 'eyes-still'], [5.2, 'good'], [6.6, 'moss']]) { await page.waitForFunction((v) => window.__toy.next().done > v, t, { timeout: 15000 }); await shot(`7-${name}`); }
          await until((q) => q.over, 12, 'over'); continue;
        }
        if (m.c === null || m.stair) {
          // out by the door (into the next hall, where there is one), or up the stair
          await push(m.stair || m.out); await page.waitForTimeout(300);
          if ((await st()).met >= 0) { await until((q) => q.x > 200, 9, 'to the guards'); await page.waitForTimeout(150); await shot('1-guards'); await until((q) => q.met > 0.6, 9, 'their moss'); await shot('1-moss'); await until((q) => q.x > 780, 9, 'the door'); await shot('1-the-door'); await page.waitForTimeout(700); await shot('1-they-come'); } await shot(`5-h${m.hall}-${m.stair ? 'stair' : 'out'}`);
          await until((q) => q.over || q.hall !== m.hall || q.brow || (m.stair && q.g === 0), 16, m.stair ? 'up the stair' : 'out'); await off();
          const q = await st(); if (q.hall !== m.hall || q.brow) { if (q.blinks) throw new Error(`he blinks as he comes into hall ${q.hall + 1}`); at.push(q.t.toFixed(0)); await page.waitForTimeout(520); await shot(q.brow ? '0-brow-in' : `0-h${q.hall}-in`); } else if (m.stair) { await page.waitForTimeout(300); await shot(`5-h${m.hall}-up`); }
          continue;
        }
        // (to its far half, seen from the three; there he stands, and hops if it lies still)
        const q = await st(), to = m.mid + (q.three[0] < m.mid ? 14 : -14);
        if (!m.on || Math.abs(q.x - to) > 22) { const d = q.x < to ? 1 : -1; await push(d); await until((z) => d * (z.x - to) > -14, 14, `to ${to}`); await off(); }
        await page.waitForTimeout(200); await ride(!calm && (await next()).hop);
        // (`--wrong`: straight back up and down again with the first one, twice)
        while (k && w) { await page.waitForTimeout(600); await ride(true); w--; }
        if (k === 5 && arg('--wrong') > 0) { await until((z) => z.stir > 0.95, 9, 'it stirs'); await shot('4-stirs'); }
      }
      if (at.length) console.log(`${n}: through the doors at ${at.join(', ')} s`);
    }
    // in, and well on to the piece on the right; the thumb off till they are up
    for (let k = 0; !six && k < 4 && !(await st()).over; k++) {
      await until((q) => !q.ride, 12, 'a ride ends'); const q = await st(); if (q.g === 0) break;
      const d = q.x < 335 ? 1 : -1; if (Math.abs(q.x - 335) > 20) { await push(d); await until((z) => d * (z.x - (d > 0 ? 318 : 332)) > 0, 12, 'on to the piece'); } await off(); if (!k) await shot('1-on');
      await until((z) => z.ride === 'up', 8, 'it goes'); await page.waitForTimeout(1000); await hop(); await page.waitForTimeout(250); await shot('2-up'); await until((z) => !z.ride && z.g === 0, 8, 'up'); await page.waitForTimeout(150); await shot('3-top');
    }
    if (again) {
      await page.waitForTimeout(700); await hop(); await until((q) => q.ride === 'back', 6, 'again'); await until((q) => q.ph === 'feel' && q.u > 0.8, 6, 'feels'); await shot('4-feels'); await until((q) => q.ph === 'home', 6, 'home'); await page.waitForTimeout(150); await shot('5-looks');
      await until((q) => !q.ride, 6, 'back up'); await page.waitForTimeout(200); await shot('6-back');
    }
    if (!(await st()).over) { await push(-1); await page.waitForTimeout(900); await shot('7-out'); await until((q) => q.over, 14, 'out'); await off(); }
    const e = await st(); await shot('8-over');
    said = `out at ${e.t.toFixed(1)} s; rides: ${e.rides.join(' ')}; petals ${e.petals}${wildly ? `; after ${wild} s of any touches he was at x ${wildly.x.toFixed(0)}, floor ${wildly.g}, the three at ${wildly.three}` : ''}; ${(await page.evaluate(() => JSON.parse(localStorage.getItem('hall-toy-plays') ?? '[]').at(-1)?.lines.at(-1) ?? 'no play written down')).trim()}`;
  } catch (e) { bad++; said = `NOT OUT: ${e.message.slice(0, 400)}`; await shot('9-fail'); }
  if (errors.length) bad++;
  console.log(`${n}: ${said}; ${errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'no page error'}`);
  await ctx.close();
}));
await b.close(); srv.close();
process.exit(bad ? 1 : 0);
