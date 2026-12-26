/**
 * THE GOLEM'S FIGHT BY A FINGER (7-10; DIRECT-65): node tools/testlink/golemfightshoot.mjs <out dir> [up|side] [normal|easy] [dies|dies3] [pad] [small] [lost] [wall]
 * On the built page (build.py --toy golemfight), real touch events in real time: he plays, knocks, is gone, hops the wave; then makes his holes and knocks below; then lays his sentences, stands still and lets the giant finish. It looks where Pokey is and
 * steers as a hand does; what it does to the game goes through the glass. `dies`: he stands at the rune till his hearts are gone, twice over, and must come back to the same round; `dies3` the same in round three. `pad`: on the thumb pad and its buttons; `small`: on a 320 x 568 phone; `lost`: in the third sentence he lays his line along the floor, stands in it, and then goes where the light is. `wall`: below, till the left place is lit, he only ever knocks from the left wall, his face to it.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, how = 'up', set = 'normal', ...rest] = process.argv.slice(2), dies = rest.find((q) => q.startsWith('dies')), pad = rest.includes('pad'), small = rest.includes('small'), lost = rest.includes('lost'), wall = rest.includes('wall'), dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-golemfight');
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const [w, h] = small ? (how === 'up' ? [320, 568] : [568, 320]) : how === 'up' ? [390, 844] : [844, 390], b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage();
let bad = 0, n = 0;
if (pad) await page.addInitScript(() => localStorage.setItem('sloth_ctl_style', 'pad'));
page.on('pageerror', (e) => { bad++; console.log('PAGE ERROR', e.message.slice(0, 200)); });
await page.goto(`http://127.0.0.1:${srv.address().port}/`);
const ready = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
await ready();
if (set === 'easy') { await page.click('.gf-chip'); await page.click('text=Easy'); await page.waitForTimeout(400); await ready(); }
const cdp = await ctx.newCDPSession(page), f = { x: 0, y: 0 }, wait = (ms) => page.waitForTimeout(ms), send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: f.x, y: f.y, id: 1 }] });
const down = () => { f.x = w * (pad ? 0.25 : 0.5); f.y = h * 0.72; return send('touchStart'); }, move = async (dx, dy, k = 4) => { for (let i = 0; i < k; i++) { f.x += dx / k; f.y += dy / k; await send('touchMove'); await wait(10); } }, up = () => send('touchEnd');
const st = () => page.evaluate(() => { const e = window.__toy.engine(), q = e.pieces.find((k) => k.fight), F = q.fight, H = q.holes; return { t: q.it.t, x: e.player.x, y: e.player.y, g: e.player.grounded, hp: e.player.hp, part: F.part, awake: F.awake, cracks: F.cracks, slab: F.slab, hearts: F.hearts, wave: F.waves[0] ? F.waves[0].x : null, wait: F.waves[0]?.wait ?? 0, limp: q.limp, due: q.it.todo.length, copied: q.it.count.copied, whole: [...H.whole], broken: [...H.broken], lying: [...H.lying], row: H.row, set: q.said.set, mode: q.said.mode, stand: q.said.stand, hits: q.said.count.hearts + q.said.count.free + q.said.count.walked, laid: q.said.knocks.map((k) => k.q), shown: Number(getComputedStyle(document.querySelector('.gf-hearts')).opacity), lifted: q.told.some((k) => k.what === 'lifts him to it'), won: q.told.some((k) => k.what === 'won'), told: q.told.map((k) => `${k.t.toFixed(1)} ${k.what}`) }; });
const shot = async (name) => page.screenshot({ path: path.join(out, `${how}${pad ? '-pad' : ''}${small ? '-small' : ''}-${String(n++).padStart(2, '0')}-${name}.jpg`), type: 'jpeg', quality: 85 });
// (a button of the pad: a finger on its middle, so long)
const press = async (name, ms) => { const b = await page.evaluate((q) => { const e = [...document.querySelectorAll('div,span')].filter((k) => k.textContent.trim().toLowerCase() === q && k.getBoundingClientRect().width > 0).sort((a, z) => z.getBoundingClientRect().width - a.getBoundingClientRect().width)[0], r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, name); f.x = b.x; f.y = b.y; await send('touchStart'); await wait(ms); await up(); };
const tap = async () => { if (pad) { await press('punch', 60); await wait(60); return; } await down(); await wait(45); await up(); await wait(60); }, hop = async (hold = 90) => { if (pad) return press('jump', hold + 60); await down(); await move(0, -80); await wait(hold); await up(); };
const till = async (ok, most = 6000) => { for (const t = Date.now(); Date.now() - t < most;) { const s = await st(); if (ok(s)) return s; await wait(25); } return st(); };
/** walks to x: thumb over, eyes on him, off */
const go = async (x, most = 4000) => { let s = await st(); if (Math.abs(s.x - x) < 12) return s; const d = Math.sign(x - s.x); await down(); await move(60 * d, 0); for (const t = Date.now(); Date.now() - t < most;) { s = await st(); if ((s.x - x) * d > -14) break; await wait(8); } await up(); await wait(90); return st(); };
const face = async (d) => { await down(); await move(30 * d, 0, 2); await wait(20); await up(); await wait(40); };
const knock = async () => { await go(402); await face(-1); await tap(); };
const say = async (what) => { const s = await st(); console.log(what.padEnd(20), s.t.toFixed(1), 's, x', Math.round(s.x), 'down', Math.round(s.y - 1250), 'hp', s.hp, s.part, 'cracks', s.cracks, 'floor', s.whole.map(Number).join(''), 'broken', s.broken.map(Number).join(''), 'hearts shown', s.shown.toFixed(1)); return s; };
await wait(600); await shot('start'); await say('start');
await hop(); await wait(500); await shot('print'); await go(620); await till((s) => s.copied >= 1); await shot('it-hops'); await tap(); await go(700); await till((s) => s.awake); await wait(150); await shot('rune-wakes'); await say('the rune wakes');
await knock(); await shot('knock'); await go(560); await till((s) => s.part === 'one'); await wait(700); await shot('first-wave'); await till((s) => s.wave === null && s.hearts); await wait(900); await shot('hearts-come'); await say('hearts');
if (dies === 'dies') {
  for (let k = 0; k < 14; k++) { const s = await st(); if (s.hp <= 1 && !s.limp) break; await knock(); await till((q) => !q.due && !q.limp, 4000); }
  await say('one heart left');
  // (every third hit running costs nothing: on, till the last heart goes)
  for (let k = 0; k < 6; k++) { await knock(); if ((await till((q) => q.hp === 5 || (!q.due && !q.limp), 5000)).hp === 5) break; }
  await wait(1800); await ready(); await shot('back'); const s = await say('back again');
  console.log(s.hp === 5 && s.part === 'one' && s.awake ? 'COMES BACK TO THE SAME ROUND: yes' : 'COMES BACK TO THE SAME ROUND: NO');
}
await knock(); await go(640); await till((s) => s.cracks === 1); await wait(1300); await shot('on-the-slab');
if (set === 'normal') { await till((s) => s.slab === 'gone'); await wait(200); await shot('slab-goes'); await say('slab gone'); await till((s) => s.wave === null); await knock(); await go(600); await till((s) => s.cracks === 2 && s.wave > 535); await hop(); await shot('over-the-wave'); await wait(500); await go(720); await till((s) => !s.due); await say('two cracks'); }
await till((s) => s.wave === null); await knock(); await go(560); await till((s) => s.part !== 'one'); await wait(350); await shot('ring-falls');
let s = await till((q) => q.part === 'two', 6000); await wait(500); await shot('round-two'); await say('round two');
const mid = (i) => s.row.x + (i + 0.5) * s.row.w;
if (pad) await hop(200); else { await down(); await move(-60, 0); await move(0, -80); await wait(450); await up(); } await till((q) => q.g); await wait(300); await shot('first-hop'); await till((q) => q.whole.includes(false)); await wait(250); await shot('rides-it-down'); await wait(2300); await shot('elbow'); s = await say('first hole');
for (let k = 0; k < 14; k++) {
  s = await st(); if (s.part === 'after') break;
  if (s.y < 1310) { await go(mid(s.whole.indexOf(false))); await till((q) => q.y > 1500, 1500); continue; }
  const want = (set === 'easy' ? [0, 4] : [0, 2, 4]).filter((i) => !s.broken[i]), lit = (i) => [i - 1, i, i + 1].some((q) => s.whole[q] === false), to = want.filter(lit).sort((a, z) => Math.abs(mid(a) - s.x) - Math.abs(mid(z) - s.x))[0];
  if (wall && !s.broken[0]) { await go(380, 1500); await face(-1); await tap(); await go(mid(2)); await wait(400); await shot(`from-the-wall-${k}`); await till((q) => !q.due); await shot(`it-came-${k}`); }
  else if (to !== undefined) { await go(mid(to)); await tap(); await go(mid(to === 4 ? 3 : to + 1) + (to === 4 ? -20 : 24)); await wait(400); if (k < 2) await shot('knock-below'); await till((q) => !q.due); if (k < 2) await shot('it-reaches-in'); }
  else { const i = want[0] ? want[0] - 1 : 1; await go(mid(i)); await hop(); await wait(450); await go(mid(i + 1) + 30); await till((q) => !q.whole[i]); await wait(700); await shot('second-hole'); }
}
await wait(350); await shot('he-laughs'); await say('all lit'); await wait(1900); await shot('lifts-him-out'); s = await till((q) => q.part === 'three', 8000); await wait(300); await shot('round-three'); await say('round three');
// ROUND THREE: by the stairs on his side, straight up, from under the next one; the road over the top; still in the middle till it is said
const X = (x) => 370 + x, high = async () => { let q = await st(); const side = q.x < 590 ? (v) => X(440 - v) : X; for (let k = 0; k < 14; k++) { q = await st(); const lift = 1250 - q.y; if (lift > 240) return true; if (!q.g) { await wait(40); continue; } await go(side(lift < 50 ? 354 : lift < 130 ? 337 : 298), 2500); await hop(260); await till((z) => z.g, 1500); } return false; };
if (dies === 'dies3') { // (he knocks on the left one and stands there till his hearts are gone; every third hit costs nothing on the way)
  let low = 5; for (let k = 0; k < 14; k++) { await till((q) => q.g && !q.limp && q.mode === 'ear'); await go(400); await face(-1); await tap(); const q = await till((z) => z.hp < low || z.hp > low, 7000); if (q.hp > low) break; low = q.hp; }
  await wait(1800); await ready(); await shot('back-in-three'); const z = await say('back again');
  console.log(z.hp === 5 && z.part === 'three' ? 'COMES BACK TO ROUND THREE: yes' : 'COMES BACK TO ROUND THREE: NO');
}
const lay = async (q) => { if (q === 1) { if (!(await high())) console.log('NOT UP'); await go(590); await tap(); } else { const z = await st(); if (1250 - z.y > 60) { await go(q ? 800 : 380, 3000); await till((k) => k.g && 1250 - k.y < 40, 2000); } await go(q ? 780 : 400); await face(q ? 1 : -1); await tap(); } };
for (let k = 0; k < 9; k++) {
  s = await st(); if (s.part === 'end') break;
  const set = s.set, astray = lost && set === 2, asks = [[0], [2, 1], astray ? [0, 2, 1] : [2, 1, 0]][set];
  for (const q of asks) await lay(q);
  const z = await st(); if (1250 - z.y > 60) { await go(380, 3000); await till((q) => q.g && 1250 - q.y < 40, 2000); }
  await shot(`laid-${set + 1}`); await go(590);
  if (astray) {
    const w = await till((q) => q.hits > 0 && q.stand, 9000); await wait(900); await shot('stood-wrong'); console.log('stood wrong; lit:', JSON.stringify(w.stand));
    const [x, up] = (await st()).stand, left = x < 220, m = (v) => X(left ? v : 440 - v);
    if (up > 60) { for (const a of up > 100 ? [86, 103] : [86]) { await go(m(a), 2500); await hop(260); await till((q) => q.g, 1500); } } await go(X(x)); await wait(300); await shot('in-the-light');
    await till((q) => q.part === 'end', 9000); await say('from the light'); continue;
  } await wait(1300); await shot(`breath-${set + 1}`); await till((q) => q.mode === 'says', 3000); await wait(450); await shot(`says-${set + 1}`); await till((q) => q.mode !== 'says', 4000); await say(`sentence ${set + 1}`);
}
await wait(1500); await shot('his-itch'); await wait(2200); await shot('the-hollow'); await wait(2100); await shot('his-line'); await till((q) => q.lifted, 9000); await wait(900); await shot('palm-up'); await wait(1600); await shot('what-he-kept'); await till((q) => q.won, 5000); await wait(400); await shot('won'); s = await say('the end');
console.log(s.won ? 'PLAYED THROUGH: yes' : 'PLAYED THROUGH: NO', '| page errors', bad); console.log(s.told.join(', '));
await b.close(); srv.close(); process.exit(s.won && !bad ? 0 : 1);
