/**
 * WORLD 9'S FIRE ON THE BUILT PAGE, BY ONE FINGER (ENG-W9FIRE): node tools/testlink/fireplay.mjs <toy> <out dir> [who=late,child,never,matt,stubborn] [style=quick,slow,swipe] [ways=upright,sideways] [easy] [way=<its switch's name>] [stills=<every s>] [secs=<most s>] [sharp: stills twice as fine] [times=<n>: each play so often] [log: when each piece did what]
 * The page is build.py --toy <toy>. Real touches go through the browser; the thumb (tools/difficulty/fireHands.ts) looks at the running game and says what it wants; nothing in the game is set. It prints how each play ended, its
 * seconds, hearts, the longest the finger lay still or off (s) and any page error, and exits 1 if one did not get there.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const need = createRequire(import.meta.url), { chromium } = need('playwright'), esbuild = need('esbuild');
const here = path.dirname(fileURLToPath(import.meta.url)), [toy, out] = process.argv.slice(2), arg = (k, d) => process.argv.find((q) => q.startsWith(`${k}=`))?.slice(k.length + 1) ?? d;
const dist = path.join(here, `dist-toy-${toy}`), easy = process.argv.includes('easy'), every = Number(arg('stills', '0')), most = Number(arg('secs', '110')), way = arg('way', '');
fs.mkdirSync(out, { recursive: true });
const hand = (await esbuild.build({ stdin: { contents: `import * as h from './fireHands.ts'; window.__hands = h;`, resolveDir: path.join(here, '../difficulty'), loader: 'ts' }, bundle: true, write: false, format: 'iife', platform: 'browser', target: 'es2022', logLevel: 'error' })).outputFiles[0].text;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });

/** the largest black area that hangs together in a picture (px): a square of ground that is not there is pure black, and the darkest night of 9-4 is not (the lead saw one once, 12-28). Read in a page of its own */
const eye = await (await browser.newContext()).newPage();
const black = (shot) => eye.evaluate(async (s) => { const im = await createImageBitmap(await (await fetch(`data:image/jpeg;base64,${s}`)).blob()), c = new OffscreenCanvas(im.width, im.height).getContext('2d'), G = 6; c.drawImage(im, 0, 0); const d = c.getImageData(0, 0, im.width, im.height).data, w = Math.floor(im.width / G), h = Math.floor(im.height / G), on = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * G * im.width + x * G) * 4; on[y * w + x] = d[o] < 4 && d[o + 1] < 4 && d[o + 2] < 4 ? 1 : 0; }
  let most = 0; for (let i = 0; i < on.length; i++) if (on[i]) { let n = 0; const q = [i]; on[i] = 0; while (q.length) { const k = q.pop(), x = k % w; n++; for (const [j, ok] of [[k - 1, x > 0], [k + 1, x < w - 1], [k - w, k >= w], [k + w, k < on.length - w]]) if (ok && on[j]) { on[j] = 0; q.push(j); } } most = Math.max(most, n); } return most * G * G; }, shot.toString('base64')).catch(() => 0);

