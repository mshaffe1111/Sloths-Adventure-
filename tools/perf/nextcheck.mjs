/**
 * FROM THE TAP TO STANDING IN THE LEVEL, on a slow line (DIRECT-63, 12-24; the lead: "nobody waits on a title card"). The shipping build, walked as a player does: the map, a level picked, Play. The line is slowed in this file's own
 * server, so everything shares it, the offline store (sw.js) too, which a browser's own throttle leaves out.
 *   BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <dist>; node tools/perf/nextcheck.mjs <dist> 7-1 7-5 ... [--read 3] [--kbit 1600] [--rtt 300] [--store on|off] [--shot dir] [--json file]
 *   `7-4>7-5`: the other way in: he plays 7-4 for --play 60 s on the slow line, wins, reads the cleared card for --card 6 s and taps Next. `1-1!`: a new player, nothing saved and the line slow from the first byte: from opening the page to the title, and from Start to standing.
 *   `read`: seconds he looks at the level's card before he taps Play. Each level: a fresh browser, an empty cache; the line is fast till the map stands, then slow.
 * Printed for each: seconds from Play to standing; files and MB asked for before the tap and after it, and by the store meanwhile; what was fetched twice.
 */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { createRequire } from 'node:module'; import { spawnSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i >= 0 ? A.splice(i, 2)[1] : d; };
