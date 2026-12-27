/**
 * OUT OF THE FREE SAND BY A PLAIN SLOW HAND, on the real page at full speed (DIRECT-63; asked by the lead, 12-24): he is set at the bottom of 7-5's second sand pit; the left thumb leans right all the time, the
 * right one flicks up once every 1.2 s and is held 200 ms. How often is he out within 10 s?   PORT=n node tools/engine/d75sandhand.mjs [--n 20] [--every 1.2]     exit 1 under 19 of 20 anywhere
 */
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, port = Number(process.env.PORT || 5276), n = Number(arg('n', '20')), every = Number(arg('every', '1.2')) * 1000, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }); let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([name, width, height]) => {
  const ctx = await b.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true }), page = await ctx.newPage(); page.on('pageerror', (e) => { bad++; console.log('page error', e.message.slice(0, 160)); });
  await page.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_ctl_style', 'screen'); } catch { /* none */ } });
  await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=1`, { timeout: 200000 }); let ok = false;
  for (let i = 0; i < 6 && !ok; i++) { await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 200000 }).catch(() => {}); await sleep(2500); await page.evaluate(() => window.__play('7-55', 1)).catch(() => {}); ok = await page.waitForFunction(() => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === '7-55', null, { timeout: 40000 }).then(() => true, () => false); }
  if (!ok) { bad++; console.log(name, 'NOT BUILT'); return; }
  await sleep(1500);
  const pit = await page.evaluate(async () => { const { MARKS_75 } = await import('/src/game/direct/hall75Harness.ts'), q = MARKS_75.normal.pits[1]; return { x0: q.x0, x1: q.x1 }; });
  const cdp = await ctx.newCDPSession(page), pts = new Map(), send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints }), one = (id) => ({ id, x: pts.get(id)[0], y: pts.get(id)[1] }), all = () => [...pts.keys()].map(one);
  const down = async (id, x, y) => { pts.set(id, [x, y]); await send('touchStart', all()); }, move = async (id, x, y) => { pts.set(id, [x, y]); await send('touchMove', all()); }, up = async (id) => { if (!pts.has(id)) return; const t = [one(id)]; pts.delete(id); await send('touchEnd', t); };
  const L = [width * (width > height ? 0.12 : 0.25), height * 0.78], R = [width * 0.78, height * 0.72];
  for (const [where, x] of [['the left end', pit.x0 + 19], ['the middle', (pit.x0 + pit.x1) / 2], ['the right end', pit.x1 - 30]]) { let out = 0; const took = [];
    for (let k = 0; k < n; k++) {
      await page.evaluate((x) => { const e = window.__engine(), p = e.player; p.x = x; p.y = 1090; p.vx = p.vy = 0; p.hp = 5; window.__t0 = e.gameTime; }, x); await sleep(150);
      await down(1, ...L); await move(1, L[0] + 24, L[1]); await move(1, L[0] + 52, L[1]); const t0 = Date.now(); let next = t0 + (k / n) * every, free = 0;
      while (Date.now() - t0 < 10000 && !free) {
        if (Date.now() >= next) { next += every; await down(2, ...R); for (const d of [30, 70, 110]) await move(2, R[0], R[1] - d); await sleep(200); await up(2); }
        free = await page.evaluate((x1) => { const p = window.__engine().player; return p.x > x1 && p.y < 1004 ? 1 : 0; }, pit.x1); await sleep(25);
      }
      if (free) { out++; took.push((Date.now() - t0) / 1000); } await up(1); await sleep(120);
    }
    took.sort((a, z) => a - z); if (out < n * 0.95) bad++; console.log(`${name}, from ${where} (x ${Math.round(x)}): out within 10 s ${out} of ${n}; half in ${took.length ? took[took.length >> 1].toFixed(1) : '-'} s, slowest ${took.length ? took.at(-1).toFixed(1) : '-'} s`);
  }
  await ctx.close();
}));
await b.close(); process.exit(bad ? 1 : 0);
