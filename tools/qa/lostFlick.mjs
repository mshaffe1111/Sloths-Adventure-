/**
 * THE LOST FLICK (ENG-W5JOIN, 12-24): one thumb runs him, the other flicks up beside it, 40 times, with LOAD busy programs beside it; a flick that does not jump prints the touches the page really got.
 *   copy it to tools/qa/lostFlick.mjs, then: npx vite --port 5391 --host 127.0.0.1 --strictPort   and   LOAD=16 node tools/qa/lostFlick.mjs 5391 1-1
 * On an overloaded machine (load 10 on 4 cores, a 75 ms flick took 180 to 290 ms): e689f7012 (before the thumb cure) lost 4 of 56, with the cure 0 of 56; but twoThumbs.mjs lost 3 of 128 with it.
 * The cause (ENG-W6LIGHTS): with jump help off, as it is unless chosen, a flick slower than 0.6 px/ms that stayed on the glass did nothing. 0 of 80 lost since, at LOAD 16 and 24.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port = '5391', stage = '1-1', out = ''] = process.argv.slice(2); let red = 0, all = 0;
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
for (const [shape, W, H] of [['upright', 390, 844]]) for (const hand of ['left']) {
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
  const down = async (id, x, y) => { on.set(id, [x, y]); await send('touchStart'); }, up = async (id) => { const [x, y] = on.get(id); on.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id, x: X(x), y }] }); };
  const slide = async (id, dx, dy, ms) => { const [x, y] = on.get(id), n = Math.max(1, Math.round(ms / 25)); for (let i = 1; i <= n; i++) { on.set(id, [x + (dx * i) / n, y + (dy * i) / n]); await send('touchMove'); await wait(25); } };
  const hero = () => page.evaluate(() => { const e = window.__engine(), p = e.player, q = e.input.state; return { x: p.x, y: p.y, vx: p.vx, vy: p.vy, g: p.grounded, dir: q.right ? 1 : q.left ? -1 : 0, atk: !!(p.punching || p.kicking || p.attackTimer > 0 || e.atk) }; });
  // (his quickest way up since the watch began, frame by frame on the page: a stroke may outlast its own hop here)
  const watch = () => page.evaluate(() => { window.__up = 0; const id = (window.__upN = (window.__upN ?? 0) + 1), f = () => { if (id !== window.__upN) return; window.__up = Math.min(window.__up, window.__engine?.()?.player?.vy ?? 0); requestAnimationFrame(f); }; f(); }), rose = () => page.evaluate(() => Math.round(window.__up));
  const home = async () => { for (const id of [...on.keys()]) await up(id); await page.evaluate((q) => { const e = window.__engine(); e.lives = 9; e.player.invincibleTimer = 1e9; for (const o of e.obstacles ?? []) if (o && 'x' in o && Math.abs(o.x - q.x) < 900) o.x = -9999; Object.assign(e.player, { x: q.x, y: q.y, vx: 0, vy: 0 }); }, spot); await wait(500); };
  const say = (ok, what, h) => { all++; if (!ok) red++; console.log(`  ${ok ? 'ok ' : 'RED'} ${shape}, ${hand} hand: ${what}${ok ? '' : ` ${JSON.stringify(h)}`}`); };
  const L = [70, H * 0.7], R = [W - 80, H * 0.68]; let h;
  await page.evaluate(() => { window.__ev = []; for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'pointerdown', 'pointerup', 'pointercancel']) window.addEventListener(n, (e) => window.__ev.push(`${n}@${Math.round(performance.now())}(${Math.round(e.timeStamp)})${e.changedTouches ? [...e.changedTouches].map((q) => ` ${q.identifier}:${Math.round(q.clientX)},${Math.round(q.clientY)}`).join('') : ` ${e.pointerId}:${Math.round(e.clientY)}`}`), { capture: true, passive: true }); });
  const { spawn } = await import('node:child_process'); const load = Array.from({ length: Number(process.env.LOAD ?? 8) }, () => spawn('node', ['-e', 'while(1);'])); process.on('exit', () => load.forEach((q) => q.kill()));
  let ok = 0, bad = 0, slow = [];
  for (let k = 0; k < 40; k++) { await home(); await down(1, ...L); await slide(1, 50, 0, 150); await wait(250); await watch(); await page.evaluate(() => { window.__ev.length = 0; }); const T = Date.now(); await down(2, ...R); await slide(2, 0, -90, 75); const T2 = Date.now(); await wait(400); const vy = await rose(), ev = await page.evaluate(() => window.__ev.join('\n      ')); await up(2);
    slow.push(T2 - T); all++; if (vy < -60) ok++; else { bad++; red++; console.log(`  RED ${shape} ${hand}, flick took ${T2 - T} ms\n      ${ev}`); } }
  console.log(shape, hand, 'jumped', ok, 'missed', bad, 'flick ms', slow.join(' '));
  load.forEach((q) => q.kill()); await home(); await ctx.close();
}
await browser.close(); console.log(`${all - red} of ${all} right`); process.exit(red ? 1 : 0);