/** in the page: after each step of the game the thumb says its pad, and this makes it one finger */
const play = ([who, style]) => {
  let taps = 0; const long = () => (style === 'slow' ? 0.12 + ((taps++ * 37) % 81) / 1000 : 0.07); // (how his thumb asks for over or under: tools/difficulty/glassHand.ts)
  const e = window.__toy.engine(), W = innerWidth, H = innerHeight, pad0 = window.__hands.handFor(who), f = { on: false, x: 0, y: 0, way: '', until: 0, up: 0 }, home = { x: W * 0.3, y: H * 0.7 }, _ = (window.__f = f), R = window.__run = { t0: e.gameTime, still: 0, most: 0, at: 0, hearts: e.player.hp, log: [] };
  const send = (type) => { if (type !== 'touchEnd') { f.moved = true; } window.__finger(type, Math.round(f.x), Math.round(f.y)); };
  // (now and then the browser swallows the last move of a finger put down and slid at once: then the page's thumb is not where this one is. What the page has seen is looked at, and the move sent again)
  let seen = null, off = 0;
  for (const n of ['touchstart', 'touchmove']) addEventListener(n, (v) => { if (f.two) return; seen = { x: v.changedTouches[0].clientX, y: v.changedTouches[0].clientY }; }, { capture: true, passive: true });
  const check = (dt) => { if (f.moved) off = 0; /* (its last move is still on its way to the page) */ off = f.on && !f.moved && seen && Math.hypot(seen.x - f.x, seen.y - f.y) > 4 ? off + dt : 0; if (off > 0.12) { off = 0; R.again = (R.again ?? 0) + 1; (R.whichs ??= []).push(`${Math.round(f.x - seen.x)},${Math.round(f.y - seen.y)} px ${f.way ? 'steering' : f.pull ? 'in a pull' : f.lift ? 'after a stroke' : 'lying'}`); window.__finger('touchMove', Math.round(f.x) - 1, Math.round(f.y)); window.__finger('touchMove', Math.round(f.x), Math.round(f.y)); } };
  const down = () => { f.on = true; f.x = home.x; f.y = home.y; send('touchStart'); }, up = () => { if (f.on) { f.on = false; send('touchEnd'); } f.way = ''; };
  const slide = (dx, dy) => { for (let i = 0; i < 2; i++) { f.x += dx / 2; f.y += dy / 2; send('touchMove'); } };
  const act = (pad) => {
    const t = e.gameTime, way = pad.down ? 'down' : pad.left ? 'left' : pad.right ? 'right' : '';
    // (a tap: down, and up again a moment later)
    if (f.lift && t >= f.lift) { f.lift = 0; up(); }
    if (f.lift) return;
    // (on a lamp road down is a pull, never a held thumb: 28 px and off, slow 40 px in 0.2 s and off, or 34 px by the thumb that runs him, which goes on; glassHand.ts)
    if (f.pull) { slide(0, f.pull.shift()); if (!f.pull.length) { f.pull = null; if (style !== 'swipe' || !f.way) f.lift = t + 0.02; } return; }
    if (pad.down && e.input.pulls && !f.back) { if (f.pulled) return; f.pulled = true; R.pulls = (R.pulls ?? 0) + 1; if (style !== 'swipe') { up(); f.on = true; f.x = W * 0.75; f.y = home.y; send('touchStart'); f.pull = style === 'slow' ? [7, 7, 7, 7, 6, 6] : [10, 10, 8]; } else { if (!f.on) down(); f.pull = [12, 12, 10]; } return; }
    if (!pad.down) f.pulled = false;
    // (a thumb that never lets go of right: the other one taps)
    if (who === 'stubborn') { if (!pad.right) { up(); return; } if (!f.on) { down(); slide(60, 0); f.way = 'right'; } if (f.two && t >= f.two) { f.two = 0; window.__finger('touchEnd', Math.round(W * 0.78), Math.round(f.y), 2); } else if (pad.punch && !f.two) { f.two = t + long(); window.__finger('touchStart', Math.round(W * 0.78), Math.round(f.y), 2); } return; }
    if (pad.punch && style === 'swipe' && e.pieces.some((q) => q.kind === 'emberBranch')) { if (!f.on) down(); const dy = e.player.hanging ? -48 : 48; slide(0, dy / 2); slide(0, dy / 2); return; }
    if (pad.punch) { up(); f.next = t + 0.07; return; }
    if (f.next) { if (t < f.next) return; f.next = 0; down(); f.lift = t + long(); return; }
    // (a jump: a flick up. A flick thumb lifts after 0.1 to 0.25 s; one that steers slides up and down again)
    if (pad.press) { if (!f.on) down(); slide(0, -58); if (f.way === 'left' || f.way === 'right') { f.back = t + 0.14; } else f.lift = t + 0.16; return; }
    if (f.back && t >= f.back) { f.back = 0; if (f.on) slide(0, 58); }
    if (way === f.way) return;
    if (!way) { up(); return; }
    if (way === 'down' || f.way === 'down') up();
    if (!f.on) down();
    if (way === 'down') slide(0, 66); else { if (f.x < 60 || f.x > W * 0.8) { up(); down(); } slide(way === 'left' ? -60 : 60, 0); }
    f.way = way;
  };
  const was = e.update.bind(e);
  e.update = (dt) => {
    was(dt);
    const t = e.gameTime; f.moved = false;
    try { const pad = pad0(e); act(pad); check(dt); } catch (q) { window.__cry = String(q?.stack ?? q).slice(0, 500); e.update = was; }
    // (still: nothing the thumb does changes: it lies as it lay, or is off)
    if (f.moved || !f.on !== !f.wasOn) R.still = 0; else R.still += dt;
    f.wasOn = f.on;
    // (the slow coal out of the picture, in seconds)
    const C = e.pieces.find((q) => q.kind === 'tapCoal'), v = e.camera;
    for (const c of C?.runs ?? []) if (!['wait', 'lit', 'lamp'].includes(c.phase) && (c.x < v.x || c.x > v.x + v.viewportWidth || c.y < v.y || c.y > v.y + v.viewportHeight)) { R.out = (R.out ?? 0) + dt; (R.outs ??= new Set()).add(`${c.phase} after ${c.taps} taps`); }
    if (e.player.hp < (R.hp ?? R.hearts)) { // (and how long what had him was in the picture: since it glowed, since it came out; and what he was doing)
      const p = e.player, log = e.pieces.flatMap((q) => q.fires?.log ?? []).sort((a, b) => a.t - b.t), i = log.findLastIndex((q) => q.what === 'touch'), k = i < 0 ? null : log[i], b = k && ['glow', 'out'].map((w) => log.slice(0, i).findLast((q) => q.what === w && q.kind === k.kind)?.t);
      R.log.push(`${(e.gameTime - R.t0).toFixed(0)} s at x ${Math.round(p.x)}${k ? ` (a ${k.kind} one, ${b.map((t) => (t === undefined ? '?' : (k.t - t).toFixed(1))).join(' s after its glow, ')} s after it came out; he was ${p.grounded ? p.ducking ? 'ducking' : 'standing' : 'in the air'}; before it: ${log.slice(Math.max(0, i - 7), i).map((q) => `${q.what} ${q.kind} -${(k.t - q.t).toFixed(1)}`).join(', ')})` : ''}`);
    } R.hp = e.player.hp;
    if (R.still > R.most) { R.most = R.still; R.at = e.player.x; }
  };
};
let bad = 0;
const jobs = arg('who', 'late,child,never').split(',').flatMap((who) => Array(Number(arg('times', '1'))).fill(who)).flatMap((who) => arg('ways', 'upright,sideways').split(',').map((w) => [who, w]));
await Promise.all(jobs.map(async ([who, name]) => {
  const [width, height] = name === 'upright' ? [390, 844] : [844, 390], ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: process.argv.includes('sharp') ? 2 : 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
  const on = new Map(); await page.exposeFunction('__finger', (type, x, y, id = 1) => { if (type === 'touchEnd') on.delete(id); else on.set(id, { x, y, id }); return cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? (on.size ? [{ x, y, id }] : []) : [...on.values()] }).catch(() => {}); }); // (with another finger down a touchEnd names the one that lifts)
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  if (easy || way) { await page.tap('.ft-chip'); if (way) await page.locator('.ft-pick > button', { hasText: way }).tap(); if (easy) { if (way) await page.tap('.ft-chip'); await page.locator('.ft-row button').first().tap(); } await page.waitForTimeout(300); await page.waitForFunction(() => window.__toy.engine().player.grounded); }
  await page.addScriptTag({ content: hand });
  await page.evaluate(play, [who, arg('style', 'quick')]);
  const t0 = Date.now(); let k = 0, end = null, blackWas = Infinity;
  while (Date.now() - t0 < most * 1000) {
    const q = await page.evaluate(() => { const e = window.__toy.engine(), R = window.__run; return { won: window.__hands.won(e) || !!document.querySelector('.ft-again'), t: e.gameTime - R.t0, x: Math.round(e.player.x), hp: e.player.hp, h0: R.hearts, most: R.most, at: Math.round(R.at), vw: Math.round(e.camera.viewportWidth), out: R.out ?? 0, pulls: R.pulls ?? 0, again: R.again ?? 0, whichs: Object.entries((R.whichs ?? []).reduce((m, q) => ((m[q] = (m[q] ?? 0) + 1), m), {})).map(([k, n]) => `${n} x ${k}`).join('; '), lost: R.log.join(', '), outs: [...(R.outs ?? [])].join(', '), cry: window.__cry }; });
    if (q.cry) errors.push(q.cry);
    end = q;
    if (q.won || q.cry) break;
    if (every && Date.now() - t0 > k * every * 1000) { if (process.argv.includes('view')) console.log(`${who} ${name} still ${k}: t ${q.t.toFixed(1)} x ${q.x} view ${q.vw}`); const file = path.join(out, `${who}-${name}-${String(k).padStart(2, '0')}.jpg`), shot = await page.screenshot({ path: file, type: 'jpeg', quality: 80 }), b = await black(shot); if (b > 10000 && blackWas <= 10000) { fs.copyFileSync(file, path.join(out, `BLACK-${who}-${name}-${k}.jpg`)); console.log(`${who} ${name}: BLACK, ${Math.round(b)} px at once in still ${k}, at ${q.t.toFixed(1)} s, x ${q.x}, view ${q.vw}: kept`); } blackWas = b; k++; }
    await page.waitForTimeout(every && every < 0.3 ? 20 : 60);
  }
  await page.screenshot({ path: path.join(out, `${who}-${name}-end.jpg`), type: 'jpeg', quality: 85 });
  if (!end.won) { const why = await page.evaluate(() => { const e = window.__toy.engine(), of = (k) => e.pieces.find((q) => q.kind === k), R = of('lampRoad'), H = of('heat'), p = e.player; return JSON.stringify({ p: { x: p.x, y: p.y, vx: p.vx, vy: p.vy, g: p.grounded, duck: p.ducking }, held: { ...e.input.state }, road: R && { t: R.t, stood: R.stood, now: R.now?.i, run: R.now?.r, air: R.fires.list.map((q) => ({ ...q })), last: R.fires.log.slice(-4) }, heat: H?.run, finger: window.__f }); }); fs.writeFileSync(path.join(out, `${who}-${name}-why.json`), why); console.log(why.slice(0, 1500)); }
  if (!end.won || errors.length) bad++;
  if (process.argv.includes('log')) console.log(await page.evaluate(() => { const e = window.__toy.engine(); return e.pieces.filter((q) => Array.isArray(q.log)).map((q) => `${q.kind}: ${q.log.map((k) => `${(k.t - window.__run.t0).toFixed(0)}${k.what}${k.row ?? k.stand ?? ''}${k.k === undefined ? '' : `.${k.k}`}`).join(' ')}`).join('\n'); }));
  console.log(`${who} ${name}${easy ? ' easy' : ''}: ${end.won ? 'WON' : 'NOT WON'} in ${end.t.toFixed(1)} s, x ${end.x}, hearts ${end.h0} -> ${end.hp}, thumb still at most ${end.most.toFixed(1)} s (at x ${end.at}), the slow coal out of the picture ${end.out.toFixed(1)} s${end.outs ? ` (${end.outs})` : ''}${end.lost ? `; a heart at ${end.lost}` : ''}${end.pulls ? `; ${end.pulls} pulls` : ''}${end.again ? `; ${end.again} lost moves sent again (${end.whichs})` : ''}${errors.length ? ` ERRORS ${errors.slice(0, 3).join(' | ')}` : ''}`);
  await ctx.close();
}));
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
