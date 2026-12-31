/** ANY LEVEL OF THE REAL GAME ON THE BUILT PAGE, for the touch hands (ENG-W6BASKET, 12-30; teaplay.mjs, guardplay.mjs real=<folder>): from the title, by its own Play button, through whatever stands before it, on a save that has
 *  come that far. RECORD=1 BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <folder> makes the folder. Four faults of 5-10 showed only here, none of them on the toy's page. */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
/** the game's built folder, served under the name it is built for */
export async function serveGame(folder) {
  const dist = path.resolve(folder), BASE = '/Sloths-Adventure-/', KIND = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', json: 'application/json', woff2: 'font/woff2', svg: 'image/svg+xml', webm: 'video/webm' };
  const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(BASE, '/').replace(/\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': KIND[f.split('.').pop()] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); return { srv, url: `http://127.0.0.1:${srv.address().port}${BASE}` };
}
/** page `p` stands in level `id`, a guardian's; `window.__toy.engine()` is its engine, as on a toy's page; `window.__said` every word of Dot's that stood on the screen, and how long (ms). `still(name)`: a picture of each thing before it */
export async function openLevel(p, url, id, setting, still = async () => {}) {
  await p.route(/\/(sw|registerSW)[^/]*\.js/, (r) => r.abort());
  await p.addInitScript(([set, W, M]) => { const L = localStorage, done = (x) => L.setItem(`sloth_lvl_${x}`, JSON.stringify({ completed: true, stars: 3, highScore: 3000, bestTime: 130 })); L.setItem('sloth_howto_seen', '1'); L.setItem('sloth_coach_done', '1'); L.setItem('sloth_difficulty', set); for (let w = 1; w <= W; w++) { for (let m = 1; m <= (w < W ? 10 : M - 1); m++) done(`${w}-${m}`); L.setItem(`sloth_story_w${w}`, '1'); } if (W > 4) for (const x of ['4-D', '5-M']) done(x);
    window.__toy = { engine: () => { const c = document.querySelector('canvas'), k = c && Object.keys(c).find((q) => q.startsWith('__reactFiber')); for (let f = k && c[k]; f; f = f.return) for (let h = f.memoizedState; h && typeof h === 'object' && 'next' in h; h = h.next) { const e = h.memoizedState?.current; if (e?.currentStage && e.callbacks) return e; } return null; } };
    window.__said = []; setInterval(() => { const z = document.querySelector('.dg-bub .dg-bub-body'), q = z && getComputedStyle(z.closest('.dg-bub')).opacity > 0.5 && z.closest('.dg-root').dataset.off !== '1' && z.innerText.replace(/\s+/g, ' ').trim(); const S = window.__said, l = S.at(-1); if (q && l?.on && l.q === q) l.ms += 100; else { if (l) l.on = false; if (q) S.push({ q, ms: 100, on: true }); } }, 100);
  }, [setting, ...id.split('-').map(Number)]);
  await p.goto(`${url}?nextfiles=0&layout=0`, { timeout: 120000 }); await p.waitForSelector('.ttl-play', { timeout: 60000 }); await p.waitForTimeout(2500); await still('title'); await p.locator('.ttl-play').tap(); let was = ''; const { width, height } = p.viewportSize();
  for (let i = 0; i < 160; i++) {
    await p.waitForTimeout(700); const at = await p.evaluate(() => { const e = window.__toy.engine(); return e && e.currentStage.guardian && e.gameTime > 0.2 ? e.currentStage.config.id : null; }); if (at === id) return true; if (at) throw new Error(`he stands in ${at}`);
    const t = (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 60); if (t !== was) { was = t; await p.waitForTimeout(900); await still('before'); continue; }
    const go = p.locator('[data-start="true"]:visible, button:has-text("Start"):visible, button:has-text("Play"):visible, button:has-text("Continue"):visible, button:has-text("Next"):visible').first(); if (await go.count()) await go.tap({ timeout: 700 }).catch(() => {}); else await p.touchscreen.tap(width / 2, height * 0.6);
  }
  throw new Error('he never stood in it');
}
