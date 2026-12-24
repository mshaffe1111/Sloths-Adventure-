/**
 * THE WHOLE OF 7-4 BY A FINGER, from the hall down (DIRECT-58, after ENG-W7DIG's level76play.mjs; direct/level74.ts):
 *   node tools/testlink/level74play.mjs <out dir> [normal|easy] [sure|late|child|forgets|never] [seed] [flick|button] [ride|bottom (with app)] [painted] [app=<port>] [cap=<s>] [film] [why]
 * On the built page (build.py --toy way), both ways up. The practice hand (tools/difficulty/level74Hand.ts) looks at the running game after each of its steps and says what the thumb wants; real
 * touch events do it. `flick`: one finger, anywhere (the game's own gestures); `button`: the drawn pad under the left thumb, the Jump button under the right. `ride`: from the first head, without
 * the slide. `late` is the ordinary one. It sets nothing in the game. A still at each floor and every few seconds, how long it took, any page error. Ends 1 if he does not get as far as the level goes.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const need = createRequire(import.meta.url), { chromium } = need('playwright'), esbuild = need('esbuild');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-way'), out = process.argv[2], easy = process.argv[3] === 'easy', who = process.argv[4] ?? 'late', seed = Number(process.argv[5] ?? 1), film = process.argv.includes('film');
const cap = 1000 * Number(process.argv.find((q) => q.startsWith('cap='))?.slice(4) ?? 560), app = process.argv.find((q) => q.startsWith('app='))?.slice(4), button = process.argv.includes('button'), ride = process.argv.includes('ride');
fs.mkdirSync(out, { recursive: true });
/** the hand, for the page. What it takes of the game's own files is only their numbers and rules: the game it looks at is the page's */
const hand = (await esbuild.build({
  stdin: { contents: `import { hand74 } from './level74Hand.ts'; import { level74Layout, MARKS_74 } from '../../src/game/direct/level74.ts'; window.__hand = { hand74, level74Layout, MARKS_74 };`, resolveDir: path.join(here, '../difficulty'), loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'browser', target: 'es2022', logLevel: 'error', banner: { js: 'const process = { argv: [], env: {}, exit() {} };' }, define: { 'import.meta.env': '{}', 'import.meta.url': '"http://hand.invalid/"' },
  plugins: [{ name: 'no node', setup(b) { b.onResolve({ filter: /^node:|^[a-z@][^:]*\.(webp|png|mp3|css)$/ }, (a) => ({ path: a.path, namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'module.exports = {}', loader: 'js' })); } }],
  loader: { '.webp': 'empty', '.png': 'empty', '.mp3': 'empty', '.css': 'empty', '.json': 'json' },
})).outputFiles[0].text;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
/** in the page: everything the game sends to the speaker goes to the recorder as well (as golemshoot.mjs) */
const tape = () => {
  const was = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (to, ...rest) { if (to === this.context.destination && this.context.createMediaStreamDestination) { window.__ear ??= this.context.createMediaStreamDestination(); was.call(this, window.__ear); } return was.call(this, to, ...rest); };
  window.__roll = () => {
    const from = document.querySelector('canvas'), c = document.createElement('canvas'), x = c.getContext('2d'), F = { x: 0, y: 0, on: 0 };
    c.width = from.width & ~1; c.height = from.height & ~1;
    const k = c.width / innerWidth, see = (e) => { const t = e.touches[0]; if (t) { F.x = t.clientX * k; F.y = t.clientY * k; F.on = 1; } else F.on = 0; };
    for (const n of ['touchstart', 'touchmove', 'touchend']) addEventListener(n, see, { capture: true, passive: true });
    const tick = () => { x.drawImage(from, 0, 0); if (F.on) { x.globalAlpha = 0.55; x.fillStyle = '#fff'; x.beginPath(); x.arc(F.x, F.y, 20 * k, 0, 7); x.fill(); x.globalAlpha = 1; } requestAnimationFrame(tick); };
    tick();
    const s = c.captureStream(30);
    if (window.__ear) s.addTrack(window.__ear.stream.getAudioTracks()[0]);
    const r = new MediaRecorder(s, { mimeType: 'video/webm;codecs=vp8,opus', videoBitsPerSecond: 2500000, audioBitsPerSecond: 128000 }), parts = [];
    r.ondataavailable = (e) => parts.push(e.data);
    r.start(1000);
    window.__cut = () => new Promise((ok) => { r.onstop = async () => { const u = new Uint8Array(await new Blob(parts).arrayBuffer()); let t = ''; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode(...u.subarray(i, i + 0x8000)); ok(btoa(t)); }; r.stop(); });
  };
};
/** in the page: after each step of the game the hand says its pad, and this makes it a finger: what it must do goes out by `__finger` (real touches, sent from outside) */
const play = ([set, whose, n, why, button]) => {
  const e = window.__toy.engine(), W = innerWidth, T = innerHeight, { hand74, level74Layout } = window.__hand, marks = window.__marks = [];
  level74Layout('normal'); level74Layout('easy');
  const r = { e, get p() { return e.player; }, get t() { return e.gameTime; }, get platforms() { return e.platforms; } }, H = hand74(r, set, whose, n), head = e.pieces.find((q) => q.kind === 'head');
  // (the finger: on the left half, where a thumb steers at once)
  const f = { on: false, x: 0, y: 0, way: '', held: false, owned: false, deaf: 0 }, home = { x: W * 0.3, y: T * 0.68 };
  const send = (type) => window.__finger(type, Math.round(f.x), Math.round(f.y), 1);
  const down = () => { Object.assign(f, { on: true, x: home.x, y: home.y }); send('touchStart'); }, up = () => { if (f.on) { f.on = false; send('touchEnd'); } f.way = ''; f.held = false; };
  const slide = (dx, dy, k = 2) => { if (f.x + dx < 24 || f.x + dx > W * 0.94 || f.y + dy < 60 || f.y + dy > T - 24) { up(); down(); } if (!f.on) down(); for (let i = 0; i < k; i++) { f.x += dx / k; f.y += dy / k; send('touchMove'); } };
  // (sideways far enough to turn a thumb that steered the other way: touchGestures.ts reanchor and moveDead)
  const V = { left: [-60, 0], right: [60, 0], up: [0, -50], down: [0, 50] };
  const act = (pad) => {
    if (window.__log) window.__log.push(`l${+e.input.state.left} r${+e.input.state.right} u${+e.input.state.up} d${+e.input.state.down} j${+e.input.state.jumpHeld} ${e.gameTime.toFixed(2)} ${Math.round(e.player.x)} ${Math.round(e.player.y)} vy${Math.round(e.player.vy)} ${e.player.grounded ? 'g' : ''} ${JSON.stringify(pad)} | ${f.on ? `${Math.round(f.x)},${Math.round(f.y)}` : 'off'} ${f.way} ${f.held} | in ${Object.entries(e.input.state).filter(([, v]) => v === true).map(([k]) => k)}`);
    const owned = !!e.input.thumbs, way = pad.up ? 'up' : pad.down ? 'down' : pad.left ? 'left' : pad.right ? 'right' : '', side = way === 'left' || way === 'right';
    if (owned !== f.owned) { f.owned = owned; up(); }
    // (he does not go the way the thumb has gone, for half a second: lifted and put down afresh, as anybody does; a touch that came late had left it lying there for good: the lead's 7-4 upright)
    f.deaf = side && !owned && f.on && way === f.way && !e.input.state[way] ? f.deaf + 1 : 0; if (f.deaf > 15) { f.deaf = 0; up(); return; }
    if (owned) { if (way === f.way) return; if (!way) up(); else { slide(...V[way], 1); f.way = way; } return; }
    // (a jump: a flick up, leaning the way he goes; again in the air: a sink and a flick. It is held as long as the finger stays up there)
    if (pad.press) {
      // (straight up from a thumb that steers: put down afresh, or he goes on that way)
      if (!side && !pad.up && (f.way === 'left' || f.way === 'right')) { up(); down(); }
      // (again in the air: lifted and put down afresh; a sink and a flick all at once is no flick, and no thumb does it)
      if (f.held) { up(); down(); }
      else if (!f.on) down();
      slide(0, -58); f.held = true;
      if (side && f.way !== way) slide(...V[way]);
      f.way = pad.up ? 'up' : side ? way : '';
      return;
    }
    if (f.held && !pad.jump && !pad.up) { f.held = false; if (side && f.on) slide(0, 58, 2); else up(); }
    if (way === f.way) return;
    if (!way) { if (!pad.jump) up(); return; }
    // (up and down begin with a finger freshly put down; from side to side it never lifts)
    if (!side || f.way === 'up' || f.way === 'down') up();
    slide(...V[way]); f.way = way;
  };
  // THE DRAWN PAD: the left thumb steers on it, the right one presses Jump (its middle, where it stands)
  const B = { x: W * 0.22, y: T * 0.74, way: '', on: false, jump: false }, J = () => { const q = document.querySelector('[aria-label="Jump"]').getBoundingClientRect(); return [Math.round(q.x + q.width / 2), Math.round(q.y + q.height / 2)]; };
  const press = (pad) => {
    if (window.__log) window.__log.push(`${e.gameTime.toFixed(2)} ${Math.round(e.player.x)} ${Math.round(e.player.y)} vy${Math.round(e.player.vy)} ${e.player.grounded ? 'g' : ''} ${JSON.stringify(pad)} | ${B.way} ${B.jump} l${+e.input.state.left} r${+e.input.state.right} u${+e.input.state.up} d${+e.input.state.down} j${+e.input.state.jumpHeld}`);
    // (off the ground up is the Jump button's alone: the stick pushed up is a jump of its own on the drawn pad, and with the button both would go at once)
    const way = pad.up && (e.player.climbing || !pad.jump) ? 'up' : pad.down ? 'down' : pad.left ? 'left' : pad.right ? 'right' : '';
    if (way !== B.way) {
      if (!way) { window.__finger('touchEnd', 0, 0, 1); B.on = false; }
      else { if (!B.on) { window.__finger('touchStart', Math.round(B.x), Math.round(B.y), 1); B.on = true; } const [dx, dy] = V[way]; window.__finger('touchMove', Math.round(B.x + dx), Math.round(B.y + dy), 1); }
      B.way = way;
    }
    if (pad.press) { if (B.jump) window.__finger('touchEnd', 0, 0, 2); window.__finger('touchStart', ...J(), 2); B.jump = true; }
    else if (B.jump && !pad.jump) { window.__finger('touchEnd', 0, 0, 2); B.jump = false; }
  };
  const was = e.update.bind(e), gone = window.__gone = [], hid = window.__hid = {}; let nest = 0;
  e.update = (dt) => {
    was(dt);
    // (asked as soon as a step is done, so what the finger does is there before the next one: a real touch needs a few ms on its way)
    if (!e.exitOn) { try { (button ? press : act)(H.pad()); } catch (q) { window.__cry = String(q?.stack ?? q).slice(0, 600); e.update = was; } }
    // (0 the hall, 1 his slide, and then the floors)
    const at = head.on !== 'waits' || marks.length > 2 ? 2 + head.ball.k : e.slideRun && e.slideRun.phase !== 'hall' ? 1 : 0;
    // (each heart he loses: when, and where)
    if ((e.statHeartsLost ?? 0) > gone.length) { const run = e.slideRun; gone.push(`${e.gameTime.toFixed(0)} s ${run && run.phase === 'slide' ? `on his slide, ${(run.sim.z / run.sim.c.speed).toFixed(1)} s down it, by the ${run.sim.c.obstacles.filter((o) => o.z <= run.sim.z + 1.5).sort((a, b) => b.z - a.z)[0]?.kind}` : `floor ${head.ball.k + 1} (${head.log.slice(-2).map((l) => l.what).join(', ')})`}`); }
    // (`button`: on a landing, once the view stands: is a bed under a drawn button)
    if (button && head.on !== 'waits' || button && head.pair.balls.some((b) => b.bed)) { const L = head.row.path[head.floorOf(e.player.y)]?.land; if (L && ++nest > 45) for (const [n, x] of L.beds.entries()) { const c = e.camera, z = innerWidth / c.viewportWidth, y = head.row.path[head.floorOf(e.player.y)].y, box = [(x - 82 - c.x) * z, (y - 128 - c.y) * z, (x + 82 - c.x) * z, (y - c.y) * z];
      for (const w of ['Jump', 'Punch', 'Kick']) { const q = document.querySelector(`[aria-label="${w}"]`)?.getBoundingClientRect(); if (q && box[0] < q.right && box[2] > q.left && box[1] < q.bottom && box[3] > q.top) hid[`${n ? 'three-cornered' : 'round'} bed on floor ${head.floorOf(e.player.y) + 1} under ${w}`] = (hid[`${n ? 'three-cornered' : 'round'} bed on floor ${head.floorOf(e.player.y) + 1} under ${w}`] ?? 0) + 1; }
      if (box[0] < 0 || box[2] > innerWidth) hid[`${n ? 'three-cornered' : 'round'} bed on floor ${head.floorOf(e.player.y) + 1} off the side`] = (hid[`${n ? 'three-cornered' : 'round'} bed on floor ${head.floorOf(e.player.y) + 1} off the side`] ?? 0) + 1; } else if (!L) nest = 0; }
    while (at >= marks.length) marks.push({ s: e.gameTime, real: performance.now() });
    if (e.exitOn && !window.__out) { window.__out = performance.now(); if (!button) up(); }
  };
  window.__from = performance.now(); if (why) window.__log = [];
};
const lessons = app ? execFileSync('npx', ['tsx', '-e', "import './src/game/headlessDom.ts'; import('./src/game/lessons.ts').then((l) => console.log(JSON.stringify(Object.keys(l.LESSONS))))"], { cwd: path.join(here, '../..') }).toString().trim() : '';
let bad = 0;
const shoot = async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [], cdp = await ctx.newCDPSession(page);
  if (film) await page.addInitScript(tape);
  if (button) await page.addInitScript(() => { localStorage.setItem('sloth_ctl_style', 'pad'); localStorage.setItem('sloth_ctl_side', 'left'); });
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  let queue = Promise.resolve(), touches = 0; const held = new Map();
  // (two fingers: a move tells of every one that is down; an end, of the one that lifts, or it would lift the other. The last one lifts with an empty list)
  await page.exposeFunction('__finger', (type, x, y, id) => { touches++; const was = held.get(id); if (type === 'touchEnd') held.delete(id); else held.set(id, { x, y, id }); const touchPoints = type === 'touchEnd' && held.size ? [was] : [...held.values()]; queue = queue.then(() => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })).catch((e) => errors.push(`a touch: ${e.message}`)); });
  // (his slide's pictures: a machine without a graphics card draws them at a few frames a second, and then real touches come too late; `painted` has them, for the stills)
  if (!process.argv.includes('painted')) await page.route(/\/assets\/(chamber|chute-|flume-|crumble-)[^/]*\.webp/, (r) => r.fulfill({ contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==', 'base64') }));
  // (a picture some file of the hand's asks for in passing: it draws nothing)
  await page.route('http://hand.invalid/**', (r) => r.fulfill({ status: 204 }));
  // (`app=5211`: in the real game, with its HUD, its goal line and Dot, on a dev server on that port: npx vite --port 5211; the first-time lessons had, unless `fresh`)
  if (app) { await ctx.route(/script\.google\.com/, (r) => r.abort()); await page.addInitScript(([set, LESSONS]) => { window.__toy = { engine: () => (typeof window.__engine === 'function' ? window.__engine() : null) }; if (set) localStorage.setItem('sloth_difficulty', set); /* whoever comes to World 7 has had the first-time lessons */ if (LESSONS) localStorage.setItem('sloth_lessons', LESSONS); }, [easy ? 'easy' : '', process.argv.includes('fresh') ? '' : lessons]); }
  await page.goto(app ? `http://127.0.0.1:${app}/?fixture=level74` : `http://127.0.0.1:${srv.address().port}/`, { timeout: 180000 });
  const up = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 120000 });
  await up();
  if (!app) { await page.tap('.ft-chip'); await page.locator('.ft-row').nth(ride ? 0 : 1).locator('button').nth(easy ? 1 : 0).tap(); }
  else if (process.argv.includes('bottom')) await page.evaluate(() => { const e = window.__toy.engine(), h = e.pieces.find((q) => q.kind === 'head'), n = h.row.path.length, y = h.row.end.y; h.pair.balls.forEach((q, i) => Object.assign(q, { k: n, x: h.row.end.x + (i ? 60 : -60), y: y - 64, asleep: false, asks: false, stun: 0, air: false, ended: false, dir: i ? 1 : -1 })); h.log.push({ t: 0, what: 'on', k: 0 }); h.on = 'waits'; Object.assign(e.player, { x: h.row.end.x + 100, y, vx: 0, vy: 0, grounded: true }); });
  else if (ride) await page.evaluate(() => { const p = window.__toy.engine().player; Object.assign(p, { x: 5280, y: 510, vx: 0, vy: 0 }); });
  await page.waitForTimeout(300); await up(); await page.waitForTimeout(500);
  await page.addScriptTag({ content: hand, type: 'module' });
  await page.waitForFunction(() => window.__hand, null, { timeout: 20000 }).catch(() => { throw new Error(`no hand in the page: ${errors.join(' | ')}`); });
  const names = ['the hall', 'his slide', ...Array.from({ length: 18 }, (_, k) => `floor ${k + 1}`), 'the bottom'];
  if (film) await page.evaluate(() => window.__roll());
  await page.evaluate(play, [easy ? 'easy' : 'normal', who, seed, process.argv.includes('why'), button]);
  const stills = [], t0 = Date.now(), look = () => page.evaluate(() => { const e = window.__toy.engine(), run = e.slideRun; return { x: Math.round(e.player.x), y: Math.round(e.player.y), hp: e.player.hp, lost: e.statHeartsLost, beat: window.__marks.length, phase: run && run.phase === 'slide' ? run.sim.z : '', out: !!window.__out, over: e.isGameOver, cry: window.__cry, lump: -1 }; });
  let q, was = '', still = Date.now(), beat = 0, last = 0;
  for (;;) {
    q = await look();
    const now = `${q.x} ${q.y} ${q.phase}`;
    if (now !== was || q.phase) { was = now; still = Date.now(); }
    if ((q.lump >= 0 && Date.now() - last > 250) || q.beat !== beat || Date.now() - last > 4000) { beat = q.beat; last = Date.now(); stills.push({ t: last - t0, n: beat, b: (await page.screenshot({ type: 'jpeg', quality: 80 })).toString('base64') }); }
    if (q.out || q.over || q.cry || Date.now() - still > 40000 || Date.now() - t0 > cap) break;
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(700);
  stills.push({ t: Date.now() - t0, n: beat, b: (await page.screenshot({ type: 'jpeg', quality: 80 })).toString('base64') });
  const m = await page.evaluate(() => ({ from: window.__from, out: window.__out, marks: window.__marks, gone: window.__gone, hid: window.__hid }));
  const at = (r) => ((r - m.from) / 1000).toFixed(0);
  console.log(`${name}: ${q.out ? `AS FAR AS IT GOES after ${at(m.out)} s real, ${q.lost ?? 0} hearts lost` : `NOT THERE: ${JSON.stringify(q)}`}; ${touches} touches; page errors ${errors.length}${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
  m.marks.forEach((b, i) => console.log(`   ${at(b.real).padStart(4)} s  ${names[i]}`));
  if (button) console.log(`   beds under buttons (steps): ${JSON.stringify(m.hid)}`);
  if (m.gone.length) console.log(`   hearts: ${m.gone.join('; ')}`);
  if (process.argv.includes('why')) fs.writeFileSync(path.join(out, `why-${name}.txt`), (await page.evaluate(() => window.__log)).join('\n'));
  if (!q.out || errors.length) bad++;
  if (film) {
    const b = path.join(out, `level74-${name}`);
    fs.writeFileSync(`${b}.webm`, Buffer.from(await page.evaluate(() => window.__cut()), 'base64'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${b}.webm`, '-r', '30', '-c:v', 'libx264', '-crf', '26', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', `${b}.mp4`]);
    fs.unlinkSync(`${b}.webm`);
  }
  const w = name === 'upright' ? 195 : 422, h = name === 'upright' ? 422 : 195, cols = name === 'upright' ? 9 : 4, sheet = await browser.newPage({ viewport: { width: cols * (w + 6), height: Math.ceil(stills.length / cols) * (h + 24) } });
  await sheet.setContent(`<body style="margin:0;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:6px 6px">${stills.map((s) => `<div style="width:${w}px"><img width=${w} height=${h} src="data:image/jpeg;base64,${s.b}"><br>${(s.t / 1000).toFixed(0)} s, beat ${s.n}</div>`).join('')}</body>`);
  await sheet.waitForTimeout(300);
  await sheet.screenshot({ path: path.join(out, `level74-${name}.jpg`), type: 'jpeg', quality: 82 });
  await ctx.close();
};
const both = [['upright', 390, 844], ['sideways', 844, 390]];
if (film) for (const q of both) await shoot(q); else await Promise.all(both.map(shoot));
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
