/**
 * ENG-36K's page probe on 3-6, REAL TIME (no fake clock), Normal (Tips, its default help), upright 390x844 and sideways 844x390, 2x:
 *   node page36k.mjs <repo root> <out dir> <port> [fern|strip|both]
 * fern:  for each crouch-line fern (the first wrong, the first rude): he is put on the path up to 260 px before it (past the ditch before
 *        it) and settles 2 s, WALKS to it on the arrow key, stands settled 2 s, then crouches (the down key); any card up is tapped away first, as a reader does. Lessons
 *        on and lessons off. PASS: the fern's line on screen within 1 s of the crouch.
 * strip: her card up (the dew line), he is put beside the thimble and settles 2 s, crouches; from the find an in-page sampler records
 *        every frame for 2 s (her card's box with its tag, Dot's sprite, every HUD piece showing); stills 0.1 s apart. PASS: (2) no
 *        frame-to-frame move of her card over her rest ease's step (1 - exp(-dt/160)) of what it has left to go, +1 px; (3) no HUD
 *        piece showing (opacity > 0.05) over her card or her in any frame.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const [root, outDir, portArg, which = 'both'] = process.argv.slice(2);
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('playwright');
const port = Number(portArg || 5420);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const L36 = '/src/game/direct/level36.ts';
const ORIENTS = [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }];
let fails = 0;
const say = (s) => console.log(s);

async function open(orient, lessons) {
  const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', (e) => say(`  pageerror: ${e.message.slice(0, 160)}`));
  await page.goto(`http://127.0.0.1:${port}/?layout=1${lessons ? '' : '&lessons=off'}`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  for (let k = 0; k < 4; k++) { await page.evaluate(() => window.__play('3-6')); await sleep(5000); if (await page.evaluate(() => !!window.__engine?.())) break; }
  await sleep(4000);
  const LINES = await page.evaluate(async (m) => Object.values((await import(m)).LINES_36), L36);
  const X = await page.evaluate(async (m) => (await import(m)).X, L36);
  const stand = (x) => page.evaluate(async ([x, m]) => { const q = await import(m); const e = window.__engine(); const p = e.player; p.x = x; p.y = q.pathY(x); p.vx = 0; p.vy = 0; p.grounded = true; e.lives = 9; p.hp = p.maxHp ?? 3; }, [x, L36]);
  const px = () => page.evaluate(() => window.__engine().player.x);
  // (every card up tapped away, as a reader does: her lines and the lesson cards)
  // (her card: tapped on its words' corner, never on its Skip tips button; a lesson card by its own words)
  const clear = async () => {
    for (let k = 0; k < 8; k++) {
      let hit = false;
      const b = await page.evaluate(() => { const el = [...document.querySelectorAll('.dg-bub')].find((e) => getComputedStyle(e).opacity !== '0' && e.getBoundingClientRect().width > 0); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left + 24, y: r.top + 18 }; });
      if (b) { await page.mouse.click(b.x, b.y); hit = true; await sleep(600); }
      for (const t of ['Tap here when you', 'Got it']) { const c = page.getByText(t, { exact: false }).first(); if (await c.isVisible().catch(() => false)) { await c.click({ timeout: 1500 }).catch(() => {}); hit = true; await sleep(500); } }
      if (!hit) break;
    }
  };
  return { ctx, page, LINES, X, stand, px, clear };
}

if (which === 'fern' || which === 'both') for (const orient of ORIENTS) for (const lessons of [true, false]) {
  const { ctx, page, LINES, X, stand, px, clear } = await open(orient, lessons);
  const words = { wrong: LINES.find((t) => t.startsWith('Nope')), rude: LINES.find((t) => t.startsWith('See? Rude')) };
  for (const [name, fx] of [['wrong', X.wrong1], ['rude', X.rude1]]) {
    // (put down on the path up to 260 px before it, past the last ditch before it: he walks the rest, or stands if he is there)
    const ditch = Math.max(-Infinity, ...X.ditches.filter((d) => d < fx));
    await stand(Math.max(fx - 260, ditch + 100)); await sleep(2000); await clear();
    await page.keyboard.down('ArrowRight');
    for (let t = Date.now(); Date.now() - t < 8000 && (await px()) < fx - 40; ) await sleep(30);
    await page.keyboard.up('ArrowRight');
    await sleep(2000); await clear(); await sleep(300);
    const at0 = Math.round(await px());
    await page.keyboard.down('ArrowDown');
    const t0 = Date.now();
    let at = null;
    while (Date.now() - t0 < 3000 && at === null) { if (await page.getByText(words[name], { exact: false }).first().isVisible().catch(() => false)) at = Date.now() - t0; else await sleep(50); }
    await sleep(Math.max(0, 1500 - (Date.now() - t0)));
    await page.keyboard.up('ArrowDown');
    const puffed = await page.evaluate((x) => { const e = window.__engine(); const i = e.currentStage.searchFerns.findIndex((f) => f.x === x); return (e.fernRuns?.[i]?.puffAt ?? 0) > 0; }, fx);
    const ok = at !== null && at <= 1000;
    if (!ok) fails++;
    say(`fern ${orient.id} lessons=${lessons ? 'on' : 'off'} ${name} x ${fx}: walked to ${at0}, crouch counted ${puffed}, "${words[name]}" on screen ${at === null ? 'NEVER in 3 s' : `after ${at} ms`} ${ok ? 'PASS' : 'FAIL'}`);
    await page.screenshot({ path: path.join(outDir, `fern-${name}-${orient.id}-lessons-${lessons ? 'on' : 'off'}.png`) });
    await clear();
  }
  await ctx.close();
}

if (which === 'strip' || which === 'both') for (const orient of ORIENTS) {
  const { ctx, page, LINES, X, stand, clear } = await open(orient, false);
  const dew = LINES.find((t) => t.startsWith('That was just dew'));
  await clear(); await stand(X.sayDew + 20);
  let up = false;
  for (let k = 0; k < 40 && !up; k++) { up = await page.getByText(dew, { exact: false }).first().isVisible().catch(() => false); if (!up) await sleep(200); }
  await stand(X.thimble - 30); await sleep(2000);
  up = await page.getByText(dew, { exact: false }).first().isVisible().catch(() => false);
  say(`strip ${orient.id}: her card up before the find: ${up}`);
  // the sampler: every frame from the find, 2 s
  await page.evaluate(() => {
    const vis = (el) => { let o = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none') return 0; o *= Number(cs.opacity); } return o; };
    const box = (el) => { const r = el.getBoundingClientRect(); let b = { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }; for (const c of el.querySelectorAll('*')) { if (vis(c) <= 0.05) continue; const q = c.getBoundingClientRect(); if (q.width > 0 && q.height > 0) b = { x0: Math.min(b.x0, q.left), y0: Math.min(b.y0, q.top), x1: Math.max(b.x1, q.right), y1: Math.max(b.y1, q.bottom) }; } return b; };
    window.__strip = { rows: [], t0: -1 };
    const tick = (now) => {
      const e = window.__engine?.();
      const found = !!e && e.currentStage.collectibles.some((c) => c.type === 'relic' && c.collected);
      const S = window.__strip;
      if (found && S.t0 < 0) S.t0 = now;
      if (S.t0 >= 0) {
        const bub = document.querySelector('.dg-bub');
        const dot = [...document.querySelectorAll('.dg-dot, .dg-perch')].filter((d) => vis(d) > 0.05).map((d) => { const r = d.getBoundingClientRect(); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }; })[0] ?? null;
        const hud = [];
        for (const el of document.querySelectorAll('.vh-score .vh-plate, .vh-score .vh-delta, .vh-count-chip, .vh-medal-wrap, .vh-card, .vh-stage')) {
          const o = vis(el);
          if (o <= 0.05) continue;
          const r = el.getBoundingClientRect();
          if (r.width > 0) hud.push({ k: el.className.split(' ').slice(0, 2).join('.'), o: +o.toFixed(2), x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, text: (el.textContent || '').slice(0, 30) });
        }
        S.rows.push({ t: now - S.t0, card: bub && vis(bub) > 0.05 ? box(bub) : null, dot, hud });
      }
      if (S.t0 < 0 || now - S.t0 < 2000) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.keyboard.down('ArrowDown');
  const shots = [];
  for (let t = Date.now(); Date.now() - t < 6000; ) { const s = await page.evaluate(() => window.__strip.t0); if (s >= 0) break; await sleep(10); }
  for (let i = 0; i < 6; i++) {
    const t = await page.evaluate(() => performance.now() - window.__strip.t0);
    const f = path.join(outDir, `strip-${i}-${orient.id}.png`);
    await page.screenshot({ path: f });
    shots.push(`${path.basename(f)} at ${Math.round(t)} ms`);
    const want = (i + 1) * 100;
    for (;;) { const t2 = await page.evaluate(() => performance.now() - window.__strip.t0); if (t2 >= want) break; await sleep(5); }
  }
  await page.keyboard.up('ArrowDown');
  await sleep(1500);
  await page.screenshot({ path: path.join(outDir, `strip-after-${orient.id}.png`) });
  const rows = await page.evaluate(() => window.__strip.rows);
  fs.writeFileSync(path.join(outDir, `strip-${orient.id}.json`), JSON.stringify(rows));
  say(`strip ${orient.id}: ${rows.length} frames sampled over ${rows.length ? Math.round(rows.at(-1).t) : 0} ms; stills: ${shots.join(', ')}`);
  // (2) her card's moves, frame to frame, against her rest ease's step of what it has left (to where it ends)
  const cards = rows.filter((r) => r.card);
  const end = cards.at(-1)?.card;
  let worst = { over: -Infinity }, jumps = 0, maxMove = 0;
  for (let i = 1; i < cards.length; i++) {
    const a = cards[i - 1], b = cards[i], dt = b.t - a.t;
    const moved = Math.hypot(b.card.x0 - a.card.x0, b.card.y0 - a.card.y0);
    const left = Math.hypot(end.x0 - a.card.x0, end.y0 - a.card.y0);
    const step = left * (1 - Math.exp(-dt / 160)) + 1;
    maxMove = Math.max(maxMove, moved);
    if (moved > step) { jumps++; if (moved - step > worst.over) worst = { over: moved - step, moved, step, t: Math.round(b.t), from: [Math.round(a.card.x0), Math.round(a.card.y0)], to: [Math.round(b.card.x0), Math.round(b.card.y0)] }; }
  }
  // the 0.1 s strip, as the brief reads it: her card at 0, 100 .. 500 ms
  const at = (ms) => cards.reduce((p, r) => (Math.abs(r.t - ms) < Math.abs(p.t - ms) ? r : p), cards[0]);
  const strip = [0, 100, 200, 300, 400, 500].map((ms) => { const r = at(ms); return `${ms}ms:(${Math.round(r.card.x0)},${Math.round(r.card.y0)})`; });
  say(`strip ${orient.id} (2) card: ${cards.length} frames with her card; largest frame move ${maxMove.toFixed(1)} px; frames over her rest ease's step: ${jumps}${jumps ? ` worst ${JSON.stringify(worst)}` : ''}; at 0.1 s: ${strip.join(' ')} ${jumps ? 'FAIL' : 'PASS'}`);
  if (jumps || !cards.length) fails++;
  // (3) any HUD piece showing over her card or her
  const meet = (a, b) => a && b && a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  const over = [];
  for (const r of rows) for (const h of r.hud) { if (meet(h, r.card)) over.push(`${Math.round(r.t)}ms ${h.k} "${h.text}" over her card`); if (meet(h, r.dot)) over.push(`${Math.round(r.t)}ms ${h.k} over Dot`); }
  say(`strip ${orient.id} (3) HUD over her card or her: ${over.length} frame-pieces${over.length ? `: ${over.slice(0, 6).join('; ')}${over.length > 6 ? ' ...' : ''}` : ''} ${over.length ? 'FAIL' : 'PASS'}`);
  if (over.length) fails++;
  await ctx.close();
}
await browser.close();
try { process.kill(-vite.pid); } catch { /* */ }
say(`fails ${fails}`);
console.log(`EXIT ${fails ? 1 : 0}`);
process.exit(fails ? 1 : 0);
