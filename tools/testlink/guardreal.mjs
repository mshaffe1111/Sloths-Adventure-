/**
 * A GUARDIAN IN THE REAL GAME, FROM THE MAP TO THE GOAL CARD, BY TOUCH (ENG-W6LIGHTS 12-30; guardplay.mjs is the same hands on his toy page):
 *   node tools/testlink/guardreal.mjs <dist> <level, 1-10> <out dir> [who=ordinary,quick,child,lost,hitter,blind] [ways=upright,sideways] [easy] [seed=<1, 2, ..>] [stills=<seconds>] [secs=240] [size=390x844]
 * First: BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <dist>. A save with everything before the level done; then the map, his stage, Play, his card, his talk, the level, the talk after it, the goal card; nothing is set
 * from outside. In the level a person's late fingers do what the guardian's own cast says one does who knows it (GuardianCast.knows).
 * SENT IS NOT HEARD: every line Dot is given to say in it is looked for ON THE SCREEN, letters that can be read. One that was sent and never stood there is a fault.
 *   lost: for the first 30 s of each round he only goes to and fro; so every help line comes, and is looked for.
 *   hitter: for the first 8 s he goes up to him and hits.
 * One line a play: home or not, how long, hearts, misses; what was said and what was not seen; how long the whole of it took. Exit 1 on a fault.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [dist, id, out] = process.argv.slice(2), arg = (k, d) => process.argv.find((q) => q.startsWith(`${k}=`))?.slice(k.length + 1) ?? d, easy = process.argv.includes('easy'), BASE = '/Sloths-Adventure-/';
if (!dist || !id || !out || !fs.existsSync(path.join(dist, 'index.html'))) { console.error('guardreal.mjs <dist> <level> <out dir> [who=] [ways=] [easy] [stills=] [secs=] [size=]: the build first'); process.exit(2); }
const PEOPLE = { quick: { late: 0.12 }, ordinary: { late: 0.3, wobble: 0.08 }, child: { late: 0.5, wobble: 0.15, wrong: 0.25, twice: 0.22 }, lost: { late: 0.3, wobble: 0.08, lost: 30 }, hitter: { late: 0.3, wobble: 0.08, hits: 8 }, blind: { blind: true } };
fs.mkdirSync(out, { recursive: true }); const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.webm': 'video/webm' };
const srv = http.createServer((q, r) => { const rel = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(BASE, '') || 'index.html', f = path.join(dist, rel); if (/^(sw|registerSW|workbox)/.test(rel) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}${BASE}`, [short, long] = arg('size', '390x844').split('x').map(Number), every = Number(arg('stills', '0')), most = Number(arg('secs', '240')), wait = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] }); let failed = 0;
/** what is so now, what one who knows it would do, and which of Dot's lines can be read on the screen */
const look = () => {
  const eng = () => { for (const c of document.querySelectorAll('canvas')) { const k = Object.keys(c).find((q) => q.startsWith('__reactFiber')); for (let f = c[k]; f; f = f.return) for (let h = f.memoizedState; h && typeof h === 'object' && 'next' in h; h = h.next) { const e = h.memoizedState?.current; if (e && e.currentStage && e.callbacks) return e; } } return null; };
  const e = eng(), q = e?.pieces?.find((k) => k.kind === 'guardian'); if (!q) return null; const g = q.g, p = e.player, W = (window.__told ??= { sent: [], seen: [], n: 0 });
  for (; W.n < q.log.length; W.n++) { const w = q.log[W.n].e; if (w.what === 'word' && w.word.who === 'Dot' && !W.sent.includes(w.word.text)) W.sent.push(w.word.text); }
  for (const t of W.sent) if (!W.seen.includes(t)) { const all = document.createTreeWalker(document.body, 4); let s = ''; for (let n = all.nextNode(); n; n = all.nextNode()) { const b = n.parentElement, r = b.getBoundingClientRect(); if (n.data.trim() && r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && b.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) s += `${n.data} `; } const plain = (x) => x.replace(/[\s\u00a0]+/g, ' ').trim(); if (plain(s).includes(plain(t))) W.seen.push(t); }
  const d = q.cast.knows(g, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: true, pushes: 0 });
  return { t: e.gameTime, part: g.part, i: g.i, hp: p.hp, goes: d.goes ?? 0, jump: !!d.jump, up: !p.grounded, card: !!q.endCard(), misses: g.count.map((c) => c.misses).join('/'), given: g.count.filter((c) => c.given).length, sent: W.sent, seen: W.seen, px: Math.round((79 * innerWidth) / e.camera.viewportWidth) };
};
const play = async (name, way) => {
  const [width, height] = way === 'upright' ? [short, long] : [long, short], ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), errors = [], P = PEOPLE[name], tag = `${name}-${way}${easy ? '-easy' : ''}`; let n = 0;
  const shot = (what) => page.screenshot({ path: path.join(out, `${tag}-${String(n++).padStart(3, '0')}-${what}.jpg`), type: 'jpeg', quality: 82 });
  page.on('pageerror', (q) => errors.push(q.message.slice(0, 200)));
  await page.addInitScript(([set, w0, m0]) => { const L = localStorage; if (L.getItem('sloth_difficulty')) return; /* (what somebody has learned who came here by playing) */ L.setItem('sloth_dot_tapped', '1'); L.setItem('sloth_lessons', JSON.stringify(['foe', 'nostomp', 'eagle', 'tough', 'gap', 'climb', 'climbdown', 'swing', 'bounce', 'crumble', 'moving', 'water', 'checkpoint'])); L.setItem('sloth_howto_seen', '1'); L.setItem('sloth_coach_done', '1'); L.setItem('sloth_difficulty', set); for (let w = 1; w <= 10; w++) { for (let m = 1; m <= 10; m++) if (w < w0 || (w === w0 && m < m0)) L.setItem(`sloth_lvl_${w}-${m}`, JSON.stringify({ completed: true, stars: 3, highScore: 3000, bestTime: 130 })); if (w <= w0) L.setItem(`sloth_story_w${w}`, '1'); } }, [easy ? 'easy' : 'normal', ...id.split('-').map(Number)]);
  await page.goto(url, { timeout: 120000 }); await page.waitForSelector('.ttl-play'); await wait(1500); await page.locator('button:has-text("World Map")').first().tap(); await page.waitForSelector('.wm-play'); await wait(1200); /* (the map picks the next level that is open: his) */ await shot('map'); const t0 = Date.now(); await page.locator('.wm-play').tap();
  /** through whatever stands before the level or after it: its own button, or a tap where one reads on */
  const on = async (till, what) => { let was = ''; for (let i = 0; i < 90; i++) { await wait(700); if (await till()) return true; const now = await page.evaluate(() => document.body.innerText.slice(0, 600)); if (now !== was) { was = now; await shot(what); } const go = page.locator('[data-start="true"]:visible').first(); if (await go.count()) await go.tap({ timeout: 900 }).catch(() => {}); else await page.touchscreen.tap(width / 2, height * 0.62); } return false; };
  const lives = await on(async () => { const q = await page.evaluate(look); return q && q.part !== 'waits' ? true : false; }, 'before');
  let seed = 7919 * (name.length + width + 101 * (Number(arg('seed', '1')) - 1)); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; rnd();
  const send = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y) }] }), L = { x: width * 0.28, y: height * 0.78 }, A = { x: width * 0.7, y: height * 0.72 }; let down = 0;
  const steer = async (d) => { if (d === down) return; if (down) await send('touchEnd'); down = d; if (d) { await send('touchStart', L.x, L.y); await send('touchMove', L.x + d * 24, L.y); await send('touchMove', L.x + d * 52, L.y); } };
  const flick = async () => { await steer(0); await send('touchStart', A.x, A.y); for (const u of [22, 52, 88]) { await wait(12); await send('touchMove', A.x, A.y - u); } await wait(70); await send('touchEnd'); };
  const t1 = Date.now(); let now = { goes: 0 }, due = [], was = '', acted = -9, k = 0, q = null, r = null, home = false, blindAt = 1.5; const seenAt = []; let from = null, least = 999;
  while (lives && Date.now() - t1 < most * 1000) {
    r = await page.evaluate(look); if (!r) { home = q?.part === 'over'; break; } q = r; from ??= q.t; if (q.part === 'plays') least = Math.min(least, q.px); if (every && Date.now() - t1 > k * every * 1000) { k++; await shot(`r${q.i + 1}-${q.part}`); }
    if (q.part === 'over') { home = true; await steer(0); if (q.card) { await wait(900); await shot('card'); } break; }
    if (P.blind) { await steer(1); if (q.t - from > blindAt) { blindAt = q.t - from + 1.5 + 2.5 * rnd(); await flick(); } }
    else if (P.hits && q.i === 0 && q.part === 'plays' && (seenAt[0] ??= q.t) > q.t - P.hits) { await steer(-1); await wait(90); await steer(0); await wait(120); await send('touchStart', A.x, A.y); await wait(60); await send('touchEnd'); await wait(250); if (every) await shot('hits'); await wait(500); }
    else if (P.lost && q.part === 'plays' && (seenAt[q.i] ??= q.t) > q.t - P.lost) { await steer(Math.floor(q.t / 1.1) % 2 ? 1 : -1); }
    else {
      const want = `${q.goes} ${q.jump}`; if (want !== was) { was = want; due.push({ at: q.t + Math.max(0.05, P.late + (P.wobble ?? 0) * (rnd() + rnd() - 1) * 2) + (rnd() < (P.wrong ?? 0) ? 0.7 : 0), d: { goes: q.goes, jump: q.jump } }); } while (due.length && due[0].at <= q.t) now = due.shift().d;
      await steer(now.goes && q.goes && now.goes !== q.goes ? 0 : now.goes); if (now.jump && q.jump && !q.up && q.t - acted > 0.9) { acted = q.t; await flick(); if (P.twice) { await wait(P.twice * 1000); await flick(); } }
    }
    await wait(12);
  }
  await steer(0); const fight = q && from !== null ? q.t - from : 0; let goal = false; if (home) goal = await on(async () => await page.evaluate(() => !!document.querySelector('.clr-scrim')), 'after'); if (goal) { await wait(3500); await shot('goal'); }
  const unseen = q ? q.sent.filter((t) => !q.seen.includes(t)) : [], ok = (P.blind && !easy ? !home : home && goal) && !errors.length && !unseen.length && lives; if (!ok) failed++;
  console.log(`${ok ? 'ok ' : 'BAD'} ${id} ${name} ${way}${easy ? ' easy' : ''}: ${!lives ? 'he never stood in it' : home ? `home in ${fight.toFixed(0)} s, goal card ${goal ? 'yes' : 'NO'}, all of it ${((Date.now() - t0) / 1000).toFixed(0)} s` : `not home after ${fight.toFixed(0)} s (round ${(q?.i ?? 0) + 1}, ${q?.part})`}, hearts ${q?.hp}, misses ${q?.misses}, given ${q?.given}, Pokey ${least} px at the least in play; Dot's lines sent ${q?.sent.length ?? 0}, on the screen ${q?.seen.length ?? 0}${unseen.length ? `; NEVER SEEN: ${unseen.join(' | ')}` : ''}${errors.length ? `; ERRORS ${errors.join(' | ')}` : ''}`);
  await ctx.close();
};
for (const v of arg('ways', 'upright,sideways').split(',')) for (const w of arg('who', 'ordinary').split(',')) await play(w, v);
await browser.close(); srv.close(); process.exit(failed ? 1 : 0);
