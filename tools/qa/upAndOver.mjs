/**
 * UP AND OVER ON THE REAL PAGE (touchGestures.ts flies, curls, settles; 2026-12-24), by real touch events, both ways up, steering left- and right-handed:
 *   npx vite --port 5391 --host 127.0.0.1 --strictPort      (another window)
 *   node tools/qa/upAndOver.mjs [port] [stage] [stills dir]      (about 5 minutes; SHAPE=upright or sideways for one)
 * One finger from the steering half, just past the middle and the other half: flicks up, waits or not, goes 60 px over and holds: one jump, and he goes that way. The flick's own curl, lifted at once: he goes
 * nowhere. A running thumb flicks and slides back: he turns. A quick stroke across with something to kick: a kick, no jump. Exit 1 when anything is red.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port = '5391', stage = '1-1', out = ''] = process.argv.slice(2); let red = 0, all = 0;
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
for (const [shape, W, H] of [['upright', 390, 844], ['sideways', 844, 390]].filter((q) => !process.env.SHAPE || q[0] === process.env.SHAPE)) for (const hand of ['left', 'right']) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), wait = (ms) => page.waitForTimeout(ms);
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await page.addInitScript((h) => { localStorage.setItem('sloth_ctl_style', 'screen'); localStorage.setItem('sloth_ctl_hand', h); }, hand);
  page.on('pageerror', (e) => { if (!/AudioParam/.test(e.message)) { red++; console.log('  page error', e.message.slice(0, 160)); } });
  await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=1`, { timeout: 200000 });
  await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 200000 });
  // (one start at a time: a second one while the level still loads takes it down again under us)
  for (let k = 0; k < 4; k++) { await page.evaluate((q) => window.__play?.(q, 1), stage).catch(() => {}); if (await page.waitForFunction((q) => window.__engine?.()?.currentStage?.config?.id === q && window.__engine().player?.grounded, stage, { timeout: 40000 }).then(() => true, () => false)) break; }
  await page.waitForFunction(() => window.__engine?.()?.player?.grounded, null, { timeout: 60000 }); await wait(2500);
  const spot = await page.evaluate(() => { const e = window.__engine(), f = e.platforms.filter((q) => q.type === 'solid' && q.width > 700).sort((a, b) => Math.abs(a.x - e.player.x) - Math.abs(b.x - e.player.x))[0]; return { x: f.x + f.width / 2, y: f.y }; });
  const cdp = await ctx.newCDPSession(page), on = new Map(), X = (x) => (hand === 'left' ? x : W - x), s = hand === 'left' ? 1 : -1;
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...on].map(([id, [x, y]]) => ({ id, x: X(x), y })) });
  const down = async (id, x, y) => { on.set(id, [x, y]); await send('touchStart'); }, up = async (id) => { const [x, y] = on.get(id); on.delete(id); /* (a touchEnd lifts the fingers it names; one left out of the next event is NOT lifted) */ await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id, x: X(x), y }] }); };
  // (a stroke keeps its own clock: each point waits for its moment, however long the one before took to send)
  const slide = async (id, dx, dy, ms) => { const [x, y] = on.get(id), n = Math.max(1, Math.round(ms / 34)), t0 = performance.now(); for (let i = 1; i <= n; i++) { on.set(id, [x + (dx * i) / n, y + (dy * i) / n]); await send('touchMove'); const rest = t0 + (ms * i) / n - performance.now(); if (rest > 1) await new Promise((r) => setTimeout(r, rest)); } };
  const hero = () => page.evaluate(() => { const e = window.__engine(), p = e.player, q = e.input.state; return { x: p.x, y: p.y, vx: p.vx, vy: p.vy, g: p.grounded, dir: q.right ? 1 : q.left ? -1 : 0, atk: !!(p.punching || p.kicking || p.attackTimer > 0 || e.atk) }; });
  // (frame by frame on the page: his quickest way up, how often he left the ground upward, whether he kicked or punched, and which ways he was sent)
  const watch = () => page.evaluate(() => { const w = (window.__w = { up: 0, jumps: 0, kick: 0, punch: 0, ways: [] }), f = () => { if (w !== window.__w) return; const e = window.__engine?.(), p = e?.player, q = e?.input?.state; if (p) { if (p.vy < -60 && !(w.last < -60)) w.jumps++; w.last = p.vy; w.up = Math.min(w.up, p.vy); if (q.kickPressed || p.kicking || p.kickTimer > 0) w.kick = 1; if (q.punchPressed || p.punching || p.punchTimer > 0) w.punch = 1; const d = q.right ? 1 : q.left ? -1 : 0; if (d && w.ways[w.ways.length - 1] !== d) w.ways.push(d); } requestAnimationFrame(f); }; f(); }), saw = () => page.evaluate(() => ({ ...window.__w, up: Math.round(window.__w.up) }));
  const near = (on) => page.evaluate((v) => { const q = window.__engine().input; if (v) Object.defineProperty(q, 'kickNear', { get: () => true, set() {}, configurable: true }); else { delete q.kickNear; q.kickNear = false; } }, on);
  const home = async () => { for (const id of [...on.keys()]) await up(id); await page.evaluate((q) => { const e = window.__engine(); e.lives = 9; e.player.invincibleTimer = 1e9; for (const o of e.obstacles ?? []) if (o && 'x' in o && Math.abs(o.x - q.x) < 900) o.x = -9999; Object.assign(e.player, { x: q.x, y: q.y, vx: 0, vy: 0 }); }, spot); await wait(500); };
  const say = (ok, what, h) => { all++; if (!ok) red++; console.log(`  ${ok ? 'ok ' : 'RED'} ${shape}, ${hand} hand: ${what}${ok ? '' : ` ${JSON.stringify(h)}`}`); };
  // (what the page itself got, by its own clock: a slow machine makes a stroke longer than it was asked for, and a curl that lifts later than 150 ms after the rise is a push)
  await page.evaluate(() => { window.__t = []; for (const n of ['touchstart', 'touchmove', 'touchend']) window.addEventListener(n, (e) => { const c = e.changedTouches[0]; if (n === 'touchstart') window.__t.length = 0; window.__t.push([performance.now(), c.clientX, c.clientY]); }, true); });
  const after = () => page.evaluate(() => { const t = window.__t; let k = 0; for (let i = 1; i < t.length; i++) if (t[i - 1][2] - t[i][2] > 8) k = i; return Math.round(t[t.length - 1][0] - t[k][0]); });
  const y = H * 0.7, spots = [[W * 0.3, 'steering half'], [W * 0.5 + 8, 'just past the middle'], [W * 0.74, 'other half']]; let k = 0;
  for (const [x, where] of spots) for (const d of [1, -1]) {
    for (const [up_, rest] of [[51, 0], [51, 60], [85, 0], [85, 150], [150, 0]]) for (const lean of [34, 120]) {
      await home(); await watch(); const x0 = (await hero()).x; await down(1, x, y); await slide(1, 0, -56, up_); if (rest) await wait(rest); await slide(1, d * 60, 0, lean); await wait(420); const h = await hero(), w = await saw(); if (out && !k++) await page.screenshot({ path: `${out}/up-and-over-${shape}-${hand}.png` }); await up(1); await wait(80); const e = await hero();
      const way = d * s; say(w.jumps === 1 && h.dir === way && (h.x - x0) * way > 25 && e.dir === 0 && !w.kick && !w.punch, `${where}, up in ${up_} ms, ${rest} ms later 60 px ${d > 0 ? 'right' : 'left'} in ${lean}, held: one jump, and he goes that way (${Math.round((h.x - x0) * way)} px in the air so far)`, { h, w, e });
    }
    if (where !== 'steering half') { let ms = 999, h, w, x0; for (let n = 0; n < 6 && ms > 130; n++) { await home(); await watch(); x0 = (await hero()).x; await down(1, x, y); await slide(1, 0, -70, 60); await slide(1, d * 50, -4, 50); await up(1); ms = await after(); await wait(500); h = await hero(); w = await saw(); } say(ms <= 130 && w.jumps === 1 && !w.ways.length && Math.abs(h.x - x0) < 4, `${where}, the curl ${d > 0 ? 'right' : 'left'}, lifted ${ms} ms after the rise: one jump, straight up`, { h, w }); }
    { await home(); await watch(); await down(1, x, y); await slide(1, d * 36, 0, 60); await wait(200); await slide(1, 0, -56, 51); await slide(1, -d * 90, 0, 34); await wait(420); const h = await hero(), w = await saw(); await up(1); await wait(80); const e = await hero(); say(w.jumps === 1 && h.dir === -d * s && e.dir === 0, `${where}, runs ${d > 0 ? 'right' : 'left'}, flicks up and slides back at once: one jump, and he turns`, { h, w, e }); }
  }
  for (const two of [false, true]) for (const d of [1, -1]) for (const ms of [68, 120]) { await home(); await near(true); if (two) { await down(1, W * 0.2, y); await slide(1, 44, 0, 120); await wait(200); } await watch(); await down(2, W * 0.74, y); await slide(2, d * 80, -18, ms); await up(2); await wait(250); const w = await saw(), h = await hero(); await near(false); say(w.kick === 1 && w.jumps === 0 && (two ? h.dir === s : !h.dir), `${two ? 'beside a running thumb' : 'alone'}, something to kick, a stroke ${d > 0 ? 'right' : 'left'} in ${ms} ms: a kick, no jump`, { h, w }); }
  await home(); await ctx.close();
}
await browser.close(); console.log(`${all - red} of ${all} right`); process.exit(red ? 1 : 0);
