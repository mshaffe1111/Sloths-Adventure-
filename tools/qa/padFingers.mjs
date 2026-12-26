/**
 * TWO AND THREE FINGERS ON THE PAD STYLE (PadController.tsx, padControl.ts PadFingers), on the real page by real touch events, both ways up, the pad on either side:
 *   npx vite --port 5391 --host 127.0.0.1 --strictPort      (another window)
 *   node tools/qa/padFingers.mjs [port] [stage]      (about 3 minutes; exit 1 when a finger is dead)
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port = '5391', stage = '1-1'] = process.argv.slice(2), table = {}; let red = 0, all = 0;
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
for (const [shape, W, H] of [['upright', 390, 844], ['sideways', 844, 390]]) for (const side of ['left', 'right']) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), wait = (ms) => page.waitForTimeout(ms);
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await page.addInitScript((h) => { localStorage.setItem('sloth_ctl_style', 'pad'); localStorage.setItem('sloth_ctl_side', h); }, side);
  page.on('pageerror', (e) => { if (!/AudioParam/.test(e.message)) { red++; console.log('  page error', e.message.slice(0, 160)); } });
  await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=1`, { timeout: 200000 });
  await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 200000 });
  for (let k = 0; k < 4; k++) { await page.evaluate((q) => window.__play?.(q, 1), stage).catch(() => {}); if (await page.waitForFunction((q) => window.__engine?.()?.currentStage?.config?.id === q && window.__engine().player?.grounded, stage, { timeout: 40000 }).then(() => true, () => false)) break; }
  await wait(2500);
  const spot = await page.evaluate(() => { const e = window.__engine(), f = e.platforms.filter((q) => q.type === 'solid' && q.width > 700).sort((a, b) => Math.abs(a.x - e.player.x) - Math.abs(b.x - e.player.x))[0]; return { x: f.x + f.width / 2, y: f.y }; });
  const cdp = await ctx.newCDPSession(page), on = new Map(), s = side === 'left' ? 1 : -1, X = (x) => (side === 'left' ? x : W - x);
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...on].map(([id, [x, y]]) => ({ id, x, y })) });
  /** pad fingers by x from the pad's edge; a button by its name */
  const down = async (id, x, y) => { on.set(id, [X(x), y]); await send('touchStart'); }, up = async (id) => { const [x, y] = on.get(id); on.delete(id); /* (a touchEnd lifts the fingers it names; one left out of the next event is NOT lifted) */ await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id, x, y }] }); await wait(60); };
  const push = async (id, dx) => { const [x, y] = on.get(id); for (let i = 1; i <= 4; i++) { on.set(id, [x + (dx * s * i) / 4, y]); await send('touchMove'); await wait(20); } };
  const spots = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[role=button][aria-label]')].map((d) => { const r = d.getBoundingClientRect(); return [d.getAttribute('aria-label'), [r.left + r.width / 2, r.top + r.height / 2]]; })));
  const btn = async (id, name, off = 0) => { const [x, y] = spots[name]; on.set(id, [x + off, y + off]); await send('touchStart'); };
  const dir = () => page.evaluate(() => { const q = window.__engine().input.state; return q.right ? 1 : q.left ? -1 : 0; }).then((d) => d * s);
  const watch = () => page.evaluate(() => { const p = window.__engine().player; window.__up = 0; window.__hits = 0; let was = false; const n = (window.__n = (window.__n ?? 0) + 1), f = () => { if (n !== window.__n) return; const e = window.__engine?.(); if (e) { window.__up = Math.min(window.__up, e.player.vy); const a = !!(e.player.punching || e.player.kicking || e.player.attackTimer > 0 || e.atk); if (a && !was) window.__hits++; was = a; } requestAnimationFrame(f); }; f(); return p.x; });
  const rose = () => page.evaluate(() => window.__up < -60), hits = () => page.evaluate(() => window.__hits);
  const home = async () => { for (const id of [...on.keys()]) await up(id); await page.evaluate((q) => { const e = window.__engine(); e.lives = 9; e.player.invincibleTimer = 1e9; for (const o of e.obstacles ?? []) if (o && 'x' in o && Math.abs(o.x - q.x) < 900) o.x = -9999; Object.assign(e.player, { x: q.x, y: q.y, vx: 0, vy: 0 }); }, spot); await wait(700); };
  const y = H * 0.7, A = 90, B = 130;
  const say = (what, ok) => { if (what.startsWith('(')) return void (table[what] ??= []).push(ok ? 'ok' : 'no'); all++; if (!ok) red++; (table[what] ??= []).push(ok ? 'ok' : 'DEAD'); };
  const orders = {
    'one thumb on the pad pushes': async () => { await down(1, A, y); await push(1, 45); await wait(200); return (await dir()) === 1; },
    'one rests on the pad, a second pushes': async () => { await down(1, A, y); await wait(500); await down(2, B, y - 60); await push(2, 45); await wait(200); return (await dir()) === 1; },
    '... and the first lifts': async () => { await down(1, A, y); await wait(500); await down(2, B, y - 60); await push(2, 45); await up(1); await wait(200); return (await dir()) === 1; },
    'a hand grips the edge there, the thumb pushes': async () => { await down(1, 5, H * 0.5); await wait(900); await down(2, A, y); await push(2, 45); await wait(200); return (await dir()) === 1; },
    'one runs, a second rests there, the first lifts, the second pushes': async () => { await down(1, A, y); await push(1, 45); await down(2, B, y - 90); await wait(300); await up(1); await push(2, 45); await wait(200); return (await dir()) === 1; },
    'one runs, a second rests there, the first lifts: he stops': async () => { await down(1, A, y); await push(1, 45); await down(2, B, y - 90); await wait(300); await up(1); await wait(200); return (await dir()) === 0; },
    'one runs him, a second there pushes back: he goes on with one of them': async () => { await down(1, A, y); await push(1, 45); await down(2, B, y - 90); await push(2, -45); await wait(200); return (await dir()) !== 0; },
    'one rests on Jump, the pad runs': async () => { await btn(3, 'Jump'); await wait(900); await down(1, A, y); await push(1, 45); await wait(200); return (await dir()) === 1; },
    'the pad runs, Jump': async () => { await down(1, A, y); await push(1, 45); await watch(); await btn(3, 'Jump'); await wait(200); return (await rose()) && (await dir()) === 1; },
    'pad and Jump land in one frame': async () => { await watch(); on.set(1, [X(A), y]); await btn(3, 'Jump'); await push(1, 45); await wait(150); return (await rose()) && (await dir()) === 1; },
    'one thumb taps Punch': async () => { await watch(); await btn(3, 'Punch'); await wait(250); return (await hits()) > 0; },
    'one thumb taps Kick': async () => { await watch(); await btn(3, 'Kick'); await wait(250); return (await hits()) > 0; },
    'one rests on Jump, a second taps Jump': async () => { await btn(3, 'Jump'); await wait(1300); await watch(); await btn(4, 'Jump', -14); await wait(200); return rose(); },
    'one rests on Punch, a second taps Jump': async () => { await btn(3, 'Punch'); await wait(1300); await watch(); await btn(4, 'Jump'); await wait(200); return rose(); },
    'one rests on Punch, a second taps Punch': async () => { await btn(3, 'Punch'); await wait(1800); await watch(); await btn(4, 'Punch', -10); await wait(250); return (await hits()) > 0; },
    'one rests on Kick, a second taps Kick': async () => { await btn(3, 'Kick'); await wait(1500); await watch(); await btn(4, 'Kick', -10); await wait(250); return (await hits()) > 0; },
    'the pad is held up, Jump': async () => { await down(1, A, y); on.set(1, [X(A), y - 60]); await send('touchMove'); await wait(1300); await watch(); await btn(3, 'Jump'); await wait(200); return rose(); },
    '(left as it is) a thumb on Jump slides over to Punch': async () => { await btn(3, 'Jump'); await wait(1300); await watch(); const [x0, y0] = spots.Jump, [x1, y1] = spots.Punch; for (let i = 1; i <= 4; i++) { on.set(3, [x0 + ((x1 - x0) * i) / 4, y0 + ((y1 - y0) * i) / 4]); await send('touchMove'); await wait(25); } await wait(250); return (await hits()) > 0; },
  };
  for (const [what, play] of Object.entries(orders)) { await home(); say(what, await play()); }
  await home(); await ctx.close();
}
await browser.close();
console.log('upright L | upright R | sideways L | sideways R'); for (const [w, r] of Object.entries(table)) console.log(r.map((q) => q.padEnd(4)).join(' | '), ' ', w);
console.log(`${all - red} of ${all} alive`); process.exit(red ? 1 : 0);
