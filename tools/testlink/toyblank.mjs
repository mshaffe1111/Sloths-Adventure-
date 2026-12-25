/** WHAT A TOY'S PAGE ASKED FOR AND DID NOT GET (ENG-W6BASKET, 12-25; the lead: "the toy build must end RED"). A toy's build swaps every picture that is not on its list
 *  (TOY_KEEPS, TOY_PAINTED in vite.testlink.config.ts) for one clear pixel. The loader then says "in", and what the picture shows is simply not there: 8-9's three little ones went
 *  out invisible on 88ba470cb, and every play had been on the dev server, which swaps nothing.
 *  This opens the BUILT page, upright and sideways, on a finger, walks him through all of it, and writes down every swapped picture the page took up, and which of them it drew.
 *  One that is not in toyblank.json is a FAIL with its name: put it on the toy's list, or, if it is gray on purpose, in toyblank.json with why.
 *    node tools/testlink/toyblank.mjs <the built folder> <toy> [--list]      (build.py --toy runs it by itself; --list prints all of them and fails on none) */
import { createRequire } from 'node:module'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

/** the names in `asked` that no list says are gray on purpose */
export const unlisted = (asked, list, toy) => { const on = new Set([...Object.values(list.every ?? {}).flat(), ...Object.values(list.toys?.[toy] ?? {}).flat()]); return asked.filter((q) => !on.has(q.f)); };

/** in the page, before its own scripts: every way a picture gets into it */
function watch() {
  const got = (window.__blank = { asked: {}, drawn: {} }), name = (u) => { const m = /^data:image\/png;f=([^;]+);/.exec(String(u ?? '')); return m && decodeURIComponent(m[1]); }, ask = (u) => { const f = name(u); if (f) got.asked[f] = 1; };
  const S = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(HTMLImageElement.prototype, 'src', { ...S, set(u) { ask(u); S.set.call(this, u); } });
  const A = Element.prototype.setAttribute; Element.prototype.setAttribute = function (k, v) { if (k === 'src' || k === 'href') ask(v); return A.call(this, k, v); };
  const F = window.fetch; window.fetch = function (u, ...z) { ask(u?.url ?? u); return F.call(this, u, ...z); };
  for (const C of [CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D].filter(Boolean)) { const D = C.prototype.drawImage; C.prototype.drawImage = function (i, ...z) { const f = i instanceof HTMLImageElement && i.src.startsWith('data:image/png;f=') && name(i.src); if (f) got.drawn[f] = 1; return D.call(this, i, ...z); }; }
}

/** a built page, served from its folder on a port of its own */
export async function serve(folder) {
  const dist = path.resolve(folder);
  const KIND = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json' };
  const srv = http.createServer((q, r) => { let f = path.join(dist, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e || !f.startsWith(dist + path.sep)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': KIND[path.extname(f)] ?? 'application/octet-stream' }); r.end(d); }); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); return { srv, url: `http://127.0.0.1:${srv.address().port}/index.html` };
}

export async function askedFor(dist, { log = () => {} } = {}) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const { srv, url } = await serve(dist), b = await chromium.launch(), asked = new Set(), drawn = new Set(), faults = []; let walked = 0;
  try { for (const [w, h] of [[390, 844], [844, 390]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), p = await c.newPage(); p.on('pageerror', (e) => faults.push(e.message.slice(0, 160))); await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort()); await p.addInitScript(watch);
    await p.goto(url, { timeout: 60000 }); const on = await p.waitForFunction(() => window.__toy?.engine?.()?.currentStage, null, { timeout: 45000 }).then(() => true, () => false); await p.waitForTimeout(on ? 3000 : 6000);
    if (on) { const width = await p.evaluate(() => { const S = window.__toy.engine().currentStage; return Math.max(S.width ?? 0, ...S.platforms.map((q) => q.x + q.width)); });
      // (put down on the ground every 300 px, and a tap at each place: what only shows near him, or on his word, is asked for too)
      for (let x = 60; x < width; x += 300) { await p.evaluate((X) => { const e = window.__toy.engine(), at = e?.currentStage?.platforms.filter((q) => X > q.x + 8 && X < q.x + q.width - 8 && !q.broken).sort((m, n) => n.width - m.width)[0]; if (at) Object.assign(e.player, { x: X, y: at.y, vx: 0, vy: 0 }); }, x); walked++; await p.touchscreen.tap(w * 0.78, h * 0.72); await p.waitForTimeout(260); } }
    const got = await p.evaluate(() => { for (const m of document.documentElement.outerHTML.matchAll(/data:image\/png;f=([^;]+);/g)) window.__blank.asked[decodeURIComponent(m[1])] = 1; return { asked: Object.keys(window.__blank.asked), drawn: Object.keys(window.__blank.drawn) }; });
    got.asked.forEach((f) => asked.add(f)); got.drawn.forEach((f) => { asked.add(f); drawn.add(f); }); log(`${w} x ${h}: ${on ? 'the toy ran' : 'NO ENGINE on the page'}, ${got.asked.length} asked for, ${got.drawn.length} drawn`); if (!on) faults.push(`no engine on the page at ${w} x ${h}`); await c.close();
  } } finally { await b.close(); srv.close(); }
  return { asked: [...asked].sort().map((f) => ({ f, drawn: drawn.has(f) })), faults, walked };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [dist, toy] = process.argv.slice(2), list = JSON.parse(fs.readFileSync(new URL('./toyblank.json', import.meta.url), 'utf8')), { asked, faults } = await askedFor(path.resolve(dist), { log: (s) => console.log(`toy ${toy}: ${s}`) });
  if (process.argv.includes('--list')) { for (const q of asked) console.log(`${q.drawn ? 'DRAWN' : 'asked'} ${q.f}`); process.exit(0); }
  const bad = unlisted(asked, list, toy); for (const f of faults) console.log(`toy ${toy}: FAIL: ${f}`);
  for (const q of bad) console.log(`toy ${toy}: FAIL: src/assets/${q.f} is ${q.drawn ? 'DRAWN' : 'asked for'} and was swapped for a clear pixel: nobody sees it. Put it on TOY_PAINTED.${toy} (vite.testlink.config.ts), or in toyblank.json if it is gray on purpose`);
  if (!bad.length && !faults.length) console.log(`toy ${toy}: every picture the page asks for is there, or gray on purpose (${asked.length})`); process.exit(bad.length || faults.length ? 1 : 0);
}
