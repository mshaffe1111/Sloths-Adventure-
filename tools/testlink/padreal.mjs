/**
 * A LEVEL WHERE SOMEBODY OWNS THE THUMBS, PLAYED TO ITS EXIT ON THE SHIPPING BUILD WITH THE DRAWN PAD CHOSEN (ENG-W6MUD, 1-1): through the title as a player comes, by the browser's own touches, in real time, both ways up. On his
 * feet he is led by the pad's thumb and the Jump button; where his thumbs are taken by one finger anywhere. 9-5, 9-7 and 8-6 by hands that know them; any other level by one that runs and jumps what is before him (so far as it gets).
 *   RECORD=1 BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <dist>; node tools/testlink/padreal.mjs <dist> <out dir> 9-5 9-7 ... [--only upright|sideways] [--most 420] [--keys]
 *     [--switch 20]  he begins with the Screen style and after so many seconds goes to Pause and picks Pad there, whatever he is at
 *     [--keys]       no touch at all: arrows and Jump
 *     [--taps 44 --after 20]  counts instead: so many taps on the pause leaf on the way, each so many ms after his last finger lifted (and --style screen|pad); --holding: with the thumb that walks him still on the glass; --low: on the leaf's tip, where the X of the page that opens lies; red if one is lost, or opens and shuts, or presses what has opened under it
 * Exit 1: one of them not at its exit, or a page error. A level it only runs (no hand of its own) is red only for errors and for a pad that does not move him.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const req = createRequire(import.meta.url), { chromium } = req('playwright'), { buildSync } = req('esbuild'), here = path.dirname(fileURLToPath(import.meta.url)), A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i >= 0 ? A.splice(i, 2)[1] : d; }, flag = (k) => { const i = A.indexOf(`--${k}`); return i >= 0 && !!A.splice(i, 1); };
const only = opt('only', ''), most = +opt('most', 420), change = +opt('switch', 0), keys = flag('keys'), taps = +opt('taps', 0), after = +opt('after', 20), holding = flag('holding'), low = flag('low'), style = opt('style', change ? 'screen' : 'pad'), [dist, out, ...ids] = A, BASE = '/Sloths-Adventure-/'; fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm', '.json': 'application/json', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(BASE, '/').replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const repo = path.join(here, '../..'), entry = `import { hand95 } from ${JSON.stringify(path.join(repo, 'tools/engine/hand95.ts'))}; import { tower95 } from ${JSON.stringify(path.join(repo, 'src/game/direct/level95.ts'))}; import { PEOPLE, person } from ${JSON.stringify(path.join(repo, 'tools/inspect/swoopPeople.ts'))}; window.__hands = { hand95, tower95, PEOPLE, person };`;
const code = buildSync({ stdin: { contents: entry, resolveDir: repo, loader: 'ts' }, bundle: true, write: false, format: 'iife', loader: { '.webp': 'empty', '.png': 'empty', '.mp3': 'empty', '.woff2': 'empty' }, define: { 'import.meta.env': '{}' }, logLevel: 'error' }).outputFiles[0].text;
const IDS = JSON.parse(spawnSync('npx', ['tsx', 'tools/perf/clipseed.ts'], { encoding: 'utf8', cwd: repo }).stdout);
/** a save that has got as far as this level (nextcheck.mjs), with the style chosen */
const seed = ({ IDS, w0, m0, style }) => { const L = localStorage; if (L.getItem('sloth_story_w10')) return; L.setItem('sloth_ctl_style', style); L.setItem('sloth_howto_seen', '1'); L.setItem('sloth_coach_done', '1'); L.setItem('sloth_difficulty', 'normal'); const done = JSON.stringify({ completed: true, stars: 3, highScore: 3000, bestTime: 130 }); for (let w = 1; w <= 10; w++) { for (let m = 1; m <= 10; m++) if (w < w0 || (w === w0 && m < m0)) L.setItem(`sloth_lvl_${w}-${m}`, done); L.setItem(`sloth_story_w${w}`, '1'); } for (const [x, w, m] of [['4-D', 4, 5.5], ['5-M', 5, 0.5]]) if (w < w0 || (w === w0 && m < m0)) L.setItem(`sloth_lvl_${x}`, done); L.setItem('sloth_finds', JSON.stringify({ v: 1, found: IDS.finds })); L.setItem('sloth_memories', JSON.stringify({ v: 1, seen: IDS.memories })); };
/** in the page: after every step of the game the hand says what it wants, and its fingers (or keys) go. The engine by React's own tree: the shipping build has no hook */
const play = ([keys, id]) => {
  const find = () => { for (const c of document.querySelectorAll('canvas')) { const k = Object.keys(c).find((q) => q.startsWith('__reactFiber')); for (let f = c[k]; f; f = f.return) for (let h = f.memoizedState; h && typeof h === 'object' && 'next' in h; h = h.next) { const e = h.memoizedState?.current; if (e && e.currentStage && e.callbacks) return e; } } return null; };
  const e = find(), p = e.player, W = innerWidth, H = innerHeight, m = (window.__m = { t: 0, done: 0, owned: 0, free: 0, moved: 0, shownWhile: 0, missing: 0, says: [], rest: false, at: '', stuck: '' }); let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const jump = () => document.querySelector('[role="button"][aria-label="Jump"]'), isPad = () => !!jump(), K = (code, on) => window.__key(code, on), F = (type, n, x, y) => window.__finger(type, Math.round(x), Math.round(y), n);
  const won = e.callbacks.onVictory; e.callbacks.onVictory = (...a) => { m.done = m.t; won(...a); };
  const L = { on: false, way: '' }, R = { on: false }, held = {};
  const key = (code, on) => { if (!!held[code] !== on) { held[code] = on; K(code, on); } };
  /** on his own feet: the pad's thumb and the Jump button; with the Screen style a slide and a flick up */
  const feet = (q) => {
    if (keys) { key('ArrowLeft', !!q.left); key('ArrowRight', !!q.right); if (q.press) key('Space', false); key('Space', !!(q.press || q.jump)); return; }
    const way = q.left ? 'left' : q.right ? 'right' : '', x0 = W * 0.24, y0 = H * 0.72;
    if (way !== L.way) { if (!way) { if (L.on) F('touchEnd', 1, 0, 0); L.on = false; } else { if (!L.on) { F('touchStart', 1, x0, y0); L.on = true; } F('touchMove', 1, x0 + (way === 'left' ? -46 : 46), y0); } L.way = way; }
    if (q.press) { if (R.on) F('touchEnd', 2, 0, 0); const b = jump(), r = b?.getBoundingClientRect(), x = r ? r.left + r.width / 2 : W * 0.72, y = r ? r.top + r.height / 2 : H * 0.7; F('touchStart', 2, x, y); if (!b) { F('touchMove', 2, x, y - 28); F('touchMove', 2, x, y - 60); } R.on = true; } else if (R.on && !q.jump) { F('touchEnd', 2, 0, 0); R.on = false; }
  };
  const flick = function* ([x, y]) {
    feet({}); const l = Math.hypot(x, y), at = [W * 0.6, H * 0.66];
    if (keys) { const c = [x ? (x < 0 ? 'ArrowLeft' : 'ArrowRight') : null, y ? (y < 0 ? 'ArrowUp' : 'ArrowDown') : null].filter(Boolean); for (const k of c) key(k, true); yield; yield; for (const k of c) key(k, false); return; }
    F('touchStart', 3, ...at); for (let i = 1; i <= 4; i++) F('touchMove', 3, at[0] + (x / l) * 16 * i, at[1] + (y / l) * 16 * i); F('touchEnd', 3, 0, 0);
  };
  const hands = {
    *flip(f) {
      const hand = window.__hands.hand95(e, f, window.__hands.tower95('normal'), 'sure', rnd); let fell = 0;
      for (;;) {
        for (const q of f.log.splice(0)) if (q.what === 'caught' || q.what === 'burn') { m.says.push(`lost on wall ${f.k + 1}`); hand.lost(m.t); }
        const r = f.roads[f.walk ? f.k + 1 : f.k]; const down = !!r && r.fell > fell; fell = r?.fell ?? 0;
        // (set back with the thumb still down he stands till it is lifted: Dot says so)
        if (down) { m.says.push(`fell on road ${f.k + 1}`); hand.lost(m.t); feet({}); for (const t = m.t; m.t - t < 1.2; ) yield; } m.at = `${f.on ? 'wall' : 'road'} ${(f.walk ? f.k + 1 : f.k) + 1}, x ${Math.round(p.x)}`;
        if (!Number.isNaN(f.over)) { feet({}); yield; continue; }
        const q = f.lift ? {} : hand.next(m.t); if (q.flick) yield* flick(q.flick); else feet(f.on || f.lift ? {} : q.pad ?? {}); yield;
      }
    },
    // (tools/difficulty/bentHand.ts, its quick one: the bend each tree asks for, at its moment)
    *bentTree(P) {
      const on = () => P.state === 'on', D = 12, PULL = 75; let x0 = -1, hop = -99, n = 0; const till = function* (f, s) { for (let t = m.t; m.t - t < s && !f(); ) yield; };
      for (;;) {
        n++; m.at = `tree ${P.at ? P.rows.indexOf(P.at) + 1 : 0} ${P.state}`;
        if (P.state === 'off') { const still = Math.abs(p.x - x0) < 1; x0 = p.x; if (still && p.grounded && n - hop > 14) hop = n; feet({ right: true, press: n === hop, jump: n - hop < 9 }); yield; continue; }
        feet({}); if (!on()) { yield; continue; }
        const r = P.at, i = P.rows.indexOf(r);
        if (r.still && P.seat < 0) { yield* till(() => P.state === 'sits' && P.seat > 1, 12); if (keys) { key('Space', true); yield; yield; key('Space', false); } else { F('touchStart', 4, W * 0.5, H * 0.6); yield; F('touchEnd', 4, 0, 0); } yield* till(on, 4); continue; }
        yield* till(() => !on(), 0.4); if (!on() || P.at !== r || !P.asks) { yield; continue; }
        const want = P.asks, own = want.k - (r.lean ?? 0) * want.side, whole = r.old || (!!r.breath && !r.still && own > 1), part = Math.min(1, own), px = r.mouth ? 50 : D + (whole ? 1 : part) * (PULL - D);
        if (r.old) yield* till(() => P.wind * -want.side <= 0, 6);
        const was = P.shots.length, steps = r.bed ? 24 : 6, c = want.side < 0 ? 'ArrowLeft' : 'ArrowRight', from = W * 0.5;
        if (keys) { key(c, true); yield* till(() => !on() || Math.abs(P.thumb.dx) >= px - 1, 3); key(c, false); } else { F('touchStart', 4, from, H * 0.6); for (let k = 1; k <= steps && on(); k++) { F('touchMove', 4, from + (want.side * px * k) / steps, H * 0.6); yield; } }
        yield* till(() => !on() || (r.mouth ? P.wind < -0.4 : !r.breath || !!r.still || (whole ? P.bend.k >= want.k - 0.05 && P.bend.side === want.side : Math.abs(P.bend.k - want.k) < 0.08)), 9);
        if (keys) { key('Space', true); yield; yield; key('Space', false); } else F('touchEnd', 4, 0, 0);
        yield* till(() => P.shots.length > was || P.state === 'gulp', 6); if (P.shots[was]?.fell) m.says.push(`missed at tree ${i + 1}`);
      }
    },
    *swoop(q) {
      const who = window.__hands.person(Object.values(window.__hands.PEOPLE).find((w) => w.late === 0.3), 1); let down = false, lost = 0; const set = (on) => { if (on === down) return; down = on; if (keys) key('Space', on); else F(on ? 'touchStart' : 'touchEnd', 4, W * 0.78, H * 0.82); };
      for (;;) { m.at = `${q.part}, crown ${q.crest + 1}`; if (q.lost !== lost) { lost = q.lost; m.says.push(`lost before crown ${q.crest + 2}`); } if (e.input.thumbs !== q.thumb) { set(false); feet({ right: true }); } else { feet({}); set(!q.done && !!who(q, m.t)); } yield; }
    },
    /** nobody's: to the right, and up when something is in his way or nothing before his feet */
    *run() {
      let x0 = p.x, still = 0, n = 0, hop = -99, far = p.x, since = 0; const floor = (x) => e.platforms.some((k) => x >= k.x && x <= k.x + k.width && k.y >= p.y - 12 && k.y < p.y + 130);
      for (;;) {
        n++; still = Math.abs(p.x - x0) < 0.6 ? still + 1 : 0; x0 = p.x; if (p.x > far + 30) { far = p.x; since = m.t; } m.at = `x ${Math.round(p.x)}`; if (m.t - since > 25 && !m.stuck) m.stuck = m.at;
        const gap = p.grounded && !floor(p.x + 50); if ((still > 5 || gap) && n - hop > 16) hop = n; if (!p.grounded && p.vy > 60 && n - hop > 12 && n - hop < 40 && !floor(p.x + 30)) hop = n;
        feet({ right: true, press: n === hop, jump: n - hop < 11 }); yield;
      }
    },
  };
  const piece = e.pieces.find((q) => hands[q.kind] && q.kind !== 'run'), g = hands[piece ? piece.kind : 'run'](piece), was = e.update.bind(e); m.hand = piece ? piece.kind : 'run'; let x0 = p.x;
  e.update = (dt) => {
    was(dt); m.t += dt; if (m.done) return; const r = e.input.thumbs; m[r ? 'owned' : 'free'] += dt; m.moved += Math.abs(p.x - x0); x0 = p.x;
    // (what is seen of the pad: nothing while the glass is somebody's, all of it again a moment after)
    if (isPad()) { const seen = +getComputedStyle(jump()).opacity > 0.1; m.since = (!!r && !r.four) === m.was ? (m.since ?? 0) + dt : 0; m.was = !!r && !r.four; if (m.since > 0.3) { if (m.was && seen) m.shownWhile++; if (!m.was && !seen) m.missing++; } }
    if (m.drop) { L.on = R.on = false; L.way = ''; m.drop = false; } if (m.rest === 'hold') return; if (m.rest) { feet({}); return; } g.next();
  };
  m.id = id;
};
let bad = 0; const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
for (const id of ids) for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]].filter((q) => !only || q[0] === only)) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, serviceWorkers: 'block' }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), errors = [], held = new Map(); let queue = Promise.resolve(), touches = 0;
  page.on('pageerror', (q) => errors.push(q.message.slice(0, 200))); await ctx.route(/script\.google\.com/, (r) => r.abort());
  await page.addInitScript(seed, { IDS, w0: +id.split('-')[0], m0: +id.split('-')[1], style }); await page.addInitScript(() => addEventListener('sloth-stage-live', () => { window.__live ??= performance.now(); }));
  await page.exposeFunction('__finger', (type, x, y, n) => { touches++; const was = held.get(n); if (type === 'touchEnd') held.delete(n); else held.set(n, { x, y, id: n }); const touchPoints = type === 'touchEnd' && held.size ? [was] : [...held.values()]; queue = queue.then(() => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' && !held.size ? [] : touchPoints })).catch((q) => errors.push(`finger: ${q.message.slice(0, 120)}`)); });
  await page.exposeFunction('__key', (c, on) => { touches++; queue = queue.then(() => page.keyboard[on ? 'down' : 'up'](c)); });
  await page.goto(`http://127.0.0.1:${srv.address().port}${BASE}`); await page.waitForSelector('.ttl-play, .fr-play', { timeout: 120000 }); await page.waitForTimeout(800); await page.locator('.ttl-play, .fr-play').tap();
  for (let i = 0; i < 240 && !(await page.evaluate(() => !!window.__live)); i++) { const go = page.locator('[data-start="true"]:visible, button:has-text("Skip"):visible').first(); if (await go.count()) await go.tap({ timeout: 600 }).catch(() => {}); await page.waitForTimeout(250); }
  await page.waitForTimeout(600); await page.addScriptTag({ content: code }); await page.evaluate(play, [keys, id]);
  const shot = (k) => page.screenshot({ path: path.join(out, `${id}-${name}${keys ? '-keys' : ''}-${k}.jpg`), type: 'jpeg', quality: 80 }), t0 = Date.now(), say = () => page.evaluate(() => ({ ...window.__m, pad: !!document.querySelector('[role="button"][aria-label="Jump"]') })); let m, seen = {}, changed = !change, n = 0, next = 5, tapped = 0, lost = 0, twice = 0;
  for (;;) {
    m = await say(); const k = `${m.was ? 'owned' : 'free'}`; if (m.pad && m.since > 0.5 && (seen[k] = (seen[k] ?? 0) + 1) <= 2) await shot(`${k}${seen[k]}`);
    if (m.done || m.stuck || m.t > most || Date.now() - t0 > most * 2500) break;
    if (taps && m.t > next) {
      // (somebody who plays on and wants a pause: his finger lifts, and the next one is on the leaf)
      if (holding && !(held.has(1) && held.size === 1)) { await page.waitForTimeout(8); continue; }
      next = m.t + 0.8; const was = m.at, leaf = page.locator('[aria-label^="Settings (pauses"]:visible').first(), B = await leaf.boundingBox(), dot = { x: Math.round(B.x + B.width / 2), y: Math.round(B.y + B.height * (low ? 0.86 : 0.5)), id: 9 };
      await page.evaluate((h) => { window.__m.rest = h ? 'hold' : true; }, holding); while (!holding && held.size) await page.waitForTimeout(5); await queue; if (!holding) await page.waitForTimeout(after);
      const lie = [...held.values()]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [...lie, dot] }); await page.waitForTimeout(60); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [dot] } /* (the one that lifts) */);
      const card = page.locator('button.pm-go:visible'); let open = false; for (let i = 0; i < 24 && !open; i++) { await page.waitForTimeout(50); open = !!(await card.count()); } tapped++;
      if (!open) { lost++; console.log(`  ${id} ${name}: tap ${tapped} LOST at ${was}`); } else { await page.waitForTimeout(450); if (!(await card.count()) || (await page.locator('[role="dialog"]:visible').count()) > 1) { twice++; console.log(`  ${id} ${name}: tap ${tapped} did more than open it`); } if (holding) { held.clear(); await page.evaluate(() => { window.__m.drop = true; }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(400); } if (await card.count()) await card.first().tap(); await page.waitForTimeout(500); }
      await page.evaluate(() => { window.__m.rest = false; }); if (tapped >= taps) break;
    }
    if (!changed && m.t > change) {
      await page.evaluate(() => { window.__m.rest = true; }); for (let i = 0; i < 100 && (i < 3 || held.size); i++) await page.waitForTimeout(50); /* (a tap beside a finger that still lies there is no tap to the browser) */ await queue; await page.waitForTimeout(700); /* (nor is one right after a flick: Chrome makes no click of it now and then) */ if (held.size) console.log(`  a finger still lies there: ${held.size}`); await shot('before-the-change'); 
      await page.locator('[aria-label^="Settings (pauses"]:visible').first().tap(); await page.waitForTimeout(700); await page.locator('[role="tab"]').nth(1).tap(); await page.waitForTimeout(500);
      await page.getByRole('button', { name: 'Pad', exact: true }).first().tap(); await page.waitForTimeout(300); await shot('pad-picked'); await page.locator('button.pm-go:visible').first().tap(); await page.waitForTimeout(900); m = await say(); console.log(`  ${id} ${name}: Pad picked in mid-stage, at ${m.at}; the pad is ${m.pad ? 'there' : 'NOT THERE'}`); if (!m.pad) bad++; changed = true; await shot('after-the-change'); await page.evaluate(() => { window.__m.rest = false; });
    }
    if (++n % 40 === 0) console.log(`  ${id} ${name} ${m.t.toFixed(0)} s: ${m.at}`);
    await page.waitForTimeout(250);
  }
  if (taps) { if (lost || twice || tapped < taps) bad++; console.log(`${id} ${name}, ${style}: of ${tapped} taps on the pause leaf ${holding ? 'with the thumb that walks him still down' : `${after} ms after a finger lifted`} ${lost} lost, ${twice} did more than open it${errors.length ? `; ERRORS ${errors.join(' | ')}` : ''}`); await ctx.close(); continue; }
  await page.waitForTimeout(1500); await shot('end'); const runs = m.hand === 'run', ok = (m.done || (runs && m.moved > 600)) && !errors.length && !m.shownWhile && !m.missing; if (!ok) bad++;
  console.log(`${id} ${name}, ${keys ? 'keys' : change ? `Screen, then Pad after ${change} s` : 'Pad'}: ${m.done ? `AT THE EXIT in ${m.done.toFixed(0)} s` : runs ? `ran ${Math.round(m.moved)} px, as far as ${m.at}` : `NOT AT THE EXIT: ${m.at} after ${m.t.toFixed(0)} s`}; thumbs somebody's ${m.owned.toFixed(0)} s, his own ${m.free.toFixed(0)} s; ${touches} ${keys ? 'key' : 'finger'} events; pad to be seen while it should not be: ${m.shownWhile} steps, missing: ${m.missing}${m.says.length ? `; ${m.says.join(', ')}` : ''}${errors.length ? `; ERRORS ${errors.join(' | ')}` : ''}${ok ? '' : '  <<< BAD'}`);
  await ctx.close();
}
await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
