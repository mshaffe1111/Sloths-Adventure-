/**
 * THE GOLEM'S MINUTE BY A FINGER (7-10's first toy): node tools/testlink/golemshoot.mjs <out dir> [every ms | film] [off] [scratch]
 * On the built page (build.py --toy golem), both ways up, real touch events: he walks, hops, punches, climbs, stands where he was. A sheet of stills, and what the page wrote down.
 * `film`: the same play as golem-<way up>.mp4, the game's picture with the finger on it and the game's own sound, one way up after the other. `off`: a hop comes back where he took off.
 */
import fs from 'node:fs';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-golem'), out = process.argv[2], film = process.argv[3] === 'film', every = Number(process.argv[3] ?? 500), off = process.argv.includes('off'), scratch = process.argv.includes('scratch'), end = `${off ? '-off' : ''}${scratch ? '-scratch' : ''}`;
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
/** in the page: everything the game sends to the speaker goes to the recorder as well; the picture is its canvas, and the finger */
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
    const r = new MediaRecorder(s, { mimeType: 'video/webm;codecs=vp8,opus', videoBitsPerSecond: 3500000, audioBitsPerSecond: 160000 }), parts = [];
    r.ondataavailable = (e) => parts.push(e.data);
    r.start(1000);
    window.__cut = () => new Promise((ok) => { r.onstop = async () => { const u = new Uint8Array(await new Blob(parts).arrayBuffer()); let t = ''; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode(...u.subarray(i, i + 0x8000)); ok(btoa(t)); }; r.stop(); });
    return !!window.__ear;
  };
};
const shoot = async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage();
  if (film) await page.addInitScript(tape);
  page.on('pageerror', (e) => { bad++; console.log(`${name}: ${e.message.slice(0, 200)}`); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  if (off) { await page.click('.ft-chip'); await page.click('text=It hops where he landed'); await page.waitForTimeout(300); await page.waitForFunction(() => window.__toy.engine().player.grounded); }
  await page.waitForTimeout(500);
  const cdp = await ctx.newCDPSession(page), f = { x: width * 0.5, y: height * 0.75 };
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: f.x, y: f.y, id: 1 }] });
  const down = () => { f.x = width * 0.5; f.y = height * 0.75; return send('touchStart'); }, move = async (dx, dy, n = 4) => { for (let i = 0; i < n; i++) { f.x += dx / n; f.y += dy / n; await send('touchMove'); await page.waitForTimeout(12); } }, up = () => send('touchEnd'), wait = (ms) => page.waitForTimeout(ms);
  const tap = async () => { await down(); await wait(50); await up(); }, hop = async (dx = 0) => { await down(); await move(dx, -80); await up(); }, walk = async (dx, ms) => { await down(); await move(dx, 0); await wait(ms); await up(); };
  // (a touch that does nothing wakes the page's sound: still, long, let go)
  const tap0 = async () => { await down(); await move(40, 0); await wait(120); await move(-80, 0); await wait(120); await up(); await wait(1500); };
  const t0 = Date.now(), stills = []; let on = true;
  if (film) { await tap0(); console.log(`${name}: sound on the tape ${await page.evaluate(() => window.__roll())}`); }
  const frames = film ? null : (async () => { for (let k = 0; on; k++) { await wait(Math.max(0, k * every - (Date.now() - t0))); if (on) stills.push({ t: Date.now() - t0, b: (await page.screenshot({ type: 'jpeg', quality: 80 })).toString('base64') }); } })();
  // `scratch`: he punches, goes off, and stands: he scratches his belly, and the hand the giant's; then again, and he hops in the middle of it; left, right, left, and it turns after him
  if (scratch) {
    await wait(600); await tap(); await wait(300); await walk(-60, 500); await wait(6800); await walk(60, 700); await wait(4200); await hop(); await wait(2600);
    for (const d of [-60, 60, -60]) { await walk(d, 90); await wait(160); } await wait(2600);
  } else {
  // (he looks at it; hops, goes off, watches; two hops; lets it land on him; punches, one way and the other; a hop on the slab; up the vine and down; hops all along and looks back)
  await wait(1200); await hop(); await wait(900); await walk(-60, 450); await wait(2300);
  await hop(); await wait(600); await hop(40); await wait(500); await walk(60, 550); await wait(2600);
  await hop(); await wait(3400);
  await tap(); await wait(450); await tap(); await wait(400); await walk(-60, 380); await wait(200); await tap(); await wait(2900);
  await walk(70, 1500); await wait(200); await down(); await move(0, -60); await wait(700); await up(); await wait(900); await down(); await move(0, 60); await wait(900); await up(); await wait(900); await walk(-70, 450); await wait(2400);
  for (let k = 0; k < 3; k++) { await hop(-60); await wait(620); }
  await walk(60, 700); await wait(1500); await tap(); await wait(420); await tap(); await wait(420); await tap(); await wait(3400);
  }
  on = false; await frames;
  if (film) {
    const b = path.join(out, `golem-${name}${end}`);
    fs.writeFileSync(`${b}.webm`, Buffer.from(await page.evaluate(() => window.__cut()), 'base64'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${b}.webm`, '-r', '30', '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', `${b}.mp4`]);
    fs.unlinkSync(`${b}.webm`);
  }
  const told = await page.evaluate(() => { const q = window.__toy.engine().pieces.find((k) => k.kind === 'copyHand'); return { count: q.it.count, told: q.told.map((w) => `${w.t.toFixed(1)} ${w.what}`).join(', ') }; });
  console.log(`${name}: ${JSON.stringify(told.count)}\n  ${told.told}`);
  if (film) return;
  const w = name === 'upright' ? 195 : 422, h = name === 'upright' ? 422 : 195, cols = name === 'upright' ? 9 : 4, sheet = await browser.newPage({ viewport: { width: cols * (w + 6), height: Math.ceil(stills.length / cols) * (h + 24) } });
  await sheet.setContent(`<body style="margin:0;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:6px 6px">${stills.map((s) => `<div style="width:${w}px"><img width=${w} height=${h} src="data:image/jpeg;base64,${s.b}"><br>${(s.t / 1000).toFixed(1)} s</div>`).join('')}</body>`);
  await sheet.waitForTimeout(200);
  await sheet.screenshot({ path: path.join(out, `golem-${name}${end}.jpg`), type: 'jpeg', quality: 85 });
};
const both = [['upright', 390, 844], ['sideways', 844, 390]];
if (film) for (const k of both) await shoot(k); else await Promise.all(both.map(shoot));
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
