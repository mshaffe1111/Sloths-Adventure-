// ENG-SPIRE3: a still of a stage at a spot (Pokey stood at x, on the ground under him), the page's own collectible there read back.
// node spotstill.mjs <url> <WxH> <stage> <layout query> <x> <y> <out.png> [collectible id]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, size, stage, layout, X, Y, out, cid] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.addInitScript(() => { window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); }); });
await pg.goto(url); await pg.waitForTimeout(1500);
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(`${url}?autostart=1&level=${stage}&layout=${layout}`, { timeout: 180000 });
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
await pg.evaluate(async () => { const u = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)); const { GameEngine } = await import(u); const P = GameEngine.prototype, up = P.update; P.update = function (...a) { window.__eng = this; return up.apply(this, a); }; });
await pg.waitForFunction(() => !!window.__eng, null, { timeout: 30000 });
const info = await pg.evaluate(([x, y, id]) => { const e = window.__eng, p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; const c = e.collectibles.find((q) => q.id === id); const f = e.collectibles.filter((q) => q.type === 'find').map((q) => `#${q.id}@${Math.round(q.x)},${Math.round(q.y)}`).join(' '); return (c ? `collectible #${c.id} ${c.type} at ${Math.round(c.x)},${Math.round(c.y)}` : `no collectible #${id}`) + `; finds: ${f}`; }, [Number(X), Number(Y), Number(cid ?? -1)]);
await pg.waitForTimeout(5000);
await pg.screenshot({ path: out });
console.log(`${out}: ${info}; he at ${await pg.evaluate(() => `${Math.round(window.__eng.player.x)},${Math.round(window.__eng.player.y)}`)}`);
await b.close();
