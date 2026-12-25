/**
 * 7-5's gray hall PLAYED BY TWO REAL FINGERS on the page, in real time (DIRECT-63, toy 7-55): the left thumb leans, the right one flicks up to jump and taps to knock (touch), or presses the Jump and Punch buttons (pad). Every touch goes through the phone's own touch events.
 *   node tools/engine/d75fingers.mjs <out dir> [--style screen,pad,default] [--only upright|sideways] [--setting normal|easy] [--slow 4] [--from x] [--forget first+second+third] [--runs] (he waits for nobody at a tile) [--looks 4] (seconds he looks at his friends at the end; 0: he runs on) [--late 0] (seconds a thumb may come late at a leap) [--lead 0.08]
 * --toy: the same on the toy's own page, built by `python3 tools/testlink/build.py --toy whoawake` (no menu, Normal).
 * `default`: nothing chosen in the menu, as on a phone that is new. Exit 1 if a play does not get out. Prints the time, his falls, the friends at the end, and how fast the page ran beside the clock.
 */
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, port = Number(process.env.PORT || 5276), set = arg('setting', 'normal');
fs.mkdirSync(out, { recursive: true });
// the toy's page: the built files; the pilot and the level's marks are handed in, as nothing can be imported there
const toy = process.argv.includes('--toy'), dist = 'tools/testlink/dist-toy-whoawake', TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = toy ? http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }) : null;
if (srv) await new Promise((r) => srv.listen(port, '127.0.0.1', r));
const given = toy ? { marks: JSON.parse(execFileSync('npx', ['tsx', '-e', "import('./src/game/direct/hall75Harness.ts').then((m) => console.log(JSON.stringify((m.MARKS_75 ?? m.default.MARKS_75).normal)))"], { encoding: 'utf8' })), pilot: fs.readFileSync('tools/engine/d75pilot.mjs', 'utf8').replace('export function pilot', 'return function pilot') } : null;
const live = async () => { try { return (await fetch(`http://127.0.0.1:${port}/`)).ok; } catch { return false; } };
const vite = (await live()) ? null : spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore', detached: true });
for (let i = 0; i < 120 && !(await live()); i++) await new Promise((r) => setTimeout(r, 500));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }); let bad = 0;
for (const style of arg('style', 'screen,pad,default').split(',')) for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]].filter((q) => !arg('only', '') || q[0] === arg('only', ''))) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(); page.on('pageerror', (e) => { bad++; console.log('page error', e.message.slice(0, 200)); });
  await page.addInitScript(([d, s]) => { try { localStorage.setItem('sloth_difficulty', d); if (s !== 'default') localStorage.setItem('sloth_ctl_style', s); } catch { /* none */ } }, [set, style]);
  await page.goto(`http://127.0.0.1:${port}/${toy ? '' : '?lessons=off&layout=1'}`, { timeout: 200000 }); let ok = false;
  if (toy) ok = await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 }).then(() => { return true; }, () => false);
  for (let n = 0; n < 6 && !ok; n++) {
    await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 200000 }).catch(() => {}); await page.waitForTimeout(2500); await page.evaluate(() => window.__play('7-55', 1)).catch(() => {});
    ok = await page.waitForFunction(() => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === '7-55', null, { timeout: 40000 }).then(() => true, () => false);
  }
  if (!ok) { bad++; console.log(style, name, 'NOT BUILT'); await ctx.close(); continue; }
  await page.waitForTimeout(1500);
  // the two fingers. A touch end names the finger that is lifted; one event is sent after the other
  const cdp = await ctx.newCDPSession(page), pts = new Map(), one = (id) => ({ id, x: pts.get(id)[0], y: pts.get(id)[1] }), all = () => [...pts.keys()].map(one); let line = Promise.resolve();
  const send = (type, touchPoints) => { line = line.then(() => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })).catch((e) => console.log('touch', String(e.message).slice(0, 90))); };
  const down = (id, x, y) => { pts.set(id, [x, y]); send('touchStart', all()); }, move = (id, x, y) => { if (pts.has(id)) { pts.set(id, [x, y]); send('touchMove', all()); } }, up = (id) => { if (!pts.has(id)) return; const t = [one(id)]; pts.delete(id); send('touchEnd', t); };
  const btn = async (l) => { const b = page.locator(`[aria-label="${l}"]`).first(); if (!(await b.count())) return null; const r = await b.boundingBox(); return r && [r.x + r.width / 2, r.y + r.height / 2]; };
  const J = await btn('Jump'), P = await btn('Punch'), pads = !!J && !!P;
  const L = [width * (width > height ? 0.12 : 0.25), height * 0.78] /* (sideways by the edge, as a hand holds it: a thumb put down ON a card of text is the card's, not his, DotGuide.tsx onTouchStart) */, R = [width * 0.78, height * 0.72], late = Number(arg('late', '0')) * 1000, sleep = (ms) => new Promise((r) => setTimeout(r, ms)); let dir = 0;
  const thumbs = {
    lean: (d) => { if (d === dir) return; dir = d; if (!d) { up(1); return; } if (!pts.has(1)) down(1, ...L); move(1, L[0] + 24 * d, L[1]); move(1, L[0] + 52 * d, L[1]); },
    jump: async () => { up(2); if (pads) { down(2, ...J); return; } down(2, ...R); for (const k of [30, 70, 110]) move(2, R[0], R[1] - k); },
    lift: () => up(2),
    again: (d) => { up(2); up(1); dir = 0; thumbs.lean(d); },
    knock: async () => { up(2); down(2, ...(pads ? P : R)); await sleep(50); up(2); },
  };
  // (a slower phone, so many times; and from here on only, his friends left behind)
  if (arg('slow', '')) await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(arg('slow', '1')) });
  if (arg('from', '')) await page.evaluate((x) => { const e = window.__toy?.engine() ?? window.__engine(), p = e.player; p.x = x; p.y = 1000; p.vx = p.vy = 0; }, Number(arg('from', '0')));
  // (--end: only the last steps: he stands on the third door's plate, his three friends awake behind him, the first two doors behind them all)
  if (process.argv.includes('--end')) await page.evaluate(async (s) => { const { MARKS_75 } = await import('/src/game/direct/hall75Harness.ts'), e = window.__toy?.engine() ?? window.__engine(), k = e.pieces.find((q) => q.kind === 'sentry'), P = MARKS_75[s].doors[2].plate; let n = 0; Object.assign(e.player, { x: P.x0 + 20, y: 1000, vx: 0, vy: 0 }); for (const h of k.halls.slice(0, 2)) h.staysOpen(); for (const m of k.men.men) if (m.row.comes) Object.assign(m, { phase: 'awake', eyes: 1, moss: 0, dust: 0, face: 1, y: 1000, x: P.x0 - 12 - 32 * n++ /* (on the floor: the hole ends 120 px before the plate, and whoever is set over it stands there for good) */, way: undefined, pit: undefined }); }, set);
  const said = []; let end = null; const over = new Promise((r) => { end = r; });
  await page.exposeFunction('__thumb', (what, d) => { if (what === 'end') end(d); else if (what === 'say') said.push(d); else void thumbs[what]?.(d); });
  // (--inpage: the thumbs live in the page and put real TouchEvents down there. Without it every touch goes out to node and back in, and on a slowed page that detour alone took 0.17 s, at worst 1.2, while the game kept its 30 steps
  //  a second: --slow then measured this script and no phone, 12-24. A flick takes a thumb 60 ms)
  if (process.argv.includes('--inpage') || arg('slow', '')) await page.evaluate(({ L, R, J, P, pads }) => {
    const on = new Map(); let dir = 0; const T = (id, q) => new Touch({ identifier: id, target: q.el, clientX: q.x, clientY: q.y }), fire = (type, id) => { const q = on.get(id); if (!q) return; if (type === 'touchend') on.delete(id); const list = [...on].map(([i, z]) => T(i, z)); q.el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: list, targetTouches: list.filter((z) => z.target === q.el), changedTouches: [T(id, q)] })); };
    const down = (id, x, y) => { on.set(id, { x, y, el: document.elementFromPoint(x, y) ?? document.body }); fire('touchstart', id); }, move = (id, x, y) => { const q = on.get(id); if (!q) return; q.x = x; q.y = y; fire('touchmove', id); }, up = (id) => fire('touchend', id); let n = 0;
    const H = { lean: (d) => { if (d === dir) return; dir = d; if (!d) { up(1); return; } if (!on.has(1)) down(1, ...L); move(1, L[0] + 24 * d, L[1]); move(1, L[0] + 52 * d, L[1]); }, lift: () => { n++; up(2); }, again: (d) => { up(2); up(1); dir = 0; H.lean(d); },
      jump: () => { const me = ++n; up(2); if (pads) { down(2, ...J); return; } down(2, ...R); [30, 70, 110].forEach((k, i) => setTimeout(() => { if (me === n) move(2, R[0], R[1] - k); }, 20 * (i + 1))); }, knock: () => { n++; up(2); down(2, ...(pads ? P : R)); setTimeout(() => up(2), 50); } };
    const out = window.__thumb; window.__thumb = (what, d) => (H[what] ? void H[what](d) : out(what, d));
  }, { L, R, J, P, pads });
  const t0 = Date.now();
  await page.evaluate(async ([s, slow, lead, until, logs, given, looks, runs, forget]) => {
    const { pilot } = given ? { pilot: new Function(given.pilot)() } : await import('/tools/engine/d75pilot.mjs'), { MARKS_75 } = given ? { MARKS_75: { [s]: given.marks } } : await import('/src/game/direct/hall75Harness.ts');
    const e = given ? window.__toy.engine() : window.__engine(), p = e.player, k = e.pieces.find((q) => q.kind === 'sentry'), M = MARKS_75[s], go = pilot(M, { looks, runs, ...(forget ? { knocks: ['first', 'second', 'third'].filter((q) => !forget.split('+').includes(q)) } : {}), sloppy: slow / 1000 }), F = { d: 0, held: false, t: 0, falls: [], jumps: 0, hp: p.hp, done: false, log: [], at: [], nothing: [] }; window.__f = F; window.__marks = M;
    const priced = e.pricedFall?.bind(e); if (priced) e.pricedFall = (...a) => { F.log.push('  FALLS'); F.falls.push(`${F.t.toFixed(0)}s x${Math.round(p.x)}`); return priced(...a); };
    const was = e.update.bind(e);
    e.update = (dt) => {
      const j0 = p.vy, m0 = k.log.length; was(dt); if (F.done) return; F.t += dt; F.src = e.input.source; while (F.at.length < M.beats.length && p.x >= M.beats[F.at.length].x0) F.at.push(+F.t.toFixed(1)); const say = (what) => logs && F.log.push(`${F.t.toFixed(2)} ${what} x${Math.round(p.x)} up${Math.round(1000 - p.y)} vx${Math.round(p.vx)}`);
      if (p.vy < j0 - 150) say('  HE JUMPS'); { /* (--hops: every flight from the sill on, by the step he leaves, where on it, and the step he comes down on) */ const Z = M.sill, on = p.grounded ? Math.round(1000 - p.y) : null; F.hops ??= []; if (on === null && F.on !== null && F.on !== undefined && p.x > Z - 420) F.off = { from: F.on, x: Math.round(p.x - Z), t: +F.t.toFixed(2) }; if (on !== null && F.off) { F.hops.push({ ...F.off, to: on, at: Math.round(p.x - Z) }); F.off = null; } F.on = on; } for (const q of k.log.slice(m0)) say(`  ${q.what}#${q.who}`);
      const w = { x: p.x + p.vx * lead, y: p.y, vy: p.grounded ? (F.wait > 0 ? -900 : p.vy) /* (his flick is on its way: he is not at the top of it yet) */ : p.vy + 1400 * lead, g: p.grounded && !(F.wait > 0), heavy: !!k.halls?.length || !!k.hall, doors: k.halls ?? (k.hall ? [k.hall] : []), men: k.men.men.map((m) => ({ x: m.x, id: m.row.id, dust: m.row.dust, comes: !!m.row.comes, phase: m.phase, moss: m.moss, given: m.given })) };
      // (a flick takes about a tenth of a second to reach him: he aims so far ahead, and does not flick twice for one jump)
      F.wait = p.grounded ? (F.wait ?? 0) - 1 : 0; const pad = go(w), d = pad.right ? 1 : pad.left ? -1 : 0;
      if (d !== F.d) { if (!F.held && !pad.press) void window.__thumb('lift'); /* (a right thumb left lying on the glass is taken for the steering one, touchGestures.ts, and the left does nothing: a person lifts it) */ F.d = d; say(`lean ${d}`); void window.__thumb('lean', d); }
      if (pad.press) { if (p.grounded) F.wait = 5; F.held = true; F.jumps++; say('flick'); void window.__thumb('jump'); } else if (F.held && !pad.jump) { F.held = false; void window.__thumb('lift'); }
      // (he pushes, he stands on the floor, and nothing comes of it for 2 s: what does the game read? Then he lifts both thumbs and puts the left one down again, as a person does)
      const st = e.input.state, dead = d && p.grounded && Math.abs(p.vx) < 5; F.dead = dead ? (F.dead ?? 0) + dt : 0;
      if (F.dead > 2) { F.dead = 0; F.nothing.push(`${F.t.toFixed(0)}s x${Math.round(p.x)}: pushes ${d > 0 ? 'right' : 'left'}, the game reads ${st.right ? 'right' : st.left ? 'left' : 'NOTHING'}`); void window.__thumb('again', d); }
      if (pad.punch) { say('knock'); void window.__thumb('knock'); }
      const out = p.x > M.exit.x - 60 && p.y < M.exit.floor + 30, lost = p.hp <= 0 || !!e.isGameOver || e.stageDone === 'lost'; /* (out of lives: the card is up, and the world behind it runs on without him) */
      if (out || lost || F.t > until) { F.done = true; void window.__thumb('lean', 0); void window.__thumb('lift'); void window.__thumb('end', { out, t: F.t, x: Math.round(p.x), up: Math.round(1000 - p.y), hp: p.hp, falls: F.falls, jumps: F.jumps, nothing: F.nothing, at: F.at, src: F.src, bye: k.log.some((q) => q.what === 'goodbye'), thanked: k.log.filter((q) => q.what === 'thanked').length, phases: k.men.men.map((m) => m.phase), men: k.men.men.filter((m) => m.row.comes).map((m) => `${m.row.id} x${Math.round(m.x)} up${Math.round(1000 - m.y)} ${m.phase} post ${m.post ?? '-'} holds ${m.holds ?? '-'} way ${m.way ? m.way.i : '-'} blocked ${!!m.blocked} goes ${!!m.goes}`), doors: (k.halls ?? []).map((h) => `${h.row.door}:${h.open ? 'open' : 'shut'} count ${h.count} through ${h.through}`), plate: k.men.plate ?? null }); }
    };
  }, [set, late, Number(arg('lead', '0.08')), Number(arg('until', '300')), process.argv.includes('--log'), given, Number(arg('looks', '4')), process.argv.includes('--runs'), arg('forget', '')]);
  // stills by the clock, every 6 s (--every 1)
  let n = 0; const eye = setInterval(() => { void page.screenshot({ path: path.join(out, `${style}-${name}-${String(n++).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80 }).catch(() => {}); }, Number(arg('every', '6')) * 1000);
  const r = await Promise.race([over, sleep(420000).then(() => null)]); clearInterval(eye); const real = (Date.now() - t0) / 1000;
  const q = r ?? await page.evaluate(() => { const e = window.__toy?.engine() ?? window.__engine(); return { stuck: true, t: window.__f.t, x: Math.round(e.player.x), up: Math.round(1000 - e.player.y), hp: e.player.hp, falls: window.__f.falls, src: window.__f.src }; });
  if (!q.out || !q.bye) bad++;
  if (!q.out && q.men) console.log('   ', q.men.join(' | '), '\n   ', q.doors.join(' | '), JSON.stringify(q.plate));
  console.log(`${style} (${pads ? 'Jump button on the glass' : 'no buttons, flicks'}, engine reads "${q.src}") ${name} ${set}: ${q.out ? 'OUT' : 'NOT OUT at x ' + q.x + ' up ' + q.up} ${q.t.toFixed(1)} s of play in ${real.toFixed(1)} s, hearts ${q.hp}, falls ${q.falls.length} ${q.falls.join(', ')}, jumps ${q.jumps}, goodbye ${q.bye ? 'yes' : 'NO'}, ${(q.phases ?? []).filter((z) => z === 'awake').length} awake, beats begin ${(q.at ?? []).join(' ')}`);
  if (process.argv.includes('--hops')) console.log('HOPS ' + JSON.stringify(await page.evaluate(() => window.__f.hops)));
  if (process.argv.includes('--log')) console.log((await page.evaluate(() => window.__f.log)).join('\n'));
  if (q.nothing?.length) console.log(`   PUSHED FOR NOTHING ${q.nothing.length} times, both thumbs lifted each time: ${q.nothing.slice(0, 12).join(' | ')}`);
  await line; await ctx.close();
}
await browser.close(); srv?.close(); if (vite) { try { process.kill(-vite.pid); } catch { /* gone */ } } process.exit(bad ? 1 : 0);
