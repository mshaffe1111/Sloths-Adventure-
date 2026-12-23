/**
 * THE EVENING'S PAGE (8-1's four sleeps, in paint), PLAYED WITH REAL TOUCHES by touch-sized Chromium in real time, both ways up:
 *   node tools/testlink/eveningplay.mjs <out dir> [--grab] [--late 6]
 * It serves tools/testlink/dist-toy-evening. Nothing is touched until he is over the first gap (`--grab`: a thumb pushes on from the first second, lifted after three). Then: out onto
 * each flower, a second and a half hanging there, and the thumb off; every hole hopped; at Dot's round he is woken, climbs back and lets go as she leaves (`--late n`: n s after that,
 * the first time; `--slow 4`: at a quarter of the speed, with the longest waits between frames); round the tree, and the end. Exit 1 when the end was not reached or an error came.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-evening'), out = process.argv[2], grab = process.argv.includes('--grab'), slow = process.argv.includes('--slow') ? Number(process.argv[process.argv.indexOf('--slow') + 1]) : 1, late = Number(process.argv[process.argv.indexOf('--late') + 1 || 1e9] ?? 0.2) || 0.2;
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
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([n, W, H]) => {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  const c = await ctx.newCDPSession(page), send = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const st = () => page.evaluate(() => { const e = window.__toy.engine(), f = e.pieces.find((q) => q.kind === 'sleep'), i = f.walks.findIndex(Boolean), w = f.walks[i], h = w && w.phase === 'walk' && f.rows[i].road.holes.find((q) => w.s < q.b - 10); return { t: e.gameTime, x: Math.round(e.player.x), y: Math.round(e.player.y), g: e.player.grounded, vx: e.player.vx, ph: f.runs.map((q) => q.phase), grip: f.gripped?.row ?? -1, held: f.gripped?.t ?? 0, left: h ? h.a - w.s : 1e9, air: w?.air ?? -1, w: w?.phase ?? '', i, woke: f.roundLog.length, dot: f.rounds[2].phase, dt: f.rounds[2].t, night: f.night, over: !!document.querySelector('.ft-again') }; });
  const until = async (f, s, what) => { for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(8)) { const q = await st(); if (f(q)) return q; } throw new Error(`${what}: ${JSON.stringify(await st())}`); };
  const push = async () => { await send('touchStart', W * 0.25, H * 0.8); for (let d = 8; d <= 56; d += 8) await send('touchMove', W * 0.25 + d, H * 0.8); };
  const shot = (k) => page.screenshot({ path: path.join(out, `${n}${grab ? '-grab' : ''}-${k}.jpg`), type: 'jpeg', quality: 84 });
  let said = '';
  // (`--slow 4`: the machine at a quarter of its speed, and the longest waits between two frames of play, with what he was doing)
  if (slow > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: slow });
  await page.addInitScript(() => { window.__gaps = []; let was = 0; const f = (t) => { requestAnimationFrame(f); const e = window.__toy?.engine?.(), q = e?.pieces?.find((z) => z.kind === 'sleep'); if (q && e.gameTime > 0.5 && was) window.__gaps.push([Math.round(t - was), +e.gameTime.toFixed(1), q.walks.find(Boolean)?.phase ?? (q.gripped ? 'hangs' : 'awake') + (q.runs.some((r) => r.phase === 'asleep') ? ', black' : ''), e.quality]); was = q && e.gameTime > 0.5 ? t : 0; }; requestAnimationFrame(f); });
  try {
    await page.goto(url); await page.waitForFunction(() => window.__toy?.engine?.()?.pieces?.length, null, { timeout: 60000 });
    if (grab) { await until((q) => q.t > 0.4, 30, 'the start'); await push(); await page.waitForTimeout(3000); await shot('0-pushes-on'); await send('touchEnd'); }
    else { await until((q) => q.t > 1.4, 30, 'the start'); await shot('0-opening'); }
    await until((q) => q.x > 1580 && !q.w, 25, 'over the first gap'); const at = [(await st()).t];
    const sleeps = async (row, holes, name) => {
      // (each hole, a tap a little before it)
      for (let k = 0; k < holes; k++) { await until((q) => q.air < 0 && q.left < 40, 16, `${name}, hole ${k + 1}`); await send('touchStart', W * 0.7, H * 0.8); await page.waitForTimeout(40); await send('touchEnd'); await until((q) => q.air >= 0, 2, 'the hop'); await until((q) => q.air < 0, 3, 'down again'); }
    };
    await push(); await until((q) => q.grip === 1, 15, 'the second flower'); await page.waitForTimeout(1500); await shot('1-hangs'); await send('touchEnd');
    await until((q) => q.ph[1] === 'walk', 8, 'asleep'); await sleeps(1, 3, 'the second gap'); await until((q) => q.x > 4000 && !q.w, 14, 'over the second gap'); at.push((await st()).t);
    await push(); await until((q) => q.grip === 2, 15, 'the third flower'); await page.waitForTimeout(900); await send('touchEnd');
    await until((q) => q.w === 'startle', 25, 'woken'); await page.waitForTimeout(350); await shot('2-woken'); await until((q) => q.g && !q.w && q.y > 1200, 8, 'down');
    let tries = 0;
    for (; tries < 4; tries++) {
      // (back to the flower: left along the gap's floor, up the three steps, a flick at each)
      await send('touchStart', W * 0.35, H * 0.8); for (let d = 8; d <= 56; d += 8) await send('touchMove', W * 0.35 - d, H * 0.8);
      for (const end = Date.now() + 25000; Date.now() < end; ) {
        const q = await st(); if (q.grip === 2) break;
        if (q.g && Math.abs(q.vx) < 25 && q.y > 1004) { const c2 = (type, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [{ x: W * 0.75, y, id: 2 }] : [{ x: W * 0.35 - 56, y: H * 0.8, id: 1 }, { x: W * 0.75, y, id: 2 }] }); await c2('touchStart', H * 0.7); await c2('touchMove', H * 0.7 - 50); await c2('touchMove', H * 0.7 - 100); await c2('touchEnd', H * 0.7 - 100); await page.waitForTimeout(260); }
        else if (q.g && q.y < 1004 && q.x < 4980) { await send('touchEnd'); await push(); await until((z) => z.grip === 2, 6, 'the flower again'); }
        else await page.waitForTimeout(15);
      }
      await until((q) => q.grip === 2, 1, 'back at the flower'); await until((q) => q.dot === 'goes', 12, 'she leaves'); await shot(`3-she-leaves-${tries + 1}`); await page.waitForTimeout(tries === 0 ? late * 1000 : 200); await send('touchEnd');
      const q = await until((z) => z.w === 'startle' || (z.x > 5880 && !z.w), 30, 'over the third gap'); if (q.w !== 'startle') break; await until((z) => z.g && !z.w && z.y > 1200, 8, 'down');
    }
    at.push((await st()).t);
    await push(); await until((q) => q.grip === 3, 15, 'the flower at the tree'); await page.waitForTimeout(900); await shot('4-the-tree'); await send('touchEnd');
    await until((q) => q.ph[3] === 'walk', 8, 'asleep'); await sleeps(3, 5, 'the tree'); await until((q) => q.night, 14, 'the top'); at.push((await st()).t); await page.waitForTimeout(6500); await shot('5-i-walked');
    await until((q) => q.over, 15, 'the end'); await shot('6-over');
    said = `to the end; over at ${at.map((v) => v.toFixed(0)).join(', ')} s; Dot woke him ${(await st()).woke} time(s)`;
  } catch (e) { bad++; said = `NOT TO THE END: ${e.message.slice(0, 260)}`; await shot('9-fail'); }
  if (errors.length) bad++;
  const g = (await page.evaluate(() => window.__gaps)).sort((a, b) => b[0] - a[0]);
  if (slow > 1 && g.length) console.log(`${n} at 1/${slow} speed: ${g.length} frames, the middle one after ${g[g.length >> 1][0]} ms, one in twenty over ${g[Math.floor(g.length / 20)][0]}; the longest: ${g.slice(0, 8).map((q) => `${q[0]} ms at ${q[1]} s (${q[2]}, quality ${q[3]})`).join('; ')}`);
  console.log(`${n}${grab ? ', a thumb from the first second' : ''}: ${said}; ${errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'no page error'}`);
  await ctx.close();
}));
await b.close(); srv.close();
process.exit(bad ? 1 : 0);
