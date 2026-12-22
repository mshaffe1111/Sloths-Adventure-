// ENG-SPIRE2 job 1 (a): NO LOOK CHANGE. The same frame drawn on base and on head, frozen, with the same particles on screen (every look the
// pieces are cut for: dust puffs at four ages, sparks, the splash, a feather, the water's mud and clear recolours), and every pixel of the
// game canvas compared. node fxstill.mjs <base url> <head url> <fixture word | stage id> <WxH> <outdir>
// The page is held still: the engine's update is stopped (nothing moves, no time passes in the game), the player stood where the stage
// put him, the particles laid at fixed places with fixed seeds round him, the quality at q0, every clock and random number fixed, and one
// frame drawn; the canvas is read back once (a check only). Run base against base too: that is the floor this measure can see.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [baseUrl, headUrl, which, size = '412x915', outdir = '/tmp'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const toy = !/^\d+-\d+$/.test(which);
fs.mkdirSync(outdir, { recursive: true });

async function grab(url, tag) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  await pg.addInitScript(() => { window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); }); });
  let ready = '';
  pg.on('console', (m) => { if (/^ready /.test(m.text())) ready = m.text(); });
  await pg.goto(url, { timeout: 120000 });
  await pg.waitForTimeout(2500);
  await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
  await pg.goto(toy ? `${url}?fixture=${which}` : `${url}?autostart=1&level=${which}`, { timeout: 180000 });
  await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
  await pg.waitForTimeout(2500);
  const out = await pg.evaluate(async () => {
    const url = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)) ?? '/src/game/engine.ts';
    const { GameEngine } = await import(url);
    const P = GameEngine.prototype, re = P.render;
    let eng = null;
    await new Promise((r) => { P.render = function (...a) { eng = this; P.render = re; r(); return re.apply(this, a); }; });
    // (held still: no update from here on; the time the game shows is fixed)
    P.update = function () {};
    const p = eng.player;
    p.vx = 0; p.vy = 0;
    eng.gameTime = 100;
    eng.particles.length = 0;
    const put = (type, dx, dy, size, u, color = '', seed = 0.3) => eng.emit({ x: p.x + dx, y: p.y + dy, vx: 0, vy: 0, color, size, life: 1 - u, maxLife: 1, type, seed });
    put('puff', -90, 0, 54, 0.1); put('puff', -40, 0, 54, 0.4); put('puff', 40, 0, 46, 0.6); put('puff', 90, 0, 30, 0.85);
    put('flash', -60, -80, 64, 0.1, '#ffd34d'); put('flash', 0, -110, 48, 0.5, '#ffd34d'); put('flash', 60, -80, 40, 0.8, '#ffd34d');
    put('splash', 0, 30, 96, 0.3); put('feather', -30, -40, 5, 0.3, '', 0.7); put('water', 30, -30, 6, 0.3, 'mud'); put('water', 50, -40, 6, 0.5, '');
    // (the picture's quality pinned at q0, as spireprof's SPIREPROF_Q=0)
    if (eng.quality !== 0) { eng.quality = 0; eng.resizeCanvas(); }
    await new Promise((r) => setTimeout(r, 400));
    // (and every clock and every random number the frame reads fixed, so base and head draw the very same frame: the loop is stopped
    //  first, by drawing no more frames of its own)
    P.render = function () {};
    await new Promise((r) => setTimeout(r, 100));
    const fixed = 123456.5;
    performance.now = () => fixed;
    Date.now = () => 1.7e12;
    let seed = 12345;
    Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const cv = eng.canvas ?? document.querySelector('canvas');
    re.apply(eng, []);
    const g = cv.getContext('2d');
    const d = g.getImageData(0, 0, cv.width, cv.height).data;
    let s = '';
    for (let i = 0; i < d.length; i += 0x8000) s += String.fromCharCode.apply(null, d.subarray(i, i + 0x8000));
    return { w: cv.width, h: cv.height, b64: btoa(s), png: cv.toDataURL('image/png'), at: [Math.round(p.x), Math.round(p.y)], n: eng.particles.length };
  });
  fs.writeFileSync(path.join(outdir, `${which}-${size}-${tag}.png`), Buffer.from(out.png.split(',')[1], 'base64'));
  await b.close();
  return { ...out, px: Buffer.from(out.b64, 'base64'), ready };
}
const A = await grab(baseUrl, 'base');
const B = await grab(headUrl, 'head');
if (A.w !== B.w || A.h !== B.h) { console.log(`FXSTILL ${which} ${size}: sizes differ ${A.w}x${A.h} vs ${B.w}x${B.h}`); process.exit(1); }
// (where the differences over 8/255 lie: their count and box, and a picture of them, white where over 8)
let big = 0; const bb = [1e9, 1e9, -1, -1];
const diffPng = new Uint8Array(A.w * A.h);
for (let i = 0; i < A.px.length; i += 4) {
  let m = 0;
  for (let k = 0; k < 4; k++) m = Math.max(m, Math.abs(A.px[i + k] - B.px[i + k]));
  if (m > 8) { big++; const q = i / 4, x = q % A.w, y = Math.floor(q / A.w); diffPng[q] = 255; bb[0] = Math.min(bb[0], x); bb[1] = Math.min(bb[1], y); bb[2] = Math.max(bb[2], x); bb[3] = Math.max(bb[3], y); }
}
fs.writeFileSync(path.join(outdir, `${which}-${size}-diff8.pgm`), Buffer.concat([Buffer.from(`P5 ${A.w} ${A.h} 255\n`), Buffer.from(diffPng)]));
console.log(`FXSTILL ${which} ${size}: over 8/255: ${big} px${big ? ` in box ${bb.join(',')}` : ''}`);
let worst = 0, over = 0, any = 0; const box = [1e9, 1e9, -1, -1];
for (let i = 0; i < A.px.length; i += 4) {
  let m = 0;
  for (let k = 0; k < 4; k++) m = Math.max(m, Math.abs(A.px[i + k] - B.px[i + k]));
  if (m) { any++; const q = i / 4, x = q % A.w, y = Math.floor(q / A.w); box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); }
  if (m > 1) over++;
  worst = Math.max(worst, m);
}
console.log(`FXSTILL ${which} ${size}: hero at ${A.at} / ${B.at}, particles ${A.n} / ${B.n}; ${A.w}x${A.h} px: differing ${any}, over 1/255 ${over}, worst ${worst}/255${any ? `, in box ${box.join(',')}` : ''}`);
console.log(`  base ${A.ready}\n  head ${B.ready}`);
