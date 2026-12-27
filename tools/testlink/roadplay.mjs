/**
 * 7-1's PAGE, PLAYED BY TWO THUMBS on the built page in real time, both ways up (DIRECT-64; after ENG-W7DIG's digplay.mjs): only touches on the glass, through the game's own
 * touch layer: the left thumb steers, the right one flicks up for a jump. The thumbs move inside the page (a hand on a slow wire was late for every second hop). It says whether each start gets to the door, how long it took, any page error, and leaves stills.
 *   python3 tools/testlink/build.py --toy road && node tools/testlink/roadplay.mjs <out dir> [--from foot,J,eight,K,room,last] [--setting normal|easy] [--input touch|pad|keys] [--forgets]
 *   and in the REAL app, bar, cards, goal and all: npx vite --port 5271, then node tools/testlink/roadplay.mjs <out dir> --app http://127.0.0.1:5271 --from foot
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-road'), out = process.argv[2], from = arg('from', 'foot,J,eight,K,room,last').split(','), setting = arg('setting', 'normal'), input = arg('input', 'touch'), app = arg('app', ''), forgets = process.argv.includes('--forgets');
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
const LOG = process.argv.includes('--log');
/** the two thumbs, in the page: each frame they look and move */
function thumbs(input) {
  window.__out = () => !!document.querySelector('.ft-again') || (!!window.__app && !!window.__toy.engine()?.exitTotemReached);
  const W = innerWidth, H = innerHeight, L = { id: 11, x: W * 0.25, y: H * 0.8, dir: 0, el: null }, R = { id: 12, x: W * 0.75, y: H * 0.8, el: null };
  const touch = (f) => new Touch({ identifier: f.id, target: f.el, clientX: f.x, clientY: f.y, radiusX: 8, radiusY: 8 }), send = (type, f) => { const all = [L, R].filter((q) => q.el && (type !== 'touchend' || q !== f)).map(touch); f.el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: all, targetTouches: all, changedTouches: [touch(f)] })); };
  const down = (f) => { f.el = document.elementFromPoint(f.x, f.y); send('touchstart', f); }, end = (f) => { if (f.el) { send('touchend', f); f.el = null; } };
  const frame = () => new Promise((r) => requestAnimationFrame(r)), e = () => window.__toy.engine(), p = () => e().player, floors = () => e().platforms.filter((q) => !q.broken);
  const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true, cancelable: true })), KEYS = { '-1': 'ArrowLeft', 1: 'ArrowRight' };
  const lean = (dir) => {
    if (dir === L.dir) return;
    if (input === 'keys') { if (L.dir) key('keyup', KEYS[L.dir]); L.dir = dir; if (dir) key('keydown', KEYS[dir]); return; }
    if (!dir) { L.dir = 0; end(L); L.x = W * 0.25; return; }
    if (L.el && (L.x < 60 || L.x > W * 0.42)) { end(L); L.x = W * 0.25; }
    if (!L.el) down(L);
    // (turning, the thumb goes back past where it came down)
    const by = L.dir ? 26 : 14;
    L.dir = dir; for (let i = 0; i < 3; i++) { L.x += dir * by; send('touchmove', L); }
  };
  let up = false;
  const lift = () => { if (input === 'keys') { if (up) key('keyup', 'ArrowUp'); up = false; } else end(R); };
  const flick = async () => {
    lift();
    if (input === 'keys') { await frame(); up = true; key('keydown', 'ArrowUp'); return; }
    // (the drawn pad: a press on its Jump, no flick)
    if (input === 'pad') { const b = document.querySelector('[aria-label="Jump"]').getBoundingClientRect(); await frame(); R.x = b.left + b.width / 2; R.y = b.top + b.height / 2; down(R); return; }
    R.y = H * 0.8; down(R); for (let i = 0; i < 2; i++) { await frame(); R.y -= 36; send('touchmove', R); } };
  /** he does this every frame till it says so (true, or a word), for s seconds of the game */
  const till = async (s, fn) => { const t0 = e().gameTime, w0 = performance.now(); while (e().gameTime - t0 < s && performance.now() - w0 < s * 4000) { const k = await fn(p()); if (k) return k; await frame(); } lift(); lean(0); return false; };
  const wait = (s) => till(s, () => false);
  const walk = (x, near, s) => till(s, async (q) => { const d = x - q.x; if (Math.abs(d) <= near) { lean(0); return q.grounded && Math.abs(q.vx) < 30; } if (Math.abs(d) < 40) { lean(Math.sign(d)); await frame(); lean(0); await wait(0.12); return false; } lean(Math.sign(d)); return false; });
  const run = (x, gaps, s, floor) => { let at = -9; return till(s, async (q) => {
    if (window.__out() || (q.grounded && q.x >= x)) return true;
    if (q.y > floor) { lean(0); lift(); return 'fell'; }
    lean(1);
    if (!q.grounded || e().gameTime - at < 0.2) { if (q.vy > -100) lift(); return false; }
    const all = floors(), block = all.some((f) => f.type === 'solid' && f.height >= 50 && q.y - f.y < 130 && q.y > f.y + 6 && q.y - 48 < f.y + f.height && f.x >= q.x && f.x - q.x < 84), ends = gaps && !all.some((f) => Math.abs(f.y - q.y) < 5 && f.x <= q.x + 36 && f.x + f.width >= q.x + 36);
    if (block || ends) { at = e().gameTime; await flick(); }
    return false;
  }); };
  const hop = ([x0, x1, y], s) => { let again = false, at = -9; return till(s, async (q) => {
    const l = Math.min(x0 + 24, (x0 + x1) / 2), r = Math.max(x1 - 24, (x0 + x1) / 2), to = q.x < l ? l : q.x > r ? r : q.x, d = to - q.x;
    if (q.grounded && Math.abs(q.y - y) < 4 && q.x > x0 - 12 && q.x < x1 + 12) { lift(); lean(0); return true; }
    if (q.grounded) {
      if (e().gameTime - at < 0.2) return false;
      lift(); again = false;
      if (Math.abs(d) > 130) { lean(Math.sign(d)); const f = floors().find((k) => k.id === e().standingOnId), lip = f ? (d > 0 ? f.x + f.width - q.x : q.x - f.x) : 99; if (lip > 26) return false; }
      lean(Math.abs(d) > 8 ? Math.sign(d) : 0); at = e().gameTime; await flick(); return false;
    }
    lean(Math.abs(d) < 8 ? 0 : Math.sign(d));
    if (!again && q.vy > -130 && q.y > y - 12) { again = true; await flick(); } else if (again && q.vy > 0) lift();
    return false;
  }); };
  /** on to the tile and back: his foot on it, and off again to x */
  const back = async (y, x0, x1, to) => { const d = to < x0 ? 1 : -1; if (!(await till(5, (q) => { if (q.grounded && Math.abs(q.y - y) < 4 && q.x > x0 + 2 && q.x < x1 - 2) return true; lean(d); return false; }))) return false; return walk(to, 12, 5); };
  window.__thumbs = { lean, lift, walk, run, hop, back };
}
const play = async (name, width, height, start) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [], tag = `${start}-${name}`;
  if (input === 'pad') await ctx.addInitScript(() => localStorage.setItem('sloth_ctl_style', 'pad'));
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  const shot = (n) => page.screenshot({ path: path.join(out, `${tag}-${n}.jpg`), type: 'jpeg', quality: 84 }), wait = (ms) => page.waitForTimeout(ms);
  const T = (fn, ...a) => page.evaluate(([fn, a]) => window.__thumbs[fn](...a), [fn, a]);
  const lean = (dir) => T('lean', dir), lift = () => T('lift');
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, f = e.pieces.find((q) => q.kind === 'face'); return { x: p.x, y: p.y, vy: p.vy, g: p.grounded, on: e.standingOnId, t: e.gameTime, hp: p.hp, done: window.__out(), faces: f.runs.map((r) => [r.phase[0] + r.phase[1], Math.round(r.up)]), door: e.pieces.find((q) => q.kind === 'greatDoor').runs[0].phase }; });
  const floors = () => page.evaluate(() => window.__toy.engine().platforms.filter((q) => !q.broken).map((q) => ({ id: q.id, x: q.x, y: q.y, w: q.width, h: q.height, type: q.type })));
  const stuck = async (what) => { throw new Error(`${what}: ${JSON.stringify(await S())}`); };
  const until = async (fn, s, what) => { for (const end = Date.now() + s * 1000; Date.now() < end; await wait(16)) { const q = await S(); if (fn(q)) return q; } return stuck(what); };
  const ok = async (did, what) => (did ? true : stuck(what));
  const walk = async (x, near = 14, s = 14) => ok(await T('walk', x, near, s), `walks to ${Math.round(x)}`);
  const run = async (x, { gaps = false, s = 16, floor = 1e9 } = {}) => { const did = await T('run', x, gaps, s, floor); return did === 'fell' ? false : ok(did, `runs to ${Math.round(x)}`); };
  const hop = async (to, s = 9) => { const did = await T('hop', to, s); if (!did && LOG) console.log(`${tag}: no hop on to ${to.map(Math.round)}: ${JSON.stringify(await S()).slice(0, 90)}`); return did; };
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
  const back = async (y, x0, x1, to) => ok(await T('back', y, x0, x1, to), 'on to the tile and back');
  try {
    if (app) {
      await page.goto(`${app}/?lessons=off&layout=0`);
      await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 60000 }); await wait(800);
      await page.evaluate(async () => {
        const [a, b, c] = await Promise.all(['level71', 'openDoorHarness', 'crackHarness'].map((f) => import(`/src/game/direct/${f}.ts`)));
        window.__app = true; window.__toy = { engine: () => window.__engine(), road: { ...a, SEVEN: b.SEVEN, EIGHT: c.EIGHT, NINE: c.NINE } }; window.__play(a.LEVEL71_TOY, 1);
      });
      await page.waitForFunction(() => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === window.__toy.road.LEVEL71_TOY && window.__engine().player.grounded, null, { timeout: 40000 });
      await page.evaluate(thumbs, input); await shot('0-goal'); await wait(3500);
    } else {
    await page.goto(`http://127.0.0.1:${srv.address().port}/`);
    await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
    await page.evaluate(thumbs, input);
    await page.tap('.ft-chip'); await wait(200); if (start === from[0]) await shot('0-switch');
    // (the choice is made on the switch, with a finger)
    const row = { foot: 'From the start', J: 'J: off the wall', eight: '8: seven ledges', K: 'K: step back', room: '9: the hard room', last: 'The last gate' };
    await page.locator('.ft-pick .ft-row', { hasText: row[start] }).getByText(setting === 'easy' ? 'Easy' : 'Normal').tap();
    await page.waitForFunction(() => window.__toy.engine().player.grounded && window.__toy.engine().gameTime < 5, null, { timeout: 20000 }); await wait(500);
    }
    const K = await page.evaluate(() => JSON.parse(JSON.stringify(window.__toy.road))), { Y71: Y, SEVEN: T, EIGHT: E, NINE: N, WIDE_71: V, WALL_71: C, LONG_71: J, LOOSE_71: Z, KEEP_71: Q, BACK_71: B } = K, G = Y.ground, TOP = Y.top, D = Y.in, t0 = (await S()).t, order = ['foot', 'J', 'eight', 'K', 'room', 'last'], begins = order.indexOf(start), marks = [];
    const mark = async (n) => { marks.push(`${n} ${((await S()).t - t0).toFixed(0)}`); await shot(n); };
    const face = (i, what, s = 8) => until((q) => q.faces[i][0] === 're', s, what), gate = (i, s = 5) => until((q) => q.faces[i][1] >= 94, s, `gate ${i}`);
    if (begins < 1) {
      await walk(T.one.toe); await wait(400); await walk(T.one.petal); await until((q) => q.door === 'awake', 9, 'the first door'); await run(T.one.door + 150); await mark('1');
      await run(T.two.face - 70); await hop([T.two.face - 60, T.two.face + 60, G - T.up]); await run(T.two.gate - 60); await gate(0); await run(T.two.gate + 100); await mark('2');
      await run(T.three.crack[1] + 60); await run((T.four.tiles[2] + T.four.tiles[3]) / 2); await lean(0); await wait(300); await run(T.four.tiles[4] + 60); await mark('4');
      const X = Y.cut, tile = (k) => [X + V.tiles[k][0], X + V.tiles[k][1], G - V.tiles[k][2]], plain = [X + V.plain[0], X + V.plain[1], G - V.plain[2]];
      await walk(X + V.thin - 30); await climb([[X, X + V.thin, G], tile(0), tile(1), plain, tile(2), [X + V.tiles[3][0], X + V.tiles[3][1], G - V.tiles[3][2]], [X + V.end, X + V.end + 50, G - V.tiles[3][2]]]); await mark('4b');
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
      await run(X + 40); await walk(X + E.face, 40); await climb(row); await walk(X + E.gate - 50); await until((q) => q.faces[6][0] === 'sh', 9, 'gate 8 shut'); await mark('8-late');
      await lean(-1); await until((q) => q.g && q.y >= up(3) - 4, 20, 'down again'); await lean(0); await climb(row.slice(0, 4)); await back(up(3), X + E.tile.x0, X + E.tile.x1, X + E.ledges[2] + 60); await face(6, 'gate 8'); await climb(row); await run(X + E.gate + 90); await mark('8');
      const F = Y.loose; for (let n = 0; !(await run(F + Z.on + 30, { gaps: true, floor: TOP + 60 })); n++) { marks.push('R fell'); if (n > 6) await stuck('R'); await walk(F + 45, 20); await climb([[F, F + Z.on, TOP + Z.deep], [F, F + Z.ledge, TOP + Z.up], [F, F + Z.road, TOP]]); await walk(F + Z.flag, 30); }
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
      await back(TOP - N.mid, X + N.T2[0], X + N.T2[1], X + N.T2[0] - 32); await face(9, 'gate A'); await mark('9-A'); await hop(Rr); if ((await S()).x < X + N.T4[0] - 4) await back(TOP - N.mid, X + N.T4[0] - 6, X + N.T4[1], X + N.T4[0] - 14); else await walk(X + N.T4[0] - 14, 12, 5); await face(10, 'gate B'); await mark('9-B'); await hop(Dd); await climb([Dd, tile('T3'), W], 20); await walk(X - 30, 20);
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
