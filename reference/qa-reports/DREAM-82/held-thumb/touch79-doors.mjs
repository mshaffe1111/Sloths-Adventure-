/** 7-9 WHOLE, IN THE REAL APP, BY REAL TOUCHES (no toy page). In a checkout of the level's hash, with its dev server running (npx vite --port 5260 --host 127.0.0.1):
 *    node <this file> up|side|both petals|calm <a word for the printout> [folder for pictures]        APP79=<url> for another address
 *  `petals`: goes for them, as a child does. `calm`: wants none. It prints the time at each hall, how long the thumb was off and for what, and the card at the end */
import { createRequire } from 'node:module';
import fs from 'node:fs';
const PET = process.argv[3] !== 'calm', TAG = process.argv[4] ?? 'x'; const { chromium } = createRequire(process.cwd() + '/package.json')('playwright');
const URL79 = process.env.APP79 ?? 'http://127.0.0.1:5260/', S = process.argv[5] ? process.argv[5].replace(/\/?$/, '/') : ''; if (S) fs.mkdirSync(S, { recursive: true });
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
await Promise.all([['up', 390, 844], ['side', 844, 390]].filter((q) => !process.argv[2] || process.argv[2] === 'both' || q[0] === process.argv[2]).map(async ([n, W, H]) => {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(); page.on('crash', () => console.log(n, 'CRASH')); page.on('close', () => console.log(n, 'closed')); page.on('pageerror', (e) => console.log(n, 'PAGEERROR', e.message.slice(0, 300)));
  await page.addInitScript(() => { window.ENG = () => (typeof window.__engine === 'function' ? window.__engine() : window.__engine); });
  await page.goto(URL79 + '?fixture=golem-hall', { timeout: 120000 });
  if (process.env.REAL) { await page.waitForFunction(() => window.__play, null, { timeout: 90000 }); await page.waitForTimeout(2500); console.log(n, 'real 7-9', process.env.REAL, await page.evaluate(async (set) => { const D = await import('/src/game/difficulty.ts'); D.setDifficulty(set); window.__play('7-9'); await new Promise((r) => setTimeout(r, 4000)); return 'set'; }, process.env.REAL)); }
  await page.waitForFunction(() => window.ENG?.()?.pieces?.some((q) => q.kind === 'hall') && window.ENG().player.grounded, null, { timeout: 60000 });
  await page.evaluate(async (PET) => {
    const M = await import('/src/game/hall.ts'), B = await import('/src/game/brow.ts');
    const want = window.__want = { d: 0, hop: 0 }; window.__down = false;
    let hopAt = 0; const why = window.__why = {}; let was = -1, run = 0; window.__long = 0; window.__off = 0;
    const count = (e, h) => { const dt = e.gameTime - was; was = e.gameTime; if (dt <= 0 || dt > 1) return; if (window.__down || !e.player.grounded || !(h.log.length || h.inBrow) || h.brow?.run.done) { run = 0; return; }
      let w; if (h.inBrow) { const q = h.brow.run; w = !q.part ? 'brow, shown a part' : q.back > 0 ? 'brow, too far' : q.part.t < B.breathOf(q) ? 'brow, fingertips' : 'brow, he sinks'; } else { const s = h.runs[h.now], x = e.player.x - h.rows[h.now].x; w = !s ? '?' : s.ride ? 'ride ' + s.ride.ph : s.three.every((q) => Math.abs(q.x - x) < 130) ? 'all there' : 'the three come'; }
      why[w] = (why[w] ?? 0) + dt; window.__off += dt; run += dt; window.__long = Math.max(window.__long, run); };
    const go = (d) => { want.d = Math.sign(d); }; const hop = () => { if (performance.now() > hopAt) { hopAt = performance.now() + 700; want.hop++; } };
    window.__doors=[]; let dh=-1, dd=null; const dl=()=>{ requestAnimationFrame(dl); const e=window.ENG(), h=e.pieces?.find((q)=>q.kind==='hall'); if(!h) return; const k=h.inBrow?9:h.now; if(k!==dh){ if(dh>=0) dd={into:k, down:window.__down, t:e.gameTime, x:e.player.x}; dh=k; } if(dd && !h.way && Math.abs(e.player.vx)>20){ window.__doors.push({...dd, after:+(e.gameTime-dd.t).toFixed(2), stillDown:window.__down}); dd=null; } }; dl();
    window.__iv = setInterval(() => {
      const e = window.ENG(), h = e.pieces.find((q) => q.kind === 'hall'); if (!h) return; count(e, h);
      if (h.inBrow) { const q = h.brow.run, b0 = h.brow, x = e.player.x - b0.at.x; if (q.done) return go(0);
        const side = q.three.reduce((a, z) => a + Math.sign(z.x - x), 0) > 0 ? 1 : -1, t = q.part?.t ?? 0, w = B.breathOf(q), aim = !q.part || t < w - 0.7 ? 0 : q.y > q.n * B.BROW.notch + 6 ? B.levelAt(q.n, side, B.gripAt(q)) : B.levelAt(q.n, -B.PARTS[q.n][1]); return go(Math.abs(aim - x) < 12 ? 0 : aim - x); }
      const r = h.rows[h.now], s = h.runs[h.now]; if (!s) return; const x = e.player.x - r.x, w = M.wayOut(r, s.pieces, s.g, x), c = w?.next ?? null, on = M.hisPiece(r, s, x);
      const up = (q) => e.player.y - q.y, pet = !PET ? null : h.petals.filter((q) => !q.got && q.t > 0 && Math.abs(q.x - e.player.x) < 150 && (q.run || (up(q) > -10 && up(q) < 95))).sort((a, b) => (a.run && b.run ? Math.abs(up(a) - 42) - Math.abs(up(b) - 42) : Math.abs(a.x - e.player.x) - Math.abs(b.x - e.player.x)))[0];
      if (pet && (s.ride || on)) { const d = pet.x - e.player.x; return go(Math.abs(d) < 14 ? 0 : d); }
      if (s.ride) return go(0);
      if (r.stair && s.g === r.floors - 1 && w?.rides) return go(1); if (c === null) { const d = r.out[0]; if (e.player.grounded && x > 0 && x < M.wide(r) && M.wayAt(r, s, x + d * 34) === null) hop(); return go(d); }
      const mid = M.left(c) + M.HALL.piece / 2, here = on !== null && on.c === c;
      go(Math.abs(mid + 30 - x) < 14 || (here && s.three.every((z) => Math.abs(z.x - x) < 130)) ? 0 : mid + 30 - x);
    }, 16);
  }, PET);
  // THE HAND: real touches. One finger low at the left pushes him along; another at the right flicks up for a hop
  const cdp = await ctx.newCDPSession(page), send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints }), R = { x: W * 0.75, y: H * 0.8, id: 2 };
  let held = null, dir = 0, hops = 0, over = false;
  const hand = (async () => { while (!over) {
    const w = await page.evaluate(() => ({ ...window.__want })).catch(() => null); if (!w) break;
    if (w.d !== dir) {
      if (held) { await send('touchEnd', []); held = null; }
      if (w.d) { const L = (dx) => ({ x: W * 0.3 + dx, y: H * 0.8, id: 1 }); await send('touchStart', [L(0)]); for (let q = 14; q <= 56; q += 14) await send('touchMove', [(held = L(w.d * q))]); }
      dir = w.d; await page.evaluate((v) => { window.__down = v; }, !!held);
    }
    if (w.hop > hops) { hops = w.hop; const at = (d) => (held ? [held, { ...R, y: R.y - d }] : [{ ...R, y: R.y - d }]); await send('touchStart', at(0)); await send('touchMove', at(25)); await send('touchMove', at(50)); await page.waitForTimeout(250); await send('touchEnd', held ? [held] : []); }
    await page.waitForTimeout(12);
  } })().catch((e) => console.log(n, 'HAND', e.message.slice(0, 200)));
  const t0 = Date.now(); let k = 0, last = -1, end = 0;
  while (Date.now() - t0 < 420000) {
    const q = await page.evaluate(() => { const e = window.ENG(), h = e.pieces.find((q) => q.kind === 'hall'); return { t: e.gameTime, now: h?.inBrow ? 9 : h?.now, over: e.isGameOver || e.isVictory || e.over, done: h?.brow?.run.done ?? 0, text: [...document.querySelectorAll('#root *')].filter((q) => q.children.length === 0 && q.textContent.trim()).map((q) => q.textContent.trim()).join(' | ').slice(0, 160) }; });
    if (q.now !== last) { console.log(n, q.t.toFixed(1), 'hall', q.now, q.text, await page.evaluate(() => window.ENG().currentStage.config.id + ' easy ' + window.ENG().pieceHost.easy)); last = q.now; }
    if (S && k % 3 === 0) await page.screenshot({ path: `${S}${n}-${String(k / 3).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); k++;
    if (q.done && !end) { end = Date.now(); console.log(n, 'whole at', q.t); console.log(TAG, PET ? 'petals' : 'calm', n, await page.evaluate(() => { const h = window.ENG().pieces.find((q) => q.kind === 'hall'), t = window.ENG().gameTime; return `at ${t.toFixed(1)} s: thumb off ${window.__off.toFixed(1)} s = ${(100 * window.__off / t).toFixed(0)} in 100 so far, longest ${window.__long.toFixed(1)}, petals ${h.caught}, slides ${h.brow.run.lost}; ` + Object.entries(window.__why).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v.toFixed(1)).join('; '); })); }
    if (end && Date.now() - end > 22000) { console.log('DOORS', JSON.stringify(await page.evaluate(() => window.__doors))); console.log(TAG, PET ? 'petals' : 'calm', n, 'after the end:', q.text); over = true; await hand; break; }
    await page.waitForTimeout(1200);
  }
}));
await b.close();
