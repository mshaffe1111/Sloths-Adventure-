/**
 * NO PICTURE VANISHES FROM A TOY'S PAGE (ENG-SWIM; W8-PITCH-2 and the lead, 12-24: 8-6's painted leaf was one empty pixel on the page, and nothing said so). A toy's page leaves out every picture that is not on
 * its list (vite.testlink.config.ts TOY_KEEPS, TOY_PAINTED): an empty pixel stands for each, with the picture's name on it. This opens the built page, goes through every entry of its switch, both ways up, and
 * fails with the name of every such pixel the toy draws on its screen: put it on the list, or don't draw it.
 *   node tools/testlink/blanks.mjs tools/testlink/dist-toy-w86        (build.py --toy runs it after each build)
 * A toy longer than a few seconds has a tour of its own, tours/<toy>.mjs: it plays each entry to its end, and what is drawn there counts too. A tour that does not get there fails the page.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright'), dir = path.resolve(process.argv[2] ?? ''), SECS = 7;
if (!fs.existsSync(path.join(dir, 'index.html'))) { console.log(`blanks: no page in ${dir}`); process.exit(1); }
const KIND = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(dir) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIND[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const TOUR = path.join(path.dirname(new URL(import.meta.url).pathname), 'tours', `${path.basename(dir).replace(/^dist-toy-/, '')}.mjs`), tour = fs.existsSync(TOUR) ? (await import(TOUR)).tour : null, lost = [];
const url = `http://127.0.0.1:${server.address().port}/index.html`, found = new Map(), b = await chromium.launch();
await Promise.all([[390, 844], [844, 390]].map(async ([width, height]) => {
  const c = await b.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
  await c.addInitScript(() => {
    // (an empty pixel drawn: on the screen, or into another canvas, which is empty then too)
    const got = (window.__blanks = {}), di = CanvasRenderingContext2D.prototype.drawImage, name = (im) => (im instanceof HTMLImageElement && im.src.startsWith('data:image/png') && im.src.includes('#') ? im.src.slice(im.src.indexOf('#') + 1) : null);
    CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) { const n = name(im); if (n) (got[n] ??= { screen: 0, other: 0 })[this.canvas.isConnected ? 'screen' : 'other']++; return di.call(this, im, ...a); };
  });
  const p = await c.newPage(); await p.goto(url); await p.waitForFunction(() => window.__toy?.engine?.()?.pieces?.length || window.__toy?.engine?.(), null, { timeout: 60000 });
  const names = async () => { await p.getByRole('button', { name: 'Switch' }).click(); const all = await p.locator('.ft-pick > button').allTextContents(); await p.getByRole('button', { name: 'Switch' }).click(); return all; };
  for (const way of (await names().catch(() => [''])).concat([]).filter((w, i, all) => all.indexOf(w) === i)) {
    if (way) { await p.getByRole('button', { name: 'Switch' }).click(); await p.locator('.ft-pick > button', { hasText: way }).first().click(); }
    await p.evaluate(() => { for (const k of Object.keys(window.__blanks)) delete window.__blanks[k]; });
    // (a thumb that presses and lets go: whatever the toy shows as he moves is drawn too)
    const cdp = await c.newCDPSession(p); for (let t = 0; t < SECS * 2; t++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: width * 0.3, y: height * 0.75 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: width * 0.3 + 60, y: height * 0.75 }] }); await p.waitForTimeout(300); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(200); }
    if (tour) await tour(p).then((said) => console.log(`blanks: tour, ${width}x${height}, ${way || 'the page'}: ${said}`), (e) => lost.push(`${width}x${height}, ${way}: ${String(e.message).slice(0, 300)}`));
    for (const [n, k] of Object.entries(await p.evaluate(() => window.__blanks))) { const was = found.get(n) ?? { screen: 0, other: 0, ways: new Set() }; was.screen += k.screen; was.other += k.other; was.ways.add(way); found.set(n, was); }
  }
  await c.close();
}));
await b.close(); server.close();
const bad = [...found].filter(([, k]) => k.screen), quiet = [...found].filter(([, k]) => !k.screen);
if (quiet.length) console.log(`blanks: drawn into other canvases only, ${quiet.length}: ${quiet.map(([n]) => n).slice(0, 12).join(', ')}`);
if (bad.length) { console.log(`blanks: FAIL: ${bad.length} pictures are drawn on the page and are not in it (TOY_PAINTED in vite.testlink.config.ts):`); for (const [n, k] of bad) console.log(`  ${n}   (${[...k.ways].join('; ')})`); process.exit(1); }
if (lost.length) { console.log(`blanks: FAIL: a tour did not get to its end:\n  ${lost.join('\n  ')}`); process.exit(1); }
console.log('blanks: PASS: every picture the page draws is in it');