const read = +opt('read', 3), kbit = +opt('kbit', 1600), rtt = +opt('rtt', 300), store = opt('store', 'on'), shot = opt('shot', ''), json = opt('json', ''), most = +opt('most', 150), play = +opt('play', 60), cardS = +opt('card', 6), dist = path.resolve(A.shift()), ids = A, BASE = '/Sloths-Adventure-/', sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', json: 'application/json', woff2: 'font/woff2', mp3: 'audio/mpeg', webm: 'video/webm', svg: 'image/svg+xml', webmanifest: 'application/manifest+json' };
const files = new Map(); const file = (p) => { if (!files.has(p)) { const raw = fs.existsSync(p) && fs.statSync(p).isFile() ? fs.readFileSync(p) : null, ext = p.split('.').pop(); files.set(p, raw && { raw, gz: /^(js|css|html|json|svg)$/.test(ext) ? zlib.gzipSync(raw) : null, type: MIME[ext] ?? 'application/octet-stream', tag: `"${raw.length}-${zlib.crc32 ? zlib.crc32(raw) : raw.length}"` }); } return files.get(p); };
/** the line: every open answer gets its fair share of it */
let slow = false, log = []; const open = [];
setInterval(() => { let budget = slow ? (kbit * 1000 / 8) * 0.02 : Infinity; for (let turn = 0; open.length && budget > 0; turn++) { const q = open.shift(), n = Math.min(slow ? 1460 : 1 << 20, q.body.length - q.at); q.res.write(q.body.subarray(q.at, q.at + n)); q.at += n; budget -= n; q.row.sent = q.at; if (q.at >= q.body.length) { q.res.end(); q.row.done = performance.now(); } else open.push(q); if (!slow && turn > 4000) break; } }, 20);
const srv = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), rel = decodeURIComponent(u.pathname).replace(BASE, ''), f = file(path.join(dist, rel || 'index.html')), row = { url: rel || 'index.html', at: performance.now(), sw: /sw\.js/.test(req.headers.referer ?? ''), sent: 0, done: 0, code: 200 }; log.push(row);
  if (row.sw) while (!slow) await sleep(50); /* (the store gets nothing on the fast way to the map: how much it caught there was chance, and decided the figures) */ if (slow) await sleep(rtt); if (!f || (store === 'off' && /^(sw|registerSW|workbox)/.test(rel))) { row.code = 404; res.writeHead(404); res.end(); return; }
  const H = { 'content-type': f.type, 'cache-control': 'max-age=600', etag: f.tag, 'access-control-allow-origin': '*' };
  if (req.headers['if-none-match'] === f.tag) { row.code = 304; row.done = performance.now(); res.writeHead(304, H); res.end(); return; }
  const gz = f.gz && /gzip/.test(req.headers['accept-encoding'] ?? ''), body = gz ? f.gz : f.raw; res.writeHead(200, { ...H, 'content-length': body.length, ...(gz ? { 'content-encoding': 'gzip' } : {}) }); row.size = body.length; const q = { res, body, at: 0, row }; req.on('close', () => { const i = open.indexOf(q); if (i >= 0) { open.splice(i, 1); row.cut = true; } }); open.push(q);
}); srv.keepAliveTimeout = 60000; await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
const IDS = JSON.parse(spawnSync('npx', ['tsx', 'tools/perf/clipseed.ts'], { encoding: 'utf8' }).stdout);
const all = []; const mb = (n) => (n / 1e6).toFixed(1);
/** a new player: nothing saved, the line slow from the first byte. The title, Start, the story tapped through as fast as it lets him, and he stands in 1-1 */
async function fresh() {
  log = []; slow = true; const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] }), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage(); await p.addInitScript(() => { addEventListener('sloth-stage-live', () => { window.__live ??= performance.now(); }); });
  const t0 = performance.now(); void p.goto(`http://127.0.0.1:${port}${BASE}`, { timeout: 400000 }).catch(() => {}); await p.waitForSelector('.ttl-play', { timeout: 400000 }); const title = performance.now(), got = () => log.filter((q) => !q.sw).reduce((n, q) => n + q.sent, 0), mbTitle = got(); await p.waitForTimeout(read * 1000); await p.locator('.ttl-play').tap(); const tap = performance.now(); let live = false;
  for (let i = 0; i < 700 && !live; i++) { live = await p.evaluate(() => !!window.__live).catch(() => false); if (live) break; const go = (await p.locator('button:has-text("Big explorer"):visible').count()) ? p.locator('button:has-text("Big explorer"):visible').first() : (await p.locator('[aria-label="Close"]:visible').count()) ? p.locator('[aria-label="Close"]:visible').first() : p.locator('button:has-text("Skip"):visible, [data-start="true"]:visible').first(); if (await go.count()) await go.tap({ timeout: 600 }).catch(() => {}); await p.waitForTimeout(250); }
  const end = performance.now(), sw = log.filter((q) => q.sw).reduce((n, q) => n + q.sent, 0); if (shot) await p.screenshot({ path: path.join(shot, '1-1-new-live.jpg'), type: 'jpeg' });
  console.log(`1-1, a new player: the title after ${((title - t0) / 1000).toFixed(1)} s (${mb(mbTitle)} MB); from Start to standing ${live ? ((end - tap) / 1000).toFixed(1) + ' s' : 'NEVER'} (${mb(got() - mbTitle)} MB more, the store ${mb(sw)} MB)`); all.push({ id: '1-1!', title: (title - t0) / 1000, s: (end - tap) / 1000 }); await b.close();
}
for (const what of ids) { if (what === '1-1!') { await fresh(); continue; }
  const [from, to] = what.includes('>') ? what.split('>') : [null, what], id = from ?? to;
  log = []; slow = false; const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] /* (never ctx.route: it turns the browser's own cache off, and everything looks fetched twice) */ }), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), p = await ctx.newPage();
  await p.addInitScript(({ IDS }) => { const L = localStorage; if (L.getItem('sloth_story_w10')) return; L.setItem('sloth_howto_seen', '1'); L.setItem('sloth_coach_done', '1'); L.setItem('sloth_difficulty', 'normal'); for (let w = 1; w <= 10; w++) { for (let m = 1; m <= 10; m++) L.setItem(`sloth_lvl_${w}-${m}`, JSON.stringify({ completed: true, stars: 3, highScore: 3000, bestTime: 130 })); L.setItem(`sloth_story_w${w}`, '1'); } L.setItem('sloth_finds', JSON.stringify({ v: 1, found: IDS.finds })); L.setItem('sloth_memories', JSON.stringify({ v: 1, seen: IDS.memories }));
    }, { IDS });
  await p.addInitScript(() => { addEventListener('sloth-stage-live', () => { window.__live ??= performance.now(); }); });
  await p.goto(`http://127.0.0.1:${port}${BASE}`, { timeout: 120000 }); await p.waitForTimeout(2500);
  // to the map: whatever button starts or goes on
  for (let i = 0; i < 12 && !(await p.locator('.wm-play').count()); i++) { const btn = p.locator('button:has-text("World Map")').first(); if (await btn.count()) await btn.tap({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(900); }
  if (shot) await p.screenshot({ path: path.join(shot, `${id}-map.jpg`), type: 'jpeg' });
  const world = +id.split('-')[0]; for (let i = 0; i < 12; i++) { const now = await p.locator('.wm-name').getAttribute('aria-label').then((s) => +(/World (\d+)/.exec(s ?? '')?.[1] ?? 0), () => 0); if (!now || now === world) break; await p.locator(now < world ? '[aria-label="Next world"]' : '[aria-label="Previous world"]').tap({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(180); }
  const node = p.locator(`[aria-label^="Stage ${id}:"]`); if (!(await node.count())) { console.log(id, 'NOT ON THE MAP'); await b.close(); continue; }
  slow = !from; let t0 = performance.now(); if (!/\bsel\b/.test((await node.getAttribute('class')) ?? '')) await node.tap(); await p.waitForTimeout(from ? 1200 : read * 1000);
  if (shot) await p.screenshot({ path: path.join(shot, `${id}-picked.jpg`), type: 'jpeg' });
  if (from) { // (the engine by React's own tree: the shipping build has no hook; and the stage is won by the very call the game makes)
    await p.locator('.wm-play').tap(); await p.waitForFunction(() => window.__live, null, { timeout: 90000 }); slow = true; t0 = performance.now(); await p.waitForTimeout(play * 1000);
    const won = await p.evaluate(() => { const c = document.querySelector('canvas'), k = Object.keys(c).find((q) => q.startsWith('__reactFiber')); for (let f = c[k]; f; f = f.return) for (let h = f.memoizedState; h && typeof h === 'object' && 'next' in h; h = h.next) { const e = h.memoizedState?.current; if (e && e.currentStage && e.callbacks) { window.__live = undefined; e.stop?.(); e.callbacks.onVictory(3, 154, 4200); return true; } } return false; });
    if (!won) { console.log(what, 'the engine was not found'); await b.close(); continue; } await p.waitForTimeout(cardS * 1000); if (shot) await p.screenshot({ path: path.join(shot, `${to}-card.jpg`), type: 'jpeg' });
  }
  const door = from ? p.locator('button.pm-go').first() : p.locator('.wm-play');
  const tap = performance.now(), pt = await p.evaluate(() => performance.now()); await door.tap(); const ok = await p.waitForFunction(() => window.__live, null, { timeout: most * 1000, polling: 100 }).then(() => true, () => false), s = ok ? ((await p.evaluate(() => window.__live)) - pt) / 1000 : NaN, live = performance.now();
  if (shot) await p.screenshot({ path: path.join(shot, `${id}-live.jpg`), type: 'jpeg' });
  const got = log.filter((r) => r.at >= t0 && r.at <= live), mine = got.filter((r) => !r.sw && r.code === 200), ahead = mine.filter((r) => r.at < tap), after = mine.filter((r) => r.at >= tap), sw = got.filter((r) => r.sw && r.code === 200), sum = (q) => q.reduce((n, r) => n + r.sent, 0), times = {}; for (const r of log) if (r.code === 200 && !r.cut) times[r.url] = (times[r.url] ?? 0) + 1; const twice = Object.entries(times).filter(([, n]) => n > 1).map(([u]) => u);
  const R = { id: what, s, ahead: ahead.length, aheadMB: sum(ahead) / 1e6, after: after.length, afterMB: sum(after) / 1e6, store: sw.length, storeMB: sum(sw) / 1e6, twice, late: after.map((r) => [r.url, r.size]) }; all.push(R);
  console.log(`${what}: ${ok ? s.toFixed(1) + ' s' : `NOT IN after ${most} s`} from Play to standing | asked for before Play ${ahead.length} files, ${mb(sum(ahead))} MB; after ${after.length}, ${mb(sum(after))} MB; the store meanwhile ${sw.length}, ${mb(sum(sw))} MB${twice.length ? ` | twice: ${twice.length} (${twice.slice(0, 3).join(', ')})` : ''}`);
  await b.close();
}
if (json) fs.writeFileSync(json, JSON.stringify({ read, kbit, rtt, store, all }, null, 1)); srv.close(); process.exit(0);
