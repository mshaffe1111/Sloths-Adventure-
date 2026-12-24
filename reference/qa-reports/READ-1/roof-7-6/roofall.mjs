/**
 * THE WHOLE OF 7-6 BY A FINGER, start to door (ENG-W7DIG; direct/level76.ts): node tools/testlink/level76play.mjs <out dir> [normal|easy] [ordinary|sure|child] [seed] [film] [why] [stills: each still as a file of its own, twice as sharp] [seeks: he goes for Dot's ribbon, and its card is read and shut by a tap] [beat=5] [app=<port>]
 * On the built page (build.py --toy palm, its "Whole level"), both ways up. The practice hand (tools/difficulty/level76Hand.ts) looks at the running game after each of its steps and says what
 * the thumb wants; one finger does it with real touch events through the browser: slides, flicks, lifts. It sets nothing in the game. A still at each beat, at each lump of what fell in his tunnels, as he slides down a shaft and every few seconds, how long each beat took,
 * any page error; `film`: the same as level76-<way up>.mp4, the game's picture with the finger on it and its own sound. `why`: what it wanted and what the game had of it, frame by frame, why-<way up>.txt. Ends 1 if he is not at the door or the page cried out.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const need = createRequire(import.meta.url), { chromium } = need('playwright'), esbuild = need('esbuild');
const app = process.argv.find((q) => q.startsWith('app='))?.slice(4), here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-palm'), out = process.argv[2], easy = process.argv[3] === 'easy', who = process.argv[4] ?? 'ordinary', seed = Number(process.argv[5] ?? 1), film = process.argv.includes('film');
/** `beat=5`: a still of that beat every 0.7 s */
const dense = new Set(process.argv.filter((q) => q.startsWith('beat=')).map((q) => Number(q.slice(5))));
fs.mkdirSync(out, { recursive: true });
const lessons = app ? execFileSync('npx', ['tsx', '-e', "import './src/game/headlessDom.ts'; import('./src/game/lessons.ts').then((l) => console.log(JSON.stringify(Object.keys(l.LESSONS))))"], { cwd: path.join(here, '../..') }).toString().trim() : '';
/** the hand, for the page. What it takes of the game's own files is only their numbers and rules: the game it looks at is the page's */
const hand = (await esbuild.build({
  stdin: { contents: `import { hand76, level76Layout } from './level76Hand.ts'; window.__hand = { hand76, level76Layout };`, resolveDir: path.join(here, '../difficulty'), loader: 'ts' },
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
const play = ([set, whose, n, why, seeks]) => {
  const e = window.__toy.engine(), W = innerWidth, H = innerHeight, { hand76, level76Layout } = window.__hand, marks = window.__marks = [];
  level76Layout('normal'); level76Layout('easy');
  const r = { e, get p() { return e.player; }, get t() { return e.gameTime; }, get platforms() { return e.platforms; } }, H76 = hand76(r, set, whose, n, { seeks });
  window.__tries = H76.tries;
  // (the finger: on the left half, where a thumb steers at once)
  const f = { on: false, x: 0, y: 0, way: '', held: false, owned: false }, home = { x: W * 0.3, y: H * 0.68 };
  const send = (type) => window.__finger(type, Math.round(f.x), Math.round(f.y));
  const down = () => { Object.assign(f, { on: true, x: home.x, y: home.y }); send('touchStart'); }, up = () => { if (f.on) { f.on = false; send('touchEnd'); } f.way = ''; f.held = false; };
  const slide = (dx, dy, k = 2) => { if (f.x + dx < 24 || f.x + dx > W * 0.94 || f.y + dy < 60 || f.y + dy > H - 24) { up(); down(); } if (!f.on) down(); for (let i = 0; i < k; i++) { f.x += dx / k; f.y += dy / k; send('touchMove'); } };
  // (sideways far enough to turn a thumb that steered the other way: touchGestures.ts reanchor and moveDead)
  const V = { left: [-60, 0], right: [60, 0], up: [0, -50], down: [0, 50] };
  const act = (pad) => {
    if (window.__log) window.__log.push(`${e.gameTime.toFixed(2)} ${Math.round(e.player.x)} ${Math.round(e.player.y)} vy${Math.round(e.player.vy)} ${e.player.grounded ? 'g' : ''} ${JSON.stringify(pad)} | ${f.on ? `${Math.round(f.x)},${Math.round(f.y)}` : 'off'} ${f.way} ${f.held} | in ${Object.entries(e.input.state).filter(([, v]) => v === true).map(([k]) => k)}`);
    const owned = !!e.input.thumbs, way = pad.up ? 'up' : pad.down ? 'down' : pad.left ? 'left' : pad.right ? 'right' : '', side = way === 'left' || way === 'right';
    if (owned !== f.owned) { f.owned = owned; up(); }
    if (owned) { if (way === f.way) return; if (!way) up(); else { slide(...V[way], 1); f.way = way; } return; }
    // (a jump: a flick up, leaning the way he goes; again in the air: a sink and a flick. It is held as long as the finger stays up there)
    if (pad.press) {
      // (straight up from a thumb that steers: put down afresh, or he goes on that way)
      if (!side && !pad.up && (f.way === 'left' || f.way === 'right')) { up(); down(); }
      if (f.held) slide(0, 30, 1);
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
  const was = e.update.bind(e);
  const M = window.__beats;
  e.update = (dt) => {
    was(dt);
    // (asked as soon as a step is done, so what the finger does is there before the next one: a real touch needs a few ms on its way)
    if (!e.exitOn && !window.__off) { try { act(H76.pad()); } catch (q) { window.__cry = String(q?.stack ?? q).slice(0, 600); e.update = was; } }
    const at = M.findLastIndex((x0) => e.player.x >= x0 - 95);
    if (at >= marks.length) marks.push({ s: e.gameTime, real: performance.now() });
    if (e.exitOn && !window.__out) { window.__out = performance.now(); up(); }
  };
  window.__from = performance.now(); if (why) window.__log = [];
};
let bad = 0;
const shoot = async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: process.argv.includes('stills') ? 2 : 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [], cdp = await ctx.newCDPSession(page);
  if (film) await page.addInitScript(tape);
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  let queue = Promise.resolve(), touches = 0;
  await page.exposeFunction('__finger', (type, x, y) => { touches++; queue = queue.then(() => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] })).catch((e) => errors.push(`a touch: ${e.message}`)); });
  // (a picture some file of the hand's asks for in passing: it draws nothing)
  await page.route('http://hand.invalid/**', (r) => r.fulfill({ status: 204 }));
  // (`app=<port>`: in the real game, with its HUD and lines, on a dev server there; whoever comes to World 7 has had the first-time lessons. As level74play.mjs)
  if (app) { await ctx.route(/script\.google\.com/, (r) => r.abort()); await page.addInitScript(([set, had]) => { window.__toy = { engine: () => (typeof window.__engine === 'function' ? window.__engine() : null) }; localStorage.setItem('sloth_difficulty', set); localStorage.setItem('sloth_lessons', had); }, [easy ? 'easy' : 'normal', lessons]); }
  await page.goto(app ? `http://127.0.0.1:${app}/?fixture=level76` : `http://127.0.0.1:${srv.address().port}/`, { timeout: 180000 });
  const up = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 120000 });
  await up();
  if (!app) { await page.tap('.ft-chip'); await page.locator('.ft-row').nth(1).locator('button').nth(easy ? 1 : 0).tap(); }
  await page.waitForTimeout(300); await up(); await page.waitForTimeout(500);
  await page.addScriptTag({ content: hand, type: 'module' });
  await page.waitForFunction(() => window.__hand, null, { timeout: 20000 }).catch(() => { throw new Error(`no hand in the page: ${errors.join(' | ')}`); });
  const names = await page.evaluate((set) => { const L = window.__hand.level76Layout(set); window.__beats = L.beats.map((b) => b.x0); return L.beats.map((b) => b.name); }, easy ? 'easy' : 'normal');
  if (film) await page.evaluate(() => window.__roll());
  await page.evaluate(play, [easy ? 'easy' : 'normal', who, seed, process.argv.includes('why'), process.argv.includes('seeks')]);
  const stills = [], t0 = Date.now(), look = () => page.evaluate(() => { const e = window.__toy.engine(), P = e.pieces.find((q) => q.kind === 'picture'); return { x: Math.round(e.player.x), y: Math.round(e.player.y), hp: e.player.hp, lost: e.statHeartsLost, tries: window.__tries, beat: window.__marks.length, phase: P.run?.phase ?? '', out: !!window.__out, over: e.isGameOver, cry: window.__cry, slide: (e.player.dugHold?.slide ?? 0) > 300, lump: e.pieces.filter((k) => k.kind === 'dugHall').flatMap((k) => k.hall.lies ?? []).findIndex((k) => Math.abs((k.x0 + k.x1) / 2 - e.player.x) < 70 && Math.abs(e.player.y - 40 - k.y) < 60) }; });
  let q, was = '', still = Date.now(), beat = 0, last = 0;
  for (;;) {
    q = await look();
    const now = `${q.x} ${q.y} ${q.phase}`;
    if (now !== was || q.phase) { was = now; still = Date.now(); }
    if (((q.lump >= 0 || q.slide) && Date.now() - last > 250) || q.beat !== beat || Date.now() - last > (dense.has(beat) ? 700 : 4000)) { beat = q.beat; last = Date.now(); stills.push({ t: last - t0, n: beat, b: (await page.screenshot({ type: 'jpeg', quality: 80 })).toString('base64') }); }
    // (what he found, on its card: read, and shut by a tap)
    if (await page.locator('.fr-x').isVisible().catch(() => false)) { await page.waitForTimeout(900); const b = await page.screenshot({ type: 'jpeg', quality: 85 }); fs.writeFileSync(path.join(out, `card-${name}.jpg`), b); stills.push({ t: Date.now() - t0, n: beat, b: b.toString('base64') }); console.log(`${name}: the card of what he found, ${((Date.now() - t0) / 1000).toFixed(0)} s`); await page.locator('.fr-x').tap(); await page.waitForTimeout(500); }
    globalThis.seen ??= {}; const H = await page.evaluate(() => { const e = window.__toy.engine(), h = e.dugHold; return h ? { on: h.on, d: h.d, x: Math.round(e.player.x), y: Math.round(e.player.y) } : null; });
    const key = name + q.beat + H?.on + H?.d + Math.round((H?.x ?? 0) / 200);
    if (!q.out && !q.over && !q.cry && H && !q.phase && H.on === 'roof' && q.beat >= 3 && !globalThis.seen[key]) { globalThis.seen[key] = 1;
      const had = await page.evaluate(() => { const i = window.__toy.engine().input.state; return i.left ? -60 : i.right ? 60 : 0; }); await page.evaluate(() => { window.__off = true; const e = window.__toy.engine(), p = e.player; const flat = {}; for (const [k, v] of Object.entries(p)) if (v === null || ['number', 'boolean', 'string', 'undefined'].includes(typeof v)) flat[k] = v; window.__snap = { flat, hold: { ...e.dugHold } }; });
      const back = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, s = window.__snap; Object.assign(p, s.flat, { vx: 0, vy: 0 }); const { on, d, hx, hy } = s.hold; e.dugHold = { on, d, hx, hy, fresh: true }; });
      const S = () => page.evaluate(() => { const e = window.__toy.engine(), h = e.dugHold; return { x: Math.round(e.player.x), y: Math.round(e.player.y), on: h ? h.on : e.player.grounded ? 'floor' : 'air', vx: Math.round(e.player.vx) }; });
      const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
      await T('touchEnd').catch(() => {}); await page.waitForTimeout(120);
      for (const side of ['L', 'R']) for (const [act, dx, dy, ms, hold] of [['up slow held', 0, -60, 500, 1500], ['up quick held', 0, -60, 100, 1500], ['UP FLICK', 0, -60, 100, 0], ['UP FLICK x3', 0, -60, 100, 0], ['down held', 0, 60, 150, 500], ['down flick', 0, 60, 100, 0], ['lean 45 right', 50, -50, 100, 0], ['lean 45 left', -50, -50, 100, 0], ['lean 20 right', 21, -58, 100, 0], ['lean 20 left', -21, -58, 100, 0], ['lean 45R held', 50, -50, 100, 500], ['lean 45L held', -50, -50, 100, 500], ['tap', 0, 0, 40, 0], ['side left', -60, 0, 150, 500], ['side right', 60, 0, 150, 500]]) {
        for (let g = 0; g < 6; g++) { await back(); await page.waitForTimeout(60); if ((await S()).on === 'roof') break; await page.waitForTimeout(300); } const X = width * (side === 'R' ? 0.75 : 0.3), Y = height * 0.62, a = await S(); let left = null; const see = async (t) => { const z = await S(); if (left === null && (z.on === 'air' || z.on === 'floor')) left = t; return z; };
        const t1 = Date.now(); for (let r = 0; r < (act.endsWith('x3') ? 3 : 1); r++) { await T('touchStart', X, Y); const n = Math.max(3, Math.round(ms / 20)); if (dx || dy) for (let i = 1; i <= n; i++) { await T('touchMove', X + dx * i / n, Y + dy * i / n); await page.waitForTimeout(ms / n); } else await page.waitForTimeout(ms);
          for (let k = 0; k < hold; k += 100) { await page.waitForTimeout(100); await see(Date.now() - t1); } await T('touchEnd'); await page.waitForTimeout(150); }
        let z; for (let k = 0; k < 7; k++) { z = await see(Date.now() - t1); await page.waitForTimeout(100); }
        console.log(name, `beat ${q.beat} ${H.x},${H.y}`, side, act.padEnd(14), left === null ? 'HOLDS' : `off at ${left} ms`, `| ${a.x},${a.y} ${a.on} > ${z.x},${z.y} ${z.on}`); }
      await back(); if (had) { const X = width * 0.3, Y = height * 0.62; await T('touchStart', X, Y); for (let i = 1; i <= 6; i++) { await T('touchMove', X + had * i / 6, Y); await page.waitForTimeout(20); } } await page.evaluate(() => { window.__off = false; }); still = Date.now(); }
    if (q.out || q.over || q.cry || Date.now() - still > 20000 || Date.now() - t0 > 400000) break;
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(700);
  stills.push({ t: Date.now() - t0, n: beat, b: (await page.screenshot({ type: 'jpeg', quality: 80 })).toString('base64') });
  const m = await page.evaluate(() => ({ from: window.__from, out: window.__out, marks: window.__marks, plays: window.__toy.engine().pieces.find((k) => k.kind === 'picture').runs?.length }));
  const at = (r) => ((r - m.from) / 1000).toFixed(0);
  console.log(`${name}: ${q.out ? `AT THE DOOR after ${at(m.out)} s real, ${q.lost ?? 0} hearts lost (by beat ${JSON.stringify(q.tries ?? {})})` : `NOT AT THE DOOR: ${JSON.stringify(q)}`}; ${touches} touches; page errors ${errors.length}${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
  m.marks.forEach((b, i) => console.log(`   ${at(b.real).padStart(4)} s  ${names[i]}`));
  if (process.argv.includes('why')) fs.writeFileSync(path.join(out, `why-${name}.txt`), (await page.evaluate(() => window.__log)).join('\n'));
  if (!q.out || errors.length) bad++;
  if (film) {
    const b = path.join(out, `level76-${name}`);
    fs.writeFileSync(`${b}.webm`, Buffer.from(await page.evaluate(() => window.__cut()), 'base64'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${b}.webm`, '-r', '30', '-c:v', 'libx264', '-crf', '26', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', `${b}.mp4`]);
    fs.unlinkSync(`${b}.webm`);
  }
  if (process.argv.includes('stills')) stills.forEach((s, i) => fs.writeFileSync(path.join(out, `${name}-${String(i).padStart(3, '0')}-${(s.t / 1000).toFixed(0)}s-beat${s.n}.jpg`), Buffer.from(s.b, 'base64')));
  const w = name === 'upright' ? 195 : 422, h = name === 'upright' ? 422 : 195, cols = name === 'upright' ? 9 : 4, sheet = await browser.newPage({ viewport: { width: cols * (w + 6), height: Math.ceil(stills.length / cols) * (h + 24) } });
  await sheet.setContent(`<body style="margin:0;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:6px 6px">${stills.map((s) => `<div style="width:${w}px"><img width=${w} height=${h} src="data:image/jpeg;base64,${s.b}"><br>${(s.t / 1000).toFixed(0)} s, beat ${s.n}</div>`).join('')}</body>`);
  await sheet.waitForTimeout(300);
  await sheet.screenshot({ path: path.join(out, `level76-${name}.jpg`), type: 'jpeg', quality: 82 });
  await ctx.close();
};
const both = [['upright', 390, 844], ['sideways', 844, 390]];
if (film) for (const q of both) await shoot(q); else await Promise.all(both.map(shoot));
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
