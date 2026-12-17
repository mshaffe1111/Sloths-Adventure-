// probe: matchMedia('(max-height:520px)') and the layout viewport before, during and after a real clear (teleport to the door)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const [port, stage, W, H, out] = [process.argv[2], process.argv[3] ?? '4-2', +(process.argv[4] ?? 844), +(process.argv[5] ?? 390), process.argv[6]];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('PAGEERR', e.message));
await p.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_story_w3', '1'); } catch {} });
const m = (tag) => p.evaluate((tag) => ({ tag, short: matchMedia('(max-height: 520px)').matches, iw: innerWidth, ih: innerHeight, cw: document.documentElement.clientWidth, ch: document.documentElement.clientHeight, sw: document.documentElement.scrollWidth, vv: visualViewport && [visualViewport.width, visualViewport.height, visualViewport.scale], screen: document.querySelector('.clr-card') ? 'card' : '' }), tag).then((r) => console.log(JSON.stringify(r)));
await p.goto(`http://127.0.0.1:${port}/?autostart=1&level=${stage}&layout=1`, { timeout: 180000, waitUntil: 'domcontentloaded' });
await m('load');
for (let i = 0; i < 240; i++) { if (await p.evaluate(() => !!typeof window.__engine === "function" && window.__engine())) break; await p.waitForTimeout(500); }
await p.waitForTimeout(3000); await m('playing');
// tap away any story card
for (let i = 0; i < 6; i++) { await p.mouse.click(W / 2, H / 2); await p.waitForTimeout(400); }
await m('after taps');
if (process.env.FT) { await p.evaluate(() => import('/tools/inspect/firsttimer.ts')); await m('after firsttimer import'); }
// teleport near the door, keep him there
for (let i = 0; i < 40; i++) {
  const st = await p.evaluate(() => { const e = window.__engine(); if (!e) return 'noeng'; const s = e.currentStage; const pl = e.player; if (document.querySelector('.clr-card')) return 'card'; pl.x = s.exitTotemX - 4; pl.y = s.exitTotemY - pl.height; pl.vx = 0; pl.vy = 0; return 'tp ' + s.exitTotemX; });
  if (st === 'card') break; await p.waitForTimeout(500); if (i % 4 === 0) { await p.mouse.click(W / 2, H / 2); }
}
await p.waitForTimeout(4000); await m('card');
const r = await p.evaluate(() => { const c = document.querySelector('.clr-card'); if (!c) return null; const cr = c.getBoundingClientRect(); return { card: `${Math.round(cr.top)}-${Math.round(cr.bottom)}`, bs: [...c.querySelectorAll('button')].map((x) => { const q = x.getBoundingClientRect(); return `${x.textContent.trim()}@${Math.round(q.top)}-${Math.round(q.bottom)}`; }) }; });
console.log('CARD', JSON.stringify(r));
if (out) await p.screenshot({ path: out });
await b.close();
