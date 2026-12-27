/**
 * TWO THUMBS ON THE REAL PAGE (touchGestures.ts takesOver; DIRECT-63's find, 2026-12-24), by real touch events, both ways up, steering left- and right-handed:
 *   npx vite --port 5391 --host 127.0.0.1 --strictPort      (another window)
 *   node tools/qa/twoThumbs.mjs [port] [stage] [stills dir]      (about 2 minutes)
 * The dead thumb: the other hand's rests, slides up and stays; the steering hand's pushes sideways: he must run, run on when the other lifts, turn, and stop as it lifts. And what always worked: one
 * thumb runs him; a flick beside it jumps and he runs on; a tap beside it punches; the other hand's thumb steers alone. Exit 1 when anything is red.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port = '5391', stage = '1-1', out = ''] = process.argv.slice(2); let red = 0, all = 0;
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
for (const [shape, W, H] of [['upright', 390, 844], ['sideways', 844, 390]]) for (const hand of ['left', 'right']) {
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
  const slide = async (id, dx, dy, ms) => { const [x, y] = on.get(id), n = Math.max(1, Math.round(ms / 25)); for (let i = 1; i <= n; i++) { on.set(id, [x + (dx * i) / n, y + (dy * i) / n]); await send('touchMove'); await wait(25); } };
  const hero = () => page.evaluate(() => { const e = window.__engine(), p = e.player, q = e.input.state; return { x: p.x, y: p.y, vx: p.vx, vy: p.vy, g: p.grounded, dir: q.right ? 1 : q.left ? -1 : 0, atk: !!(p.punching || p.kicking || p.attackTimer > 0 || e.atk) }; });
  // (his quickest way up since the watch began, frame by frame on the page: a stroke may outlast its own hop here)
  const watch = () => page.evaluate(() => { window.__up = 0; const id = (window.__upN = (window.__upN ?? 0) + 1), f = () => { if (id !== window.__upN) return; window.__up = Math.min(window.__up, window.__engine?.()?.player?.vy ?? 0); requestAnimationFrame(f); }; f(); }), rose = () => page.evaluate(() => Math.round(window.__up));
  const home = async () => { for (const id of [...on.keys()]) await up(id); await page.evaluate((q) => { const e = window.__engine(); e.lives = 9; e.player.invincibleTimer = 1e9; for (const o of e.obstacles ?? []) if (o && 'x' in o && Math.abs(o.x - q.x) < 900) o.x = -9999; Object.assign(e.player, { x: q.x, y: q.y, vx: 0, vy: 0 }); }, spot); await wait(500); };
  const say = (ok, what, h) => { all++; if (!ok) red++; console.log(`  ${ok ? 'ok ' : 'RED'} ${shape}, ${hand} hand: ${what}${ok ? '' : ` ${JSON.stringify(h)}`}`); };
  const L = [70, H * 0.7], R = [W - 80, H * 0.68]; let h;
  await home(); await down(1, ...R); await wait(400); await slide(1, 0, -80, 200); await wait(500); const x0 = (await hero()).x; await down(2, ...L); await slide(2, 50, 0, 200); await wait(500);
  h = await hero(); say(h.dir === s && (h.x - x0) * s > 40, 'the other thumb rested and slid up; this one pushes, and he runs', h);
  if (out) { fs.mkdirSync(out, { recursive: true }); await page.screenshot({ path: `${out}/${shape}-${hand}.jpg`, type: 'jpeg', quality: 80 }); }
  await up(1); await wait(200); h = await hero(); say(h.dir === s, 'the other lifts, and he runs on', h);
  await slide(2, -90, 0, 200); await wait(300); h = await hero(); say(h.dir === -s, 'it pushes back, and he turns', h);
  await up(2); await wait(300); h = await hero(); say(h.dir === 0, 'it lifts, and he stops', h);
  await home(); await down(1, ...L); await slide(1, 50, 0, 150); await wait(250); h = await hero(); say(h.dir === s, 'one thumb runs him', h);
  await watch(); await down(2, ...R); await slide(2, 0, -90, 75); await wait(150); let vy = await rose(); await up(2); h = await hero(); say(vy < -60 && h.dir === s, 'a flick beside it jumps, and he runs on', { ...h, rose: vy });
  await home(); await down(1, R[0] - 60, R[1]); await slide(1, 50, 0, 150); await wait(300); h = await hero(); say(h.dir === s, 'the other hand\'s thumb steers alone', h);
  await watch(); await down(2, L[0] + 50, L[1]); await slide(2, -30, -90, 50); await slide(2, -30, -10, 50); await wait(150); vy = await rose(); h = await hero(); say(vy < -60 && h.dir === s, 'and a flick that bends over beside it, held, jumps and does not turn him', { ...h, rose: vy });
  // the hand that holds the phone, at the edge: the thumb runs him from either half all the same
  for (const [gx, from, w] of [[8, 80, 'its own half'], [8, W - 130, 'the other half'], [W - 8, 80, 'its own half, held on the far side']]) { await home(); await down(9, gx, H * 0.45); await wait(900); await down(1, from, H * 0.7); await slide(1, 50, 0, 150); await wait(300); h = await hero(); say(h.dir === s, `a hand grips the edge at ${gx}, a thumb pushes on ${w}`, h); await up(1); await wait(200); h = await hero(); say(h.dir === 0, 'and lifts, and he stops', h); }
  await home(); await ctx.close();
}
await browser.close(); console.log(`${all - red} of ${all} right`); process.exit(red ? 1 : 0);
