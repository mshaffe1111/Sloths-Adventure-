// node sky57.cjs <port> <upright|sideways>: 5-7, set him on each floor, 2.5 s, read the light DRAWN and the light his place asks for
const { chromium } = require('playwright'); const [port, how] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => { const b = await chromium.launch(), ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort()); const p = await ctx.newPage();
await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
for (let i = 0; i < 600 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
let ok = false; for (let k = 0; k < 10 && !ok; k++) { await p.evaluate(() => window.__play('5-7', 1)).catch(() => {}); await sleep(3500); ok = await p.evaluate(() => window.__engine?.()?.currentStage?.config?.id === '5-7').catch(() => false); }
if (!ok) { console.log('NOT BUILT'); process.exit(2); } await sleep(2500);
for (const y of [5900, 4788, 3938, 3353, 2470, 1500]) { const r = await p.evaluate(async (want) => { const e = window.__engine(), f = e.platforms.filter((q) => q.type === 'solid' && q.width > 100).sort((a, c) => Math.abs(a.y - want) - Math.abs(c.y - want))[0]; e.isPaused = false;
  const t0 = performance.now(); let n = 0; while (performance.now() - t0 < 4000) { Object.assign(e.player, { x: f.x + f.width / 2, y: f.y, vx: 0, vy: 0, grounded: true }); e.lives = 9; e.player.hp = e.player.maxHp; n++; await new Promise((r) => requestAnimationFrame(r)); }
  const d = e.w5.lightDrawn, v = e.w5.lightView, s = (q) => q && `${q.a}>${q.b} ${Math.round(q.k * 100)}%`; return { y: f.y, drawn: s(d), asked: s(v), frames: n }; }, y); console.log(JSON.stringify(r)); }
await b.close(); })();
