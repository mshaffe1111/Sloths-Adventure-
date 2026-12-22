// THE CHILD WHO FORGOT THE SECOND JUMP (the lead, 12-22): 5-3's crux steps on the real page, right held, one jump at every edge and never a second.
// Logs every fall and everything Dot says, with the seconds since his first fall. node one-jump.mjs <port> <fresh|seen> [falls=6] [upright|sideways]
//   [steps|cookies: where he starts] [one|none: one jump at every edge, or he never jumps at the cookies and runs off them]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, save = 'seen', falls = '6', orient = 'upright', from = 'steps', thumb = 'one'] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, hasTouch: true, isMobile: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
if (save === 'seen') await ctx.addInitScript(() => { try { for (const w of ['w3', 'w4', 'w5']) localStorage.setItem(`sloth_story_${w}`, '1'); localStorage.setItem('sloth_lessons', '["foe","nostomp","eagle","tough","gap","climb","climbdown","swing","rope","bounce","crumble","moving","water","fruit","heart","cage","idol","power","checkpoint","shrine"]'); } catch { /* */ } });
const p = await ctx.newPage();
await p.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=5-3&layout=1`, { timeout: 90000 });
await p.waitForFunction(() => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === '5-3', null, { timeout: 60000 });
await p.waitForTimeout(6000);
const at = await p.evaluate(async (from) => {
  const L = (await import('/src/game/direct/level53.ts')).LEVEL_53.layouts[0].normal, B = (n) => L.beats.find((q) => q.name.startsWith(n));
  const ledge = B('8i a ledge').cloths[0], st = B('8i up').cloths;
  const e = window.__engine(); const bank = B('8g').cloths[0], run = B('8i four'), c = run.cookies[0];
  Object.assign(e.player, from === 'cookies' ? { x: bank.x0 + 130, y: bank.y, vx: 0, vy: 0, grounded: true } : { x: ledge.x0 + 40, y: ledge.y, vx: 0, vy: 0, grounded: true });
  return { bank, cookies: Array.from({ length: c.n }, (_, i) => ({ x0: c.x0 + i * (130 + c.apart), x1: c.x0 + i * (130 + c.apart) + 130, y: c.y, cookie: true })), ledge, s1: st[0], s2: st[1], top: B('8k').cloths[0] };
}, from);
console.log(orient, save, JSON.stringify(at));
let last = '', t0 = null, n = 0, was = null, air = false, jumped = false, crossed = false; const T = Date.now();
await p.waitForTimeout(700); await p.keyboard.down('ArrowRight');
while (n < +falls && Date.now() - T < 100000) {
  const s = await p.evaluate(() => { const e = window.__engine(), q = e.player; return { t: e.gameTime, x: q.x, y: q.y, g: q.grounded, hp: q.hp, lives: e.lives, bub: (document.querySelector('.dg-bub')?.innerText ?? '').replace(/\s+/g, ' ') }; });
  if (s.bub !== last) { last = s.bub; if (s.bub) console.log(`  DOT ${t0 === null ? 'before any fall' : `${(s.t - t0).toFixed(1)} s after fall 1, falls so far ${n}`}: ${s.bub}`); }
  if (was && (s.hp < was.hp || s.lives < was.lives)) { n++; t0 ??= s.t; console.log(`FALL ${n} at ${s.t.toFixed(1)} s, back at x ${s.x.toFixed(0)} y ${s.y.toFixed(0)}, hearts ${s.hp}, lives ${s.lives}`); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(500); await p.keyboard.down('ArrowRight'); }
  const on = s.g ? [at.bank, ...at.cookies, at.ledge, at.s1, at.s2, at.top].find((q) => Math.abs(q.y - s.y) < 6 && s.x > q.x0 - 20 && s.x < q.x1 + 20) : null;
  if (on === at.s2 || on === at.top) { console.log('he got up with one jump at', s.x, s.y); break; }
  if (on === at.ledge && from === 'cookies' && !crossed) { crossed = true; console.log(`he is over the cookies at ${s.t.toFixed(1)} s, falls so far ${n}`); }
  if (on && on !== at.bank && !(thumb === 'none' && on.cookie) && s.x > on.x1 - 42 && !jumped) { jumped = true; await p.keyboard.down(' '); await p.waitForTimeout(260); await p.keyboard.up(' '); }
  if (!s.g) air = true; if (s.g && air) { air = false; jumped = false; }
  was = s; await p.waitForTimeout(25);
}
await p.keyboard.up('ArrowRight');
for (let i = 0; i < 40; i++) { const u = await p.evaluate(() => [window.__engine().gameTime, (document.querySelector('.dg-bub')?.innerText ?? '').replace(/\s+/g, ' ')]); if (u[1] !== last) { last = u[1]; if (last) console.log(`  DOT ${(u[0] - (t0 ?? u[0])).toFixed(1)} s after fall 1 (he stands still): ${last}`); } await p.waitForTimeout(200); }
await b.close();
