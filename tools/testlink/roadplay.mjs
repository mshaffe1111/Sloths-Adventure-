/**
 * 7-1's PAGE, PLAYED BY TWO THUMBS on the built page in real time, both ways up (DIRECT-64; after ENG-W7DIG's digplay.mjs): real touch events only, the left thumb steers, the right
 * one flicks up for a jump. It says whether each start gets to the door, how long it took, any page error, and leaves stills.
 *   python3 tools/testlink/build.py --toy road && node tools/testlink/roadplay.mjs <out dir> [--from foot,J,eight,K,room,last] [--setting normal|easy] [--forgets]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-road'), out = process.argv[2], from = arg('from', 'foot,J,eight,K,room,last').split(','), setting = arg('setting', 'normal'), forgets = process.argv.includes('--forgets');
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
const play = async (name, width, height, start) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [], tag = `${start}-${name}`;
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  const shot = (n) => page.screenshot({ path: path.join(out, `${tag}-${n}.jpg`), type: 'jpeg', quality: 84 }), wait = (ms) => page.waitForTimeout(ms);
  const cdp = await ctx.newCDPSession(page), L = { x: width * 0.25, y: height * 0.8, id: 1, down: false, dir: 0 }, R = { x: width * 0.75, y: height * 0.8, id: 2, down: false };
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [L, R].filter((f) => f.down).map(({ x, y, id }) => ({ x, y, id })) });
  /** (this Chromium ends the fingers a touchEnd NAMES, and leaves the others down) */
  const end = (f) => { f.down = false; return cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: f.x, y: f.y, id: f.id }] }); };
  /** the left thumb leans that way (1, -1), or comes off (0) */
  const lean = async (dir) => {
    if (dir === L.dir) return;
    if (!dir) { L.dir = 0; await end(L); L.x = width * 0.25; return; }
    if (!L.down) { L.down = true; await send('touchStart'); }
    L.dir = dir; for (let i = 0; i < 3; i++) { L.x += dir * 16; await send('touchMove'); } if (L.x < 30 || L.x > width * 0.45) { await end(L); L.x = width * 0.25; L.dir = 0; await lean(dir); }
  };
  const flick = async () => { await lift(); R.down = true; R.y = height * 0.8; await send('touchStart'); for (let i = 0; i < 3; i++) { R.y -= 26; await send('touchMove'); await wait(14); } };
  const lift = async () => { if (R.down) await end(R); };
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, f = e.pieces.find((q) => q.kind === 'face'); return { x: p.x, y: p.y, vy: p.vy, g: p.grounded, on: e.standingOnId, t: e.gameTime, hp: p.hp, done: !!document.querySelector('.ft-again'), faces: f.runs.map((r) => [r.phase[0] + r.phase[1], Math.round(r.up)]), door: e.pieces.find((q) => q.kind === 'greatDoor').runs[0].phase }; });
  const floors = () => page.evaluate(() => window.__toy.engine().platforms.filter((q) => !q.broken).map((q) => ({ id: q.id, x: q.x, y: q.y, w: q.width, h: q.height, type: q.type })));
  const stuck = async (what) => { throw new Error(`${what}: ${JSON.stringify(await S())}`); };
  const until = async (fn, s, what) => { for (const end = Date.now() + s * 1000; Date.now() < end; await wait(16)) { const q = await S(); if (fn(q)) return q; } return stuck(what); };
  /** walks to x and stands there */
  const walk = async (x, near = 14, s = 14) => { for (const end = Date.now() + s * 1000; Date.now() < end; await wait(8)) { const q = await S(), d = x - q.x; if (q.g && Math.abs(d) <= near) { await lean(0); return; } await lean(Math.abs(d) <= near ? 0 : Math.sign(d)); if (Math.abs(d) < 45 && Math.abs(d) > near) { await wait(45); await lean(0); await wait(60); } } await stuck(`walks to ${Math.round(x)}`); };
  /** runs to x (rightward) and jumps what stands in his way, and where the road ends (`gaps`) */
  const run = async (x, { gaps = false, s = 16, floor = Infinity } = {}) => {
    const all = await floors(); let at = 0;
    for (const end = Date.now() + s * 1000; Date.now() < end; await wait(4)) {
      const q = await S(); if (q.done || (q.g && q.x >= x)) return true; if (q.y > floor) { await lean(0); await lift(); return false; }
      await lean(1);
      if (!q.g || Date.now() - at < 300) { if (q.vy > -100) await lift(); continue; }
      const block = all.some((f) => f.type === 'solid' && f.h >= 50 && q.y - f.y < 130 && q.y > f.y + 6 && q.y - 48 < f.y + f.h && f.x >= q.x && f.x - q.x < 100), ends = gaps && !all.some((f) => Math.abs(f.y - q.y) < 5 && f.x <= q.x + 42 && f.x + f.w >= q.x + 42);
      if (block || ends) { await flick(); at = Date.now(); }
    }
    return stuck(`runs to ${Math.round(x)}`);
  };
  /** one hop on to the floor under [x0, x1] at height y */
  const hop = async ([x0, x1, y], s = 9) => {
    const mid = (x0 + x1) / 2; let up = 0, again = false;
    for (const end = Date.now() + s * 1000; Date.now() < end; await wait(4)) {
      const q = await S(), l = x0 + 24, r = x1 - 24, to = q.x < l ? l : q.x > r ? r : q.x, d = to - q.x;
      if (q.g && Math.abs(q.y - y) < 4 && q.x > x0 - 12 && q.x < x1 + 12) { await lift(); await lean(0); return true; }
      if (q.g) {
        await lift(); again = false;
        if (Date.now() - up < 250) continue;
        if (Math.abs(d) > 150) { await lean(Math.sign(d)); continue; }
        await lean(Math.abs(d) > 8 ? Math.sign(d) : Math.sign(mid - q.x) * (Math.abs(mid - q.x) > 30 ? 1 : 0)); await flick(); up = Date.now(); continue;
      }
      await lean(Math.abs(d) < 8 ? 0 : Math.sign(d));
      if (!again && q.vy > -60 && q.y > y - 12) { await lift(); await flick(); again = true; } else if (again && q.vy > 0) await lift();
    }
    await lift(); await lean(0); return false;
  };
  /** up a row of floors; fallen, from whichever he stands on */
  const climb = async (row, s = 60) => {
    for (const end = Date.now() + s * 1000; Date.now() < end; ) {
      const q = await until((k) => k.g, 6, 'to land'), at = row.findLastIndex(([x0, x1, y]) => Math.abs(q.y - y) < 4 && q.x > x0 - 14 && q.x < x1 + 14);
      if (at === row.length - 1) return;
      if (!(await hop(row[at + 1], 5)) && at < 0) await walk((row[0][0] + row[0][1]) / 2, 20).catch(() => {});
    }
    await stuck('climbs');
  };
  /** on to the tile and back: his foot on it, and off again to x */
  const back = async (y, x0, x1, to) => { const d = to < x0 ? 1 : -1; await lean(d); await until((q) => q.g && Math.abs(q.y - y) < 4 && q.x > x0 + 4 && q.x < x1 - 4, 5, 'the tile'); await lean(0); await walk(to, 12, 5); };
  try {
    await page.goto(`http://127.0.0.1:${srv.address().port}/`);
    await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
    await page.tap('.ft-chip'); await wait(200); if (start === from[0]) await shot('0-switch');
    // (the choice is made on the switch, with a finger)
    const row = { foot: 'From the start', J: 'J: off the wall', eight: '8: seven ledges', K: 'K: step back', room: '9: the hard room', last: 'The last gate' };
    await page.locator('.ft-pick .ft-row', { hasText: row[start] }).getByText(setting === 'easy' ? 'Easy' : 'Normal').tap();
    await page.waitForFunction(() => window.__toy.engine().player.grounded && window.__toy.engine().gameTime < 5, null, { timeout: 20000 }); await wait(500);
    const K = await page.evaluate(() => window.__toy.road), { Y71: Y, SEVEN: T, EIGHT: E, NINE: N, WIDE_71: V, WALL_71: C, LONG_71: J, LOOSE_71: Z, KEEP_71: Q, BACK_71: B } = K, G = Y.ground, TOP = Y.top, D = Y.in, t0 = (await S()).t, order = ['foot', 'J', 'eight', 'K', 'room', 'last'], begins = order.indexOf(start), marks = [];
    const mark = async (n) => { marks.push(`${n} ${((await S()).t - t0).toFixed(0)}`); await shot(n); };
    const face = (i, what, s = 8) => until((q) => q.faces[i][0] === 're', s, what), gate = (i, s = 5) => until((q) => q.faces[i][1] >= 94, s, `gate ${i}`);
    if (begins < 1) {
      await walk(T.one.toe); await wait(400); await walk(T.one.petal); await until((q) => q.door === 'awake', 9, 'the first door'); await run(T.one.door + 150); await mark('1');
      await run(T.two.face - 70); await hop([T.two.face - 60, T.two.face + 60, G - T.up]); await run(T.two.gate - 60); await gate(0); await run(T.two.gate + 100); await mark('2');
      await run(T.three.crack[1] + 60); await run((T.four.tiles[2] + T.four.tiles[3]) / 2); await lean(0); await wait(300); await run(T.four.tiles[4] + 60); await mark('4');
      const X = Y.cut, tile = (k) => [X + V.tiles[k][0], X + V.tiles[k][1], G - V.tiles[k][2]], plain = [X + V.plain[0], X + V.plain[1], G - V.plain[2]];
      await walk(X + V.thin - 30); await climb([[X, X + V.thin, G], tile(0), tile(1), plain, tile(2), [X + V.tiles[3][0], X + V.tiles[3][1], G - V.tiles[3][2]], [X + V.end, X + V.end + 90, G]]); await mark('4b');
      await walk(D + T.five.face, 40); await run(D + T.five.gate - 60); await gate(1); await run(D + T.five.gate + 90); await mark('5');
      const near = [D + T.six.near - 60, D + T.six.near + 60, G - T.up], far = [D + T.six.far - 60, D + T.six.far + 60, G - T.up];
      for (let n = 0; ; n++) {
        await climb([[D + T.five.gate + 40, D + T.six.far - 60, G], far, near]); await hop(far); await run(D + T.six.nearGate - 60);
        const q = await S(); if (q.faces[3][1] >= 94 || q.faces[3][0] === 'br') { await gate(3); await run(D + T.six.nearGate + 80); await run(D + T.six.farGate - 60); const f = await S(); if (f.faces[2][1] >= 94) { await run(D + T.six.farGate + 60); break; } }
        if (n > 4) await stuck('gate 6'); marks.push('6 late'); await wait(3000); if ((await S()).x > D + T.six.nearGate) { await walk(D + T.six.out[1] + 40, 20); await climb([[D + T.six.out[1], D + T.six.farGate, G], [D + T.six.out[0], D + T.six.out[1], G - 100], [D + T.six.nearGate - 18, D + T.six.nearGate + 18, G - T.tall - T.six.over]]); } await walk(D + T.six.far - 110, 20, 20);
      }
      await mark('6'); await run(D + T.seven.gate - 60); await lean(0); await face(4, 'gate 7'); await run(Y.wall + C.home - 20); await lean(0); await mark('7');
      const step = (k) => [Y.wall + C.up[k][0], Y.wall + C.up[k][1], G - C.step * (k + 1)];
      for (let n = 0; ; n++) { await walk(Y.wall + C.home, 20); try { await climb([[Y.wall, Y.wall + C.wall[0], G], step(0), step(1), step(2)], 14); await climb([step(2), step(3), step(4), [Y.wall + C.wall[0], Y.wall + C.wall[1], G - C.step * 6]], 9); break; } catch (e) { if (n > 4) throw e; marks.push('W fell'); } }
      await mark('W');
    }
    if (begins < 2) {
      await run(Y.j + J.face - 10); 
      for (let n = 0; ; n++) { await run(Y.j + J.gate - 60); const q = await S(); if (q.faces[5][1] >= 94) { await run(Y.j + J.gate + 90); break; } await lean(0); await shot(`J-late-${n}`); marks.push('J late'); if (n > 6) await stuck('J'); await wait(700); await walk(Y.j + J.face, 40, 20); }
      await mark('J');
    }
    if (begins < 3) {
      const X = Y.eight, up = (k) => G - E.step * k, row = [[X, X + E.ledges[0], G], ...E.ledges.slice(0, 6).map((x, k) => [X + x, X + x + E.w, up(k + 1)]), [X + E.way.x0, X + E.gate - 20, up(7)]];
      await walk(X + E.face, 40); await climb(row); await walk(X + E.gate - 50); await until((q) => q.faces[6][0] === 'sh', 9, 'gate 8 shut'); await mark('8-late');
      await lean(-1); await until((q) => q.g && q.y >= up(3) - 4, 20, 'down again'); await lean(0); await climb(row.slice(0, 4)); await back(up(3), X + E.tile.x0, X + E.tile.x1, X + E.ledges[2] + 60); await face(6, 'gate 8'); await climb(row); await run(X + E.gate + 90); await mark('8');
      const F = Y.loose; for (let n = 0; !(await run(F + Z.on + 30, { gaps: true, floor: TOP + 60 })); n++) { marks.push('R fell'); if (n > 6) await stuck('R'); await walk(F + Z.ledge[1] + 60, 20); await climb([[F + Z.road, F + Z.on, TOP + Z.deep], [F + Z.ledge[0], F + Z.ledge[1], TOP + Z.up], [F, F + Z.road, TOP]]); await walk(F + Z.flag, 30); }
      await mark('R');
      const q = Y.keep; await run(q + 20); await lean(0); await mark('Q-asked');
      if (!forgets) { await walk(q + Q.step[0] - 40); await climb([[F + Z.on, q + Q.step[0], TOP], [q + Q.step[0], q + Q.step[1], TOP - Q.step[2]], [q + Q.shelf[0], q + Q.shelf[1], TOP - Q.shelf[2]]]); await back(TOP - Q.shelf[2], q + Q.tile[0], q + Q.tile[1], q + Q.shelf[0] + 60); await face(7, 'Q'); await mark('Q'); await run(q + 200); }
    }
    if (begins < 4) {
      const X = Y.k; await walk(X + B.home); await wait(300); await walk(X + B.tile[0] - 40); await back(TOP, X + B.tile[0], X + B.tile[1], X + B.tile[0] - 40); await face(8, 'K'); await mark('K'); await hop([X + B.tile[1], X + B.gate + 100, TOP]); await run(Y.room + 60);
    }
    if (begins < 5) {
      const X = Y.room, at = (a, b, u) => [X + a, X + b, TOP - u], tile = (k) => at(N[k][0], N[k][1], N[k][2]), Dd = at(N.wall[1], N.T2[0], N.mid), Rr = at(N.T2[1], N.T4[0], N.mid), W = at(-60, N.wall[0] - 160, N.high);
      await lean(0); await mark('9-flag');
      for (let n = 0; ; n++) { await walk(X + 230, 14); await climb([at(0, N.wall[0], 0), tile('T1'), at(N.wall[0], N.T2[0], N.mid)], 12); if (Math.abs((await S()).y - (TOP - N.mid)) < 5) break; if (n > 4) await stuck('T1'); marks.push('T1 fell'); }
      await back(TOP - N.mid, X + N.T2[0], X + N.T2[1], X + N.T2[0] - 32); await face(9, 'gate A'); await mark('9-A'); await hop(Rr); await back(TOP - N.mid, X + N.T4[0], X + N.T4[1], X + N.T4[0] - 14); await face(10, 'gate B'); await mark('9-B'); await hop(Dd); await climb([Dd, tile('T3'), W], 20); await walk(X - 30, 20);
      await mark('9');
    }
    const q = Y.keep; await walk(q + Q.last[1] + 60, 20, 20); await wait(300); await mark('last');
    if ((await S()).faces[7][1] < 94) { await back(Y.last, q + Q.last[0], q + Q.last[1], q + Q.last[1] + 40); await face(7, 'the last gate'); await mark('last-open'); }
    await hop([q - 200, q + Q.last[0], Y.last]); await walk(Y.door + 30, 30, 12).catch(async (e) => { if (!(await S()).done) throw e; }); if (!(await S()).done) { await lean(-1); await until((k) => k.done || k.x < Y.door - 20, 6, 'the door'); } await until((k) => k.done, 6, 'the door');
    await lean(0); await shot('out');
    console.log(`${tag}: to the door in ${((await S()).t - t0).toFixed(0)} s: ${marks.join(', ')}`);
  } catch (e) { bad++; console.log(`${tag}: FAIL ${e.message.slice(0, 700)}`); await shot('fail').catch(() => {}); }
  if (errors.length) { bad++; console.log(`${tag}: page errors: ${errors.slice(0, 4).join(' | ')}`); }
  await ctx.close();
};
// (three pages at a time: more, and the page's own clock runs behind the thumbs)
const jobs = from.flatMap((f) => [['upright', 390, 844, f], ['sideways', 844, 390, f]]);
await Promise.all([0, 1, 2].map(async () => { for (let j = jobs.shift(); j; j = jobs.shift()) await play(...j); }));
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
