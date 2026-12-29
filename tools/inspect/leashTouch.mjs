/**
 * THE KNOT BY REAL TOUCHES (1-10's round one in gray; ENG-W6LIGHTS, 12-26): the toy's own page at its own pace, two fingers: one steers, the other flicks up. It sets nothing in the game.
 *   TOY=leash npx vite -c tools/testlink/vite.testlink.config.ts --port 5214, then   node tools/inspect/leashTouch.mjs <out dir> [round|stand|fro|blind] [easy] [most seconds 60]
 * round: he runs round and round; stand: he stands where he is; fro: he only runs left and right on the floor; blind: right held, a flick every 1.5 to 4 s, and he must NOT get home. LATE=6: he sees it so many steps late (4), and a touch takes its time besides. Printed: how tall Pokey is (css px), what happened. Red: a page error, or `round` not home
 */
import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), [out, how = 'round', set = 'normal', most = '60'] = process.argv.slice(2), PORT = process.env.PORT ?? 5214; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(); let bad = 0;
for (const [name, W, H] of [['upright', 390, 844], ['small', 360, 640], ['sideways', 844, 390]].filter(([n]) => !process.env.ONLY || process.env.ONLY.split(',').includes(n))) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await ctx.newPage(), err = []; p.on('pageerror', (e) => err.push(e.message.slice(0, 160))); await p.goto(`http://127.0.0.1:${PORT}/`, { timeout: 120000 }); const E = 'window.__toy?.engine?.()';
  await p.waitForFunction(`${E}?.player?.grounded`, null, { timeout: 120000 }); if (set === 'easy') { await p.locator('.ft-chip').tap(); await p.getByRole('button', { name: 'Normal' }).tap(); await p.waitForTimeout(400); await p.waitForFunction(`${E}?.player?.grounded`); }
  const cdp = await ctx.newCDPSession(p), on = new Map(), send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts }), all = () => [...on].map(([id, [x, y]]) => ({ id, x, y })), sx = W * 0.22, sy = H * 0.8, fx = W * 0.78, fy = H * 0.85, up = async (id) => { if (on.has(id)) { const [x, y] = on.get(id); on.delete(id); await send('touchEnd', [{ id, x, y }]); } };
  const see = () => p.evaluate(() => { const e = window.__toy.engine(), k = e.pieces.find((q) => q.kind === 'knot'), q = e.player; return { x: q.x - k.row.x0, y: k.row.floor - q.y, hp: q.hp, mode: k.knot.mode, round: k.knot.round, t: k.knot.t, since: k.knot.since, z: e.zoom, log: k.log.map((v) => `${v.what}@${v.t.toFixed(1)}`), ...(window.__want ?? {}) }; });
  // (his eyes are in the page, after every step of the game, and see it LATE steps ago; his thumbs are outside, and take what a touch takes)
  await p.evaluate(([how, late]) => {
    const e = window.__toy.engine(), k = e.pieces.find((q) => q.kind === 'knot'), B = k.row.boughs[0], was = e.update.bind(e), saw = [], w = (window.__want = { d: 0, press: 0, n: 0 }); let leg = 0, way = 1, last = -99;
    e.update = (dt) => { was(dt); w.n++; const q = e.player; saw.push({ x: q.x, y: q.y, vx: q.vx, vy: q.vy, g: q.grounded }); if (saw.length <= late) return; const s = saw.shift(); /* (he knows he is late, and goes by where he will be) */ if (s.g) s.x += (s.vx * (late + 2)) / 30; let d = 0, up = false;
      if (how === 'fro') { if (s.x > k.row.x1 - 60) way = -1; if (s.x < k.row.x0 + 110) way = 1; d = way; } else if (how === 'blind') { d = 1; w.next ??= 60; if (w.n >= w.next) { up = true; w.next = w.n + 45 + Math.floor(75 * Math.abs(Math.sin(w.n * 12.9898))); } } else if (how === 'round') {
        const S = k.row.stumps[0], top = k.row.floor - S.up;
        // (along under the bough, one hop on to the stump, one from it on to the bough, along and off at the other end)
        if (s.g && s.y < B.y + 8) { d = -1; leg = 0; } else if (s.g && s.y < top + 8) { d = -1; if (s.x < S.x0 + 40) up = true; leg = 3; } else if (s.g) { leg = 0; d = 1; if (s.x > S.x0 - 78 && w.n - last > late + 8) { up = true; leg = 1; } } else if (leg === 1) d = 1; else if (leg === 3) d = -1; else if (s.x < B.x0 - 6) d = 0; }
      w.d = d; if (up && w.n - last > 8) { w.press++; last = w.n; leg = leg ? 2 : 1; } }; }, [how, Number(process.env.LATE ?? 4)]);
  let steer = 0, flicks = 0, last = Date.now(), shots = 0, gk = false, since = 0; const t0 = Date.now(), first = await see(); let w = first; await p.screenshot({ path: `${out}/${name}-${set}-${how}-00.png` });
  while ((Date.now() - t0) / 1000 < Number(most)) {
    w = await see(); if (w.mode === 'tied' && w.since > 1.2) break;
    if (w.d !== steer) { if (w.d) { if (!on.has(1)) { on.set(1, [sx, sy]); await send('touchStart', all()); } on.set(1, [sx + w.d * 48, sy]); await send('touchMove', all()); } else await up(1); steer = w.d; }
    if (w.press > flicks) { flicks = w.press; await up(2); on.set(2, [fx, fy]); await send('touchStart', all()); for (const k of [1, 2]) { on.set(2, [fx, fy - k * 33]); await send('touchMove', all()); } since = Date.now(); } else if (on.has(2) && Date.now() - since > 200) await up(2);
    if (w.mode === 'gk' && !gk) { gk = true; await p.waitForTimeout(90); await p.screenshot({ path: `${out}/${name}-${set}-${how}-gk.png` }); } if (Date.now() - last > Number(process.env.EVERY ?? 2500) && shots < 14) { last = Date.now(); await p.screenshot({ path: `${out}/${name}-${set}-${how}-${String(++shots).padStart(2, '0')}.png` }); } await p.waitForTimeout(8);
  }
  await up(1); await up(2); w = await see(); await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/${name}-${set}-${how}-end.png` }); const home = w.mode === 'tied', red = err.length || (how === 'round' && !home) || (how === 'blind' && set === 'normal' && home); if (red) bad++;
  console.log(`${red ? 'RED' : 'ok '} ${name} ${W}x${H} ${set} ${how}: ${home ? 'tied' : w.mode} after ${w.t.toFixed(1)} s, ${w.round.toFixed(2)} turns, ${first.hp - w.hp} hearts; Pokey ${(89 * first.z).toFixed(0)} px drawn at zoom ${first.z.toFixed(3)}; ${w.log.join(' ')} ${err}`); await ctx.close();
}
await b.close(); process.exit(bad ? 1 : 0);
