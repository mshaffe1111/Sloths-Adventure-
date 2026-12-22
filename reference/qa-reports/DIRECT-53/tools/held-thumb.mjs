import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const p = await ctx.newPage(); await p.goto('http://127.0.0.1:5490/index.html?autostart=1&level=5-3&layout=1&lessons=off', { timeout: 90000 });
await p.waitForFunction(() => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === '5-3', null, { timeout: 60000 }); await p.waitForTimeout(6000);
const x = await p.evaluate(() => { const e = window.__engine(), q = e.w5.feast.row.sniffs[0]; Object.assign(e.player, { x: q.x - 130, y: q.y, vx: 0, vy: 0, grounded: true }); return q.x; });
const cdp = await ctx.newCDPSession(p); const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
await T('touchStart', [{ x: 90, y: 700, id: 1 }]); for (let i = 1; i <= 8; i++) { await T('touchMove', [{ x: 90 + i * 9, y: 700, id: 1 }]); await p.waitForTimeout(20); }
const rows = []; let up = 0; const t0 = Date.now(); let jumped = false;
while (Date.now() - t0 < 5000) { const s = await p.evaluate(() => { const e = window.__engine(), q = e.player; return { t: +e.gameTime.toFixed(2), x: Math.round(q.x), y: Math.round(q.y), right: e.input.state.right, held: !!e.w5.feast.held }; }); rows.push(s);
  if (!process.env.NOJUMP && !jumped && !s.held && rows.some((r) => r.held)) { jumped = true; await T('touchStart', [{ x: 162, y: 700, id: 1 }, { x: 300, y: 700, id: 2 }]); await T('touchMove', [{ x: 162, y: 700, id: 1 }, { x: 300, y: 600, id: 2 }]); await p.waitForTimeout(60); await T('touchEnd', [{ x: 162, y: 700, id: 1 }]); }
  await p.waitForTimeout(90); }
console.log('cake', x); for (const r of rows) console.log(JSON.stringify(r)); await b.close();
